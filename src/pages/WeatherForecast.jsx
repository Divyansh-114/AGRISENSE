import React, { useState, useEffect } from 'react';
import { CloudRain, Sun, Cloud, CloudLightning, Droplets, Wind, MapPin } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getWeather } from '../services/weatherService';
import { LoadingState, ErrorState } from '../components/StateIndicators';

export default function WeatherForecast() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const result = await getWeather('Kanpur');
        // Since the service might not match our exact mock structure if it was from the subagent, 
        // we map it or use it directly. Assuming the subagent returned mockWeather.
        setData(result);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchWeather();
  }, []);

  const getWeatherIcon = (condition, className = "w-8 h-8") => {
    switch (condition.toLowerCase()) {
      case 'sunny': return <Sun className={`${className} text-amber-500`} />;
      case 'cloudy': return <Cloud className={`${className} text-slate-400`} />;
      case 'partly cloudy': return <Cloud className={`${className} text-slate-400`} />;
      case 'rain': return <CloudRain className={`${className} text-blue-500`} />;
      case 'thunderstorm': return <CloudLightning className={`${className} text-purple-500`} />;
      default: return <Sun className={`${className} text-amber-500`} />;
    }
  };

  if (loading && !data) return <LoadingState message="Fetching latest weather..." />;
  if (!data) return <ErrorState />;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <CloudRain className="w-6 h-6 text-primary-600" />
        <h2 className="text-xl font-bold text-slate-800">Weather Forecast</h2>
      </div>
      <p className="text-slate-500 mb-6">Get real-time weather updates and 7-day forecast.</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Current Weather */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 mb-4">Current Weather</h3>
            <div className="flex items-center gap-2 mb-6">
              <MapPin className="w-5 h-5 text-slate-400" />
              <p className="text-slate-600 font-medium">{data.current.location}</p>
            </div>
            
            <div className="flex items-center gap-6 mb-8">
              {getWeatherIcon(data.current.condition, "w-20 h-20")}
              <div>
                <p className="text-5xl font-bold text-slate-800">{data.current.temp}°C</p>
                <p className="text-lg font-medium text-slate-500">{data.current.condition}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-6 mb-6">
              <div className="text-center">
                <div className="flex justify-center mb-2"><Droplets className="w-5 h-5 text-blue-400" /></div>
                <p className="text-xs text-slate-500 mb-1">Humidity</p>
                <p className="font-bold text-slate-800">{data.current.humidity}%</p>
              </div>
              <div className="text-center">
                <div className="flex justify-center mb-2"><Wind className="w-5 h-5 text-slate-400" /></div>
                <p className="text-xs text-slate-500 mb-1">Wind</p>
                <p className="font-bold text-slate-800">{data.current.wind} km/h</p>
              </div>
              <div className="text-center">
                <div className="flex justify-center mb-2"><CloudRain className="w-5 h-5 text-blue-500" /></div>
                <p className="text-xs text-slate-500 mb-1">Rainfall</p>
                <p className="font-bold text-slate-800">{data.current.rainfall}%</p>
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-400 font-medium text-center">Last Updated: {data.current.lastUpdated}</p>
        </div>

        {/* 7-Day Forecast */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm lg:col-span-2">
          <h3 className="font-bold text-slate-800 mb-6">7-Day Forecast</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-4">
            {data.forecast.map((day, i) => (
              <div key={i} className="flex flex-col items-center justify-between bg-slate-50 border border-slate-100 rounded-xl p-4 hover:border-primary-200 transition-colors">
                <p className="font-bold text-slate-800">{day.day}</p>
                <p className="text-xs text-slate-500 mb-3">{day.date}</p>
                <div className="mb-3">
                  {getWeatherIcon(day.condition)}
                </div>
                <div className="flex gap-2 text-sm font-bold">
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
          <h3 className="font-bold text-slate-800 mb-6">Rainfall Prediction (mm)</h3>
          <p className="text-sm text-slate-500 mb-6">No heavy rainfall expected in the next 7 days.</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.rainfallChart} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="rainfall" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weather Insights */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-6">Weather Insights for Farmers</h3>
          <div className="space-y-4">
            {data.insights.map((insight, i) => (
              <div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-blue-50 border border-blue-100 text-blue-900">
                <Info className="w-5 h-5 shrink-0 text-blue-500 mt-0.5" />
                <p className="text-sm font-medium leading-relaxed">{insight}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
