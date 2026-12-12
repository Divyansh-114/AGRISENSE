import { check, HttpError, limit } from '../server/http.js'
import { weather } from '../server/weather.js'
import { market } from '../server/market.js'
import { news, schemes, fertilizer } from '../server/updates.js'
import { sensor } from '../server/sensor.js'
import { classify } from '../server/inference.js'
import { compare } from '../server/crops.js'
import { answer } from '../server/chat.js'

async function dispatch(request) {
  const { pathname, searchParams: q } = new URL(request.url)
  const path = pathname.replace(/^\/api\/?/, '') || q.get('route') || 'health'
  const post = [
    'disease/detect',
    'recommendations',
    'recommendations/analyze',
    'chatbot/message',
  ].includes(path)
  const method = post ? 'POST' : 'GET'
  check(request.method === method, 'Method not allowed.', 405)
  const lang = q.get('lang') === 'hi' ? 'hi' : 'en'
  const bucket = !post ? 'read' : path.startsWith('recommendations') ? 'compare' : 'inference'
  limit(bucket + ':' + (request.headers.get('x-real-ip') || 'local'), post)
  if (post) {
    check(
      !['cross-site', 'same-site'].includes(request.headers.get('sec-fetch-site')),
      'Only same-origin requests are accepted.',
      403,
    )
    const type = request.headers.get('content-type') ?? ''
    const size = Number(request.headers.get('content-length'))
    if (path === 'disease/detect') {
      check(size <= 4100000, 'Image is too large.', 413)
      check(type.startsWith('multipart/form-data;'), 'Use a multipart image upload.', 415)
      const form = await request.formData().catch(() => null)
      check(form && [...form.keys()].length === 1, 'Submit exactly one image.')
      return classify(form.get('image'))
    }
    check(type.split(';')[0] === 'application/json', 'Expected JSON.', 415)
    check(size <= 8192, 'Request is too large.', 413)
    const raw = await request.text()
    check(Buffer.byteLength(raw) <= 8192, 'Request is too large.', 413)
    let body
    try {
      body = JSON.parse(raw)
    } catch {
      throw new HttpError(400, 'Invalid JSON.')
    }
    check(body && typeof body === 'object' && !Array.isArray(body), 'Expected a JSON object.')
    if (path === 'chatbot/message') {
      check(body.location === undefined || typeof body.location === 'string', 'Invalid location.')
      return answer(body, lang)
    }
    return compare(body)
  }
  if (path === 'health') return { status: 'ok', version: 1 }
  if (path === 'weather') return weather(q.get('location') ?? 'Kanpur')
  if (path === 'market/prices' || path === 'market/history') return market(q)
  if (path === 'news') return news(lang)
  if (path === 'schemes') return schemes
  if (path === 'fertilizers/prices') return fertilizer
  if (path.startsWith('sensors/')) return sensor(path.split('/').slice(1).join('/'))
  throw new HttpError(404, 'Unknown API route.')
}

export async function handle(request) {
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
  try {
    const data = await dispatch(request)
    return Response.json({ data }, { headers })
  } catch (error) {
    const status = error.status || (error.name === 'TimeoutError' ? 504 : 502)
    if (!error.status) console.error('Request failed', error.name, error.cause?.code ?? '')
    const message =
      error instanceof HttpError ? error.message : 'Service temporarily unavailable. Try again shortly.'
    if (status === 429) headers['Retry-After'] = '60'
    return Response.json({ message }, { status, headers })
  }
}
export default { fetch: handle }
