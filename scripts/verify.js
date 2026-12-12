import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const base = process.env.BASE_URL || 'http://127.0.0.1:5176'
const soil = { N: 90, P: 42, K: 43, temperature: 20.88, humidity: 82, ph: 6.5, rainfall: 203 }
async function call(path, validate, body, status = 200) {
  try {
    const form = body instanceof FormData
    const start = performance.now()
    const r = await fetch(base + '/api/' + path, {
      redirect: 'manual',
      signal: AbortSignal.timeout(58000),
      method: body ? 'POST' : 'GET',
      headers: body && !form ? { 'Content-Type': 'application/json' } : {},
      body: form ? body : JSON.stringify(body),
    })
    const { data, message } = await r.json()
    assert.equal(r.status, status, message)
    if (validate) assert.ok(validate(data), path)
    console.log(
      path,
      status,
      Math.round(performance.now() - start) + 'ms',
      data?.label ?? data?.crop ?? data?.text?.slice(0, 65) ?? '',
    )
  } catch (error) {
    process.exitCode = 1
    console.error(path, error.message)
  }
}
await call('health', (d) => d.status === 'ok')
await Promise.all([
  call('weather?location=Kanpur', (d) => d.forecast.length === 7 && Number.isFinite(d.current.temp)),
  call('weather?location=Delhi', (d) => d.current.location.includes('Delhi')),
  call('market/prices?crop=Wheat', (d) => d.current.price > 0 && d.markets.length > 1),
  call('market/history?crop=Wheat&days=30', (d) => d.trend.length > 1),
  call('news', (d) => d[0].url.startsWith('https://news.google.com/')),
  call('news?lang=hi', (d) => d.length > 0),
  call('schemes', (d) => d.length === 4),
  call('fertilizers/prices', (d) => d[0].price === 242),
  call('sensors/9', (d) => d.fields.length === 2),
  call('sensors/invalid', null, undefined, 400),
  call('unknown', null, undefined, 404),
])
await call('recommendations', (d) => d.crop === 'rice', soil)
await call('recommendations/analyze', (d) => d.target === 'maize' && d.parameters.length === 7, {
  ...soil,
  crop: 'maize',
})
await call('recommendations', null, { ...soil, ph: 22 }, 422)
for (const [name, label] of [
  ['leaf', 'Tomato_healthy'],
  ['pepper', 'Pepper__bell___Bacterial_spot'],
  ['potato', 'Potato___Late_blight'],
  ['bad', null],
]) {
  const form = new FormData()
  form.append(
    'image',
    new Blob([label ? await readFile('.local/' + name + '.jpg') : 'not a photo'], {
      type: 'image/jpeg',
    }),
    'photo.jpg',
  )
  await call('disease/detect', label ? (d) => d.label === label : null, form, label ? 200 : 422)
}
await call('chatbot/message', (d) => d.url === '/weather' && d.text.includes('°C'), {
  message: 'Weather today',
})
await call('chatbot/message', (d) => d.url === '/market-prices' && d.text.includes('₹'), {
  message: 'Wheat market prices',
})
await call('chatbot/message', (d) => d.url === 'https://pmfby.gov.in/', { message: 'फसल बीमा' })
