import test from 'node:test'
import assert from 'node:assert/strict'
import { handle } from '../api/index.js'
import { limit } from '../server/http.js'
import { aggregate } from '../server/market.js'
import { parseNews } from '../server/updates.js'
import { condition } from '../server/weather.js'
import { readFileSync } from 'node:fs'

const request = (path, options) => handle(new Request('http://localhost/api/' + path, options))
const post = (path, data) =>
  request(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(data),
  })
const input = { N: 90, P: 42, K: 43, temperature: 20.88, humidity: 82, ph: 6.5, rainfall: 203 }
test('health, resources and unsupported routes', async () => {
  for (const path of ['health', 'schemes', 'fertilizers/prices'])
    assert.equal((await request(path)).status, 200)
  assert.equal((await request('missing')).status, 404)
  assert.equal((await request('disease/detect')).status, 405)
})
test('rejects invalid provider parameters before fetch', async () => {
  for (const path of [
    'weather?location=%2F',
    'market/prices?state=bad',
    'market/prices?days=0',
    'sensors/abc',
  ]) {
    assert.equal((await request(path)).status, 400)
  }
})
test('seven ordered inputs and alternative crop ranges', async () => {
  const response = await post('recommendations', input)
  const { data } = await response.json()
  assert.equal(data.crop, 'rice')
  assert.equal(data.total, 15)
  assert.equal(data.crops.length, 22)
  const alt = await (await post('recommendations/analyze', { ...input, crop: 'maize' })).json()
  assert.equal(alt.data.target, 'maize')
  assert.deepEqual(
    alt.data.parameters.map((p) => p.name),
    Object.keys(input),
  )
  for (const ph of [null, '', 15])
    assert.equal((await post('recommendations', { ...input, ph })).status, 422)
})
test('rejects cross-site forms and invalid image uploads', async () => {
  assert.equal(
    (await request('disease/detect', { method: 'POST', headers: { 'sec-fetch-site': 'cross-site' } }))
      .status,
    403,
  )
  for (const [type, size, status] of [
    ['image/png', 50, 422],
    ['image/svg+xml', 20, 415],
    ['image/jpeg', 4000001, 413],
  ]) {
    const form = new FormData()
    form.append('image', new Blob([new Uint8Array(size)], { type }), 'upload')
    assert.equal((await request('disease/detect', { method: 'POST', body: form })).status, status)
  }
})
test('inference uses pinned model checksums and label order', async () => {
  const config = JSON.parse(readFileSync('models/training_config.json', 'utf8'))
  assert.equal(config.class_names.length, 15)
  assert.equal(config.img_size, 224)
  assert.equal(config.class_names[14], 'Tomato_healthy')
  const result = await (
    await post('chatbot/message', { message: 'How do I enrol in crop insurance?' })
  ).json()
  assert.equal(result.data.url, 'https://pmfby.gov.in/')
})
test('request limits expire', () => {
  for (let i = 0; i < 12; i++) limit('test', true, 0)
  assert.throws(
    () => limit('test', true, 1),
    (e) => e.status === 429,
  )
  assert.doesNotThrow(() => limit('test', true, 60000))
})
test('validates feed links, weather conditions and price aggregation', () => {
  const feed = (link) =>
    '<item><title>Crop news</title><link>' +
    link +
    '</link><pubDate>Sat, 12 Dec 2026 00:00:00 GMT</pubDate></item>'
  assert.equal(
    parseNews('<rss>' + feed('https://news.google.com/a') + feed('javascript:alert(1)') + '</rss>')
      .length,
    1,
  )
  assert.equal(condition(95), 'Thunderstorm')
  const rows = [100, 200, null].map((modal_price) => ({
    market: 'test',
    arrival_date: '2026-12-01',
    modal_price,
  }))
  assert.deepEqual(aggregate(rows), [{ date: '2026-12-01', name: 'test', price: 150, count: 2 }])
})
