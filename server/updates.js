import { SaxesParser } from 'saxes'
import { cached, check, upstream } from './http.js'

export const schemes = [
  {
    title: 'PM-KISAN',
    description: 'Check beneficiary status and registration for farm income support.',
    url: 'https://pmkisan.gov.in/',
  },
  {
    title: 'Pradhan Mantri Fasal Bima Yojana',
    description: 'Review crop insurance enrolment, premium estimates and claims.',
    url: 'https://pmfby.gov.in/',
  },
  {
    title: 'Soil Health Card',
    description: 'Find local soil testing services and look up your soil health card.',
    url: 'https://soilhealth.dac.gov.in/',
  },
  {
    title: 'National Agriculture Market (e-NAM)',
    description: 'Explore connected markets and online agricultural trading.',
    url: 'https://enam.gov.in/web/',
  },
]

export const fertilizer = [
  {
    name: 'Neem coated urea',
    price: 242,
    unit: '45 kg',
    note: 'MRP before neem coating charges and taxes',
    period: '20 March 2026',
    url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2243036',
  },
  {
    name: 'DAP',
    price: 1350,
    unit: '50 kg',
    note: 'Supported price for the stated season',
    period: 'Kharif 2026',
    url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2290436',
  },
]

export function parseNews(xml) {
  const items = []
  const parser = new SaxesParser()
  let item, field
  parser.on('opentag', ({ name }) => {
    if (name === 'item') item = {}
    field = name
  })
  const read = (value) => {
    if (item && ['title', 'link', 'source', 'pubDate'].includes(field))
      item[field] = (item[field] || '') + value
  }
  parser.on('text', read)
  parser.on('cdata', read)
  parser.on('closetag', ({ name }) => {
    if (name === 'item') {
      if (
        item?.title &&
        /^https:\/\/news\.google\.com\//.test(item.link) &&
        Number.isFinite(Date.parse(item.pubDate))
      ) {
        items.push({
          title: item.title,
          url: item.link,
          source: item.source,
          date: new Date(item.pubDate).toISOString(),
        })
      }
      item = null
    }
    field = null
  })
  parser.write(xml).close()
  return items.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12)
}

export function news(lang) {
  return cached('news:' + lang, 1800, async () => {
    const hi = lang === 'hi'
    const params = new URLSearchParams({
      q: hi ? 'भारत कृषि किसान when:7d' : 'India agriculture farmers when:7d',
      hl: hi ? 'hi' : 'en-IN',
      gl: 'IN',
      ceid: hi ? 'IN:hi' : 'IN:en',
    })
    const feed = await (await upstream('https://news.google.com/rss/search?' + params)).text()
    const items = parseNews(feed)
    check(items.length, 'No recent headlines available.', 502)
    return items
  })
}
