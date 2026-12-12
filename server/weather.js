import { cached, check, place, upstream } from './http.js'

export function condition(code) {
  if (code === 0) return 'Clear'
  if (code <= 2) return 'Partly cloudy'
  if (code === 3) return 'Cloudy'
  if (code <= 48) return 'Fog'
  if (code <= 57) return 'Drizzle'
  if (code <= 67) return 'Rain'
  if (code <= 77 || code === 85 || code === 86) return 'Snow'
  return code >= 95 ? 'Thunderstorm' : 'Rain showers'
}

export function weather(input) {
  const location = place(input)
  return cached('weather:' + location.toLowerCase(), 900, async () => {
    const query = new URLSearchParams({ name: location, count: 1, countryCode: 'IN' })
    const geo = await (await upstream('https://geocoding-api.open-meteo.com/v1/search?' + query)).json()
    const city = geo.results?.[0]
    check(city, 'City not found in India. Try the nearest larger town.', 404)
    const params = new URLSearchParams({
      latitude: city.latitude,
      longitude: city.longitude,
      timezone: 'Asia/Kolkata',
      current: 'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m',
      daily:
        'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max',
    })
    const result = await (await upstream('https://api.open-meteo.com/v1/forecast?' + params)).json()
    const { current: c, daily: d } = result
    check(
      d?.time?.length === 7 &&
        [
          c?.temperature_2m,
          c?.relative_humidity_2m,
          c?.wind_speed_10m,
          c?.precipitation,
          c?.weather_code,
        ].every(Number.isFinite),
      'Current weather is incomplete.',
      502,
    )
    const forecast = d.time.map((date, i) => {
      const [high, low, rain, chance, code] = [
        d.temperature_2m_max,
        d.temperature_2m_min,
        d.precipitation_sum,
        d.precipitation_probability_max,
        d.weather_code,
      ].map((field) => field[i])
      check([high, low, rain, chance, code].every(Number.isFinite), 'Forecast is incomplete.', 502)
      const day = new Date(date + 'T00:00:00Z')
      return {
        day: day.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' }),
        date: day.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
        isoDate: date,
        max: Math.round(high),
        min: Math.round(low),
        condition: condition(code),
        rainfall: rain,
        chance,
      }
    })
    return {
      source: 'https://open-meteo.com/',
      current: {
        location: [city.name, city.admin1].filter(Boolean).join(', '),
        temp: c.temperature_2m,
        condition: condition(c.weather_code),
        humidity: c.relative_humidity_2m,
        wind: c.wind_speed_10m,
        rainfall: c.precipitation,
        lastUpdated: c.time.replace('T', ' ') + ' IST',
      },
      forecast,
      rainfallChart: forecast.map(({ day, rainfall }) => ({ day, rainfall })),
      insights: [
        'Total forecast precipitation over seven days is ' +
          forecast.reduce((n, x) => n + x.rainfall, 0).toFixed(1) +
          ' mm.',
        'Today’s highest hourly precipitation probability is ' + forecast[0].chance + '%.',
        'Forecast temperatures range from ' +
          Math.min(...forecast.map((x) => x.min)) +
          '°C to ' +
          Math.max(...forecast.map((x) => x.max)) +
          '°C.',
      ],
    }
  })
}
