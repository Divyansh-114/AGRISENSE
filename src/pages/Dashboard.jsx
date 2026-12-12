import { Link } from 'react-router-dom'
import { CloudRain, Droplets, Wind, CloudSun, Sprout, Cpu, Clock, ChevronRight } from 'lucide-react'
import { useFarm } from '../farmContext'
import { useData } from '../services/apiClient'

function Status({ request }) {
  if (request.loading)
    return (
      <p className="muted py-3" role="status">
        Loading…
      </p>
    )
  if (request.error)
    return (
      <p role="alert" className="muted py-3">
        {request.error}{' '}
        <button className="link" onClick={request.retry}>
          Retry
        </button>
      </p>
    )
  return null
}

export default function Dashboard() {
  const { channels, name, t, location, crop, lang } = useFarm()
  const sensor = useData(channels[0] ? 'sensors/' + channels[0] : null)
  const weather = useData('weather?location=' + encodeURIComponent(location))
  const prices = useData('market/prices?crop=Wheat&summary=1')
  const news = useData('news?lang=' + lang)
  const w = weather.data?.current
  const s = sensor.data
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 flex flex-col sm:flex-row gap-4">
          <div className="panel flex-1 flex flex-col justify-center">
            <h1 className="text-2xl mb-2">
              {t('Welcome')}
              {name ? ', ' + name : ''}! 👋
            </h1>
            <p className="text-slate-500">
              {t('Your farm overview')} ·{' '}
              <Link className="link" to="/profile">
                {location}
              </Link>
            </p>
          </div>
          <div className="flex flex-col gap-4 flex-1">
            {[
              [Cpu, t('Active Sensor'), s?.name || channels[0] || t('No sensor selected')],
              [Clock, t('Last Updated'), s ? new Date(s.lastSync).toLocaleString() : '—'],
            ].map(([Icon, title, value]) => (
              <Link to="/sensors" key={title} className="panel flex items-center gap-3 flex-1">
                <Icon className="bg-primary-50 rounded-full p-2 text-primary-600 shrink-0" size={42} />
                <div>
                  <p className="muted">{title}</p>
                  <p className="font-bold">{value}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
        <section className="panel">
          <div className="flex justify-between items-start mb-4 gap-3">
            <div>
              <h3 className="font-bold">{t('Weather Today')}</h3>
              <p className="muted">{w?.location || location}</p>
            </div>
            <Link to="/weather" className="link">
              {t('View Forecast')} <ChevronRight className="inline" size={15} />
            </Link>
          </div>
          <Status request={weather} />
          {w && (
            <>
              <div className="flex items-center gap-4 mb-5">
                <CloudSun size={48} className="text-blue-400" />
                <div>
                  <p className="text-3xl font-bold">{w.temp}°C</p>
                  <p className="muted">{w.condition}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-center">
                {[
                  [Droplets, 'Humidity', w.humidity + '%'],
                  [Wind, 'Wind', w.wind + ' km/h'],
                  [CloudRain, 'Rainfall', w.rainfall + ' mm'],
                ].map(([Icon, key, value]) => (
                  <div key={key}>
                    <Icon size={16} className="mx-auto text-slate-400" />
                    <p className="text-xs text-slate-500">{t(key)}</p>
                    <strong className="text-sm">{value}</strong>
                  </div>
                ))}
              </div>
              <a href={weather.data.source} className="block mt-3 text-xs text-slate-500">
                Open-Meteo · {w.lastUpdated}
              </a>
            </>
          )}
        </section>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <section className="panel space-y-4">
          <h3 className="font-bold">{t('Recommended Crop')}</h3>
          <div className="flex items-center gap-4">
            <Sprout className="text-primary-700 bg-primary-100 rounded-full p-3 shrink-0" size={54} />
            {crop ? (
              <div>
                <h2 className="text-2xl font-bold capitalize">{crop.result.crop}</h2>
                <p className="muted">
                  {crop.result.count}/15 closest records · {crop.time}
                </p>
              </div>
            ) : (
              <p className="muted">
                {t('Compare soil and climate measurements with records for 22 crops.')}
              </p>
            )}
          </div>
          <Link to="/crop-recommendation" className="link">
            {t('Compare crops')} →
          </Link>
        </section>
        <section className="panel space-y-4">
          <h3 className="font-bold">{s ? s.name : t('Soil readings')}</h3>
          <Status request={sensor} />
          {s ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {s.fields.map((f) => (
                <div key={f.name}>
                  <p className="muted">{f.label}</p>
                  <strong>{f.value ?? '—'}</strong>
                </div>
              ))}
            </div>
          ) : (
            !channels.length && (
              <p className="muted">
                {t('Connect a public ThingSpeak channel to see its most recent readings here.')}
              </p>
            )
          )}
          <Link className="link" to="/sensors">
            {t('My Sensors')} →
          </Link>
        </section>
      </div>
      <div className="grid xl:grid-cols-3 gap-6">
        <section className="panel space-y-4">
          <h3 className="font-bold">{t('Market Snapshot (₹/Quintal)')}</h3>
          <p className="muted">{t('Wheat · Uttar Pradesh')} · Mandi API</p>
          <Status request={prices} />
          {prices.data?.markets.slice(0, 3).map((m) => (
            <div className="flex gap-3 justify-between" key={m.name}>
              <div className="text-sm">
                {m.name}
                <p className="text-xs text-slate-500">{m.date}</p>
              </div>
              <b>₹{m.price}</b>
            </div>
          ))}
          <Link className="link" to="/market-prices">
            {t('View All')} →
          </Link>
        </section>
        <section className="panel space-y-4">
          <h3 className="font-bold">{t('Latest News')}</h3>
          <Status request={news} />
          {news.data?.slice(0, 3).map((n) => (
            <a
              className="block text-sm hover:text-primary-700 line-clamp-2"
              href={n.url}
              target="_blank"
              rel="noreferrer"
              key={n.url}
            >
              {n.title}
            </a>
          ))}
          <Link className="link" to="/news">
            {t('View All')} →
          </Link>
        </section>
        <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-6 text-white flex flex-col justify-center overflow-hidden relative min-h-56">
          <div className="relative z-[1]">
            <h3 className="text-2xl font-bold mb-2">
              {t('Smart Farming')}
              <br />
              {t('Better Tomorrow')}
            </h3>
            <p className="text-primary-100 text-sm mb-6">{t('Field data and farming tools')}</p>
            <Link
              to="/chatbot"
              className="bg-white text-primary-700 font-bold px-5 py-2 rounded-lg text-sm shadow-lg"
            >
              {t('Explore More')}
            </Link>
          </div>
          <img
            src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&q=80&w=400&h=300"
            alt=""
            className="absolute bottom-0 right-0 w-48 h-48 object-cover opacity-50 mix-blend-overlay rounded-tl-full"
          />
        </div>
      </div>
    </div>
  )
}
