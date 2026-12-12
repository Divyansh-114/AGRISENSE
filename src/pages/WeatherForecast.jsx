import {
  Info,
  CloudRain,
  Sun,
  Cloud,
  CloudLightning,
  Droplets,
  Wind,
  MapPin,
  CloudFog,
  Snowflake,
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useFarm } from '../farmContext'
import { useData } from '../services/apiClient'
import { CityForm } from './Profile'
import { LoadingState, ErrorState } from '../components/StateIndicators'

export default function WeatherForecast() {
  const { location, t } = useFarm()
  const { loading, data, error, retry } = useData('weather?location=' + encodeURIComponent(location))

  const getWeatherIcon = (condition, className = 'w-8 h-8') => {
    switch (condition.toLowerCase()) {
      case 'snow':
        return <Snowflake className={className} />
      case 'fog':
        return <CloudFog className={className} />
      case 'clear':
        return <Sun className={`${className} text-amber-500`} />
      case 'cloudy':
        return <Cloud className={`${className} text-slate-400`} />
      case 'partly cloudy':
        return <Cloud className={`${className} text-slate-400`} />
      case 'rain':
        return <CloudRain className={`${className} text-blue-500`} />
      case 'thunderstorm':
        return <CloudLightning className={`${className} text-purple-500`} />
      default:
        return <CloudRain className={`${className} text-amber-500`} />
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <CloudRain className="w-6 h-6 text-primary-600" />
        <h2 className="text-xl font-bold text-slate-800">{t('Weather Forecast')}</h2>
      </div>
      <p className="text-slate-500 mb-6">
        <a href="https://open-meteo.com/" className="link">
          Open-Meteo
        </a>{' '}
        · Model estimates in IST · CC BY 4.0
      </p>

      <div className="max-w-lg">
        <CityForm />
      </div>
      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={retry} />}
      {data && (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Current Weather */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-slate-800 mb-4">{t('Current Weather')}</h3>
                <div className="flex items-center gap-2 mb-6">
                  <MapPin className="w-5 h-5 text-slate-400" />
                  <p className="text-slate-600 font-medium">{data.current.location}</p>
                </div>

                <div className="flex items-center gap-6 mb-8">
                  {getWeatherIcon(data.current.condition, 'w-14 h-14')}
                  <div>
                    <p className="text-4xl font-bold text-slate-800">{data.current.temp}°C</p>
                    <p className="text-lg font-medium text-slate-500">{data.current.condition}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-6 mb-6">
                  <div className="text-center">
                    <div className="flex justify-center mb-2">
                      <Droplets className="w-5 h-5 text-blue-400" />
                    </div>
                    <p className="text-xs text-slate-500 mb-1">{t('Humidity')}</p>
                    <p className="font-bold text-slate-800">{data.current.humidity}%</p>
                  </div>
                  <div className="text-center">
                    <div className="flex justify-center mb-2">
                      <Wind className="w-5 h-5 text-slate-400" />
                    </div>
                    <p className="text-xs text-slate-500 mb-1">{t('Wind')}</p>
                    <p className="font-bold text-slate-800">{data.current.wind} km/h</p>
                  </div>
                  <div className="text-center">
                    <div className="flex justify-center mb-2">
                      <CloudRain className="w-5 h-5 text-blue-500" />
                    </div>
                    <p className="text-xs text-slate-500 mb-1">{t('Rainfall')}</p>
                    <p className="font-bold text-slate-800">{data.current.rainfall} mm</p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-400 font-medium text-center">
                {t('Last Updated')} · {data.current.lastUpdated}
              </p>
            </div>

            {/* 7-Day Forecast */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm xl:col-span-2">
              <h3 className="font-bold text-slate-800 mb-6">{t('7-Day Forecast')}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                {data.forecast.map((day, i) => (
                  <div
                    key={i}
                    className="flex flex-col items-center justify-between bg-slate-50 border border-slate-100 rounded-xl p-2 hover:border-primary-200 transition-colors"
                  >
                    <p className="font-bold text-slate-800">{day.day}</p>
                    <p className="text-xs text-slate-500 mb-3">{day.date}</p>
                    <div className="mb-3">{getWeatherIcon(day.condition)}</div>
                    <span className="text-xs text-blue-600 mb-1">{day.chance}%</span>
                    <div className="flex gap-1 text-sm font-bold">
                      <span className="text-slate-800">{day.max}°</span>
                      <span className="text-slate-400">{day.min}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Rainfall Chart */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-800 mb-6">{t('Rainfall Prediction (mm)')}</h3>
              <p className="text-sm text-slate-500 mb-6">
                Daily precipitation total · Percentages above show the highest hourly chance each day.
              </p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.rainfallChart}
                    margin={{ top: 0, right: 0, bottom: 0, left: -20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#94a3b8', fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <Tooltip
                      cursor={{ fill: '#f8fafc' }}
                      contentStyle={{
                        borderRadius: '8px',
                        border: 'none',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      }}
                    />
                    <Bar isAnimationActive={false} dataKey="rainfall" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Weather Insights */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-800 mb-6">{t('Weather Insights for Farmers')}</h3>
              <div className="space-y-4">
                {data.insights.map((insight, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-4 rounded-xl bg-blue-50 border border-blue-100 text-blue-900"
                  >
                    <Info className="w-5 h-5 shrink-0 text-blue-500 mt-0.5" />
                    <p className="text-sm font-medium leading-relaxed">{insight}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
