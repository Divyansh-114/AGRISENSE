import { cached, check, upstream } from './http.js'

const mandi = 'https://mandi-api.onrender.com/v1/'
const states = ['Uttar Pradesh', 'Punjab', 'Maharashtra', 'Karnataka', 'Madhya Pradesh']
const crops = [
  'Wheat',
  'Rice',
  'Maize',
  'Potato',
  'Onion',
  'Tomato',
  'Soyabean',
  'Cotton',
  'Mustard',
  'Bajra',
]

export function aggregate(rows) {
  const groups = new Map()
  for (const row of rows) {
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(row.arrival_date) ||
      !(row.modal_price > 0) ||
      !Number.isFinite(row.modal_price) ||
      typeof row.market !== 'string'
    )
      continue
    const key = row.market + ':' + row.arrival_date
    if (!groups.has(key)) groups.set(key, { market: row.market, date: row.arrival_date, prices: [] })
    groups.get(key).prices.push(row.modal_price)
  }
  return [...groups.values()]
    .map(({ market, date, prices }) => ({
      name: market,
      date,
      count: prices.length,
      price: Number((prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2)),
    }))
    .sort((a, b) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name))
}

export async function market(query) {
  const state = query.get('state') || states[0]
  const commodity = query.get('crop') || crops[0]
  const days = Number(query.get('days') || 30)
  check(
    crops.includes(commodity) && states.includes(state) && [7, 30, 90, 365].includes(days),
    'Unsupported crop, state or time range.',
  )
  const params = new URLSearchParams({ state, commodity })
  const markets = await cached('prices:' + params, 1800, async () => {
    const { data } = await (await upstream(mandi + 'prices?' + params, {}, 25000)).json()
    check(Array.isArray(data), 'Price data unavailable.', 502)
    const seen = new Set()
    return aggregate(data).filter((row) => !seen.has(row.name) && seen.add(row.name))
  })
  const selected =
    query.get('market') || markets.find((m) => m.name.startsWith('Kanpur('))?.name || markets[0]?.name
  const current = markets.find((row) => row.name === selected)
  check(current, 'No market records found for this selection.', 404)
  let trend = []
  if (query.get('summary') !== '1') {
    params.set('market', selected)
    const from = new Date(Date.parse(current.date) - (days - 1) * 86400000).toISOString().slice(0, 10)
    params.set('from', from)
    params.set('to', current.date)
    trend = await cached('history:' + params, 1800, async () => {
      const { data } = await (await upstream(mandi + 'prices/history?' + params, {}, 15000)).json()
      return aggregate(
        data.filter(
          (r) => r.market === selected && r.arrival_date >= from && r.arrival_date <= current.date,
        ),
      ).reverse()
    }).catch(() => [])
  }
  const prior = trend.find(
    (r) => r.date === new Date(Date.parse(current.date) - 7 * 86400000).toISOString().slice(0, 10),
  )
  return {
    state,
    commodity,
    current,
    markets,
    trend,
    states,
    crops,
    source: 'https://mandi-api.vercel.app/',
    change: prior ? Number(((current.price / prior.price - 1) * 100).toFixed(2)) : null,
  }
}
