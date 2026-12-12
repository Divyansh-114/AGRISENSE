import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { LineChart as Chart, MapPin } from 'lucide-react'
import { useData } from '../services/apiClient'
import { LoadingState, ErrorState } from '../components/StateIndicators'
import { useFarm } from '../farmContext'

export default function MarketPrices() {
  const { t } = useFarm()
  const [filters, set] = useState({ crop: 'Wheat', state: 'Uttar Pradesh', days: 30, market: '' })
  const { data, loading, retry, error } = useData('market/prices?' + new URLSearchParams(filters))
  const change = (key, value) =>
    set({
      ...filters,
      [key]: value,
      market: ['state', 'crop'].includes(key) ? '' : key === 'market' ? value : filters.market,
    })
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <h1 className="flex items-center gap-3">
        <Chart className="text-primary-600" />
        {t('Market Prices')}
      </h1>
      <p className="muted">
        AGMARKNET via{' '}
        <a className="link" href="https://mandi-api.vercel.app/">
          Mandi API
        </a>{' '}
        · Mean of reported modal prices across available varieties, ₹ per quintal. Check each date for
        freshness.
      </p>
      <section className="panel space-y-6">
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {[
            [
              'crop',
              'Select Crop',
              [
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
              ],
            ],
            [
              'state',
              'State',
              ['Uttar Pradesh', 'Punjab', 'Maharashtra', 'Karnataka', 'Madhya Pradesh'],
            ],
            ['market', 'Select Market', data?.markets.map((m) => m.name) || []],
          ].map(([key, title, list]) => (
            <label key={key}>
              {t(title)}
              <select
                className="control mt-2"
                disabled={key === 'market' && !data}
                value={key === 'market' ? data?.current.name || '' : filters[key]}
                onChange={(e) => change(key, e.target.value)}
              >
                {list.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <div className="flex flex-wrap gap-1 bg-slate-100 p-1 w-fit rounded-lg">
          {[7, 30, 90, 365].map((n) => (
            <button
              key={n}
              onClick={() => change('days', n)}
              className={
                'px-3 py-2 text-sm rounded-md ' +
                (filters.days === n ? 'bg-primary-600 text-white' : 'text-slate-600')
              }
            >
              {n} days
            </button>
          ))}
        </div>
        {loading && <LoadingState />}
        {error && <ErrorState message={error} onRetry={retry} />}
        {data && (
          <>
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="rounded-xl p-5 bg-slate-50 border border-slate-200 space-y-3">
                <p className="muted">
                  {data.current.name} · {data.commodity}
                </p>
                <h2 className="text-3xl font-bold">₹{data.current.price.toLocaleString('en-IN')}</h2>
                {data.change !== null && (
                  <p className="font-semibold">
                    {data.change > 0 ? '+' : ''}
                    {data.change}% vs 7 days earlier
                  </p>
                )}
                <p className="muted">
                  {data.current.date} · {data.current.count} record(s)
                </p>
              </div>
              <div className="lg:col-span-2 min-w-0">
                <h3 className="font-bold mb-4">{t('Price Trend (₹/Quintal)')}</h3>
                {data.trend.length > 1 ? (
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data.trend} margin={{ right: 18 }}>
                        <CartesianGrid vertical={false} strokeDasharray="3 3" />
                        <XAxis
                          dataKey="date"
                          fontSize={11}
                          tickFormatter={(v) => v.slice(5)}
                          minTickGap={20}
                        />
                        <YAxis fontSize={11} domain={['auto', 'auto']} />
                        <Tooltip contentStyle={{ color: '#1e293b' }} />
                        <Line dataKey="price" stroke="#16a34a" strokeWidth={3} dot={{ r: 3 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="muted">Too few accessible observations to plot this range.</p>
                )}
                <p className="muted">
                  Reported dates only · {data.trend.length} observations in this period.
                </p>
              </div>
            </div>
            <h3 className="font-bold">Available markets · {data.state}</h3>
            <div className="overflow-x-auto">
              <table className="farm-table">
                <thead>
                  <tr>
                    <th>{t('Market')}</th>
                    <th>{t('Price (₹/quintal)')}</th>
                    <th>{t('Records')}</th>
                    <th>{t('Arrival date')}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.markets.map((m) => (
                    <tr key={m.name}>
                      <td>
                        <button
                          className="link flex gap-2 text-left"
                          onClick={() => change('market', m.name)}
                        >
                          <MapPin size={16} />
                          {m.name}
                        </button>
                      </td>
                      <td>₹{m.price.toLocaleString('en-IN')}</td>
                      <td>{m.count}</td>
                      <td>{m.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  )
}
