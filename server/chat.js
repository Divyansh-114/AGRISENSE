import { embed } from './inference.js'
import { check } from './http.js'
import { market } from './market.js'
import { weather } from './weather.js'
import { schemes, fertilizer, news } from './updates.js'

const topics = [
  [
    'weather',
    'weather today forecast rain temperature humidity wind tomorrow rainfall',
    'मौसम|बारिश|वर्षा|तापमान',
  ],
  [
    'market',
    'latest mandi market prices rate of wheat rice maize potato onion tomato crops',
    'मंडी|बाजार|बाज़ार|भाव',
  ],
  ['fertilizer', 'price of fertilizer urea DAP bag cost', 'खाद की कीमत|यूरिया|डीएपी'],
  ['news', 'latest farming and agriculture news headlines', 'समाचार|खबर'],
  ['kisan', 'PM Kisan farmer income support scheme beneficiary registration', 'पीएम किसान|किसान सम्मान'],
  ['insurance', 'crop insurance premium Pradhan Mantri Fasal Bima Yojana loss claims', 'बीमा'],
  [
    'soil',
    'soil health card soil testing NPK pH nutrient fertilizer recommendations',
    'मिट्टी|पोषक|जांच|जाँच',
  ],
  ['trade', 'National agriculture market eNAM online trading sell produce', 'ईनाम|ई-नाम'],
  [
    'crops',
    'what crop should I grow crop recommendation suitability soil conditions',
    'कौन सी फसल|फसल चयन',
  ],
  [
    'leaf',
    'plant disease detection identify leaf blight tomato potato leaf spots upload photos',
    'रोग|बीमारी|पत्ती|झुलसा',
  ],
]
let index
const cropNames = [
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
const hindiNames = ['गेहूँ', 'चावल', 'मक्का', 'आलू', 'प्याज', 'टमाटर', 'सोयाबीन', 'कपास', 'सरसों', 'बाजरा']

export async function answer({ message, location = 'Kanpur' }, lang) {
  check(
    typeof message === 'string' && message.trim().length >= 2 && message.length <= 350,
    'Enter a question of 2–350 characters.',
  )
  const hi = lang === 'hi' || /[\u0900-\u097F]/.test(message)
  const hindi = topics.findIndex((row) => new RegExp(row[2], 'u').test(message))
  let best = hindi
  if (best < 0) {
    index ??= Promise.all(topics.map((row) => embed(row[1]))).catch((error) => {
      index = null
      throw error
    })
    const [vectors, q] = await Promise.all([index, embed(message)])
    const scores = vectors.map((v) => v.reduce((sum, x, i) => sum + x * q[i], 0))
    const score = Math.max(...scores)
    check(
      score >= 0.32,
      'No reliable match. Ask about local weather, mandi prices, soil testing, farm news or a scheme.',
      422,
    )
    best = scores.indexOf(score)
  }
  const topic = topics[best][0]
  if (topic === 'weather') {
    const current = (await weather(location)).current
    return {
      text:
        current.location +
        ' · ' +
        current.lastUpdated +
        '\n' +
        current.temp +
        '°C · ' +
        current.condition +
        ' · ' +
        current.humidity +
        (hi ? '% आर्द्रता' : '% humidity') +
        ' · ' +
        current.wind +
        ' km/h',
      url: '/weather',
    }
  }
  if (topic === 'market') {
    const crop = cropNames.find(
      (name, i) =>
        new RegExp('\\b' + name + '\\b', 'i').test(message) || message.includes(hindiNames[i]),
    )
    check(crop, 'Name one supported crop, for example wheat, rice or maize.', 422)
    const { current } = await market(new URLSearchParams({ crop, summary: 1 }))
    return {
      text:
        crop +
        ' · ' +
        current.name +
        ' · ' +
        current.date +
        '\n₹' +
        current.price +
        (hi ? ' प्रति क्विंटल' : ' per quintal (mean of reported modal prices)'),
      url: '/market-prices',
    }
  }
  if (topic === 'news') {
    const [item] = await news(lang)
    return { text: item.title + ' · ' + item.date.slice(0, 10), url: item.url }
  }
  if (topic === 'fertilizer') {
    const item = fertilizer[/dap|डीएपी/i.test(message) ? 1 : 0]
    return {
      text: item.name + ' · ₹' + item.price + ' / ' + item.unit + ' · ' + item.period + '\n' + item.note,
      url: item.url,
    }
  }
  if (topic === 'crops')
    return {
      text: 'Compare your N, P, K ratios, temperature, humidity, pH and rainfall with records for 22 crops.',
      url: '/crop-recommendation',
    }
  if (topic === 'leaf')
    return {
      text: 'Leaf screening covers tomato, potato and bell pepper. Upload a clear leaf photo for a model score.',
      url: '/disease-detection',
    }
  const item = schemes[['kisan', 'insurance', 'soil', 'trade'].indexOf(topic)]
  const translations = [
    'किसान आय सहायता के लिए पंजीकरण और लाभार्थी की स्थिति देखें।',
    'फसल बीमा के लिए पंजीकरण, प्रीमियम और दावों की जानकारी देखें।',
    'मिट्टी जांच सेवाएँ खोजें और अपना मृदा स्वास्थ्य कार्ड देखें।',
    'कृषि उपज के ऑनलाइन कारोबार और मंडियों की जानकारी देखें।',
  ]
  return {
    text: item.title + '\n' + (hi ? translations[schemes.indexOf(item)] : item.description),
    url: item.url,
  }
}
