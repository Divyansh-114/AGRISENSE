import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  CloudRain, Droplets, Wind, TrendingUp, 
  Sprout, Cpu, Clock, ChevronRight, Activity
} from 'lucide-react';
import { LoadingState, ErrorState } from '../components/StateIndicators';
// import { getSensorData } from '../services/sensorService';
// import { getCropRecommendation } from '../services/cropRecommendationService';
// import { getWeather } from '../services/weatherService';
// import { getMarketPrices } from '../services/marketPriceService';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    // Simulate fetching data for the dashboard until services are fully ready
    setTimeout(() => {
      setData({
        sensor: { id: 'SN-AX12B7', status: 'Active', lastUpdated: '14 Aug 2025, 10:30 AM' },
        crop: { name: 'Wheat', suitability: 'Highly Suitable', confidence: 92 },
        soil: { ph: 6.8, moisture: 23, nitrogen: 56, phosphorus: 32, potassium: 245, ec: 0.78, temp: 28 },
        weather: { location: 'Kanpur, Uttar Pradesh', temp: 32, condition: 'Partly Cloudy', humidity: 62, wind: 12, rainfall: 0 },
        market: [
          { crop: 'Wheat', price: 2125, change: 2.5, isUp: true },
          { crop: 'Rice (Paddy)', price: 1890, change: 1.2, isUp: false },
          { crop: 'Maize', price: 1780, change: 1.8, isUp: true },
        ],
        activity: [
          { id: 1, title: 'Sensor SN-AX12B7 synced', time: '14 Aug 2025, 10:30 AM', type: 'sensor' },
          { id: 2, title: 'Crop recommendation generated', time: '14 Aug 2025, 10:31 AM', type: 'crop' },
          { id: 3, title: 'Soil report updated', time: '14 Aug 2025, 10:32 AM', type: 'report' },
        ]
      });
      setLoading(false);
    }, 1000);
  }, []);

  if (loading) return <LoadingState message="Loading your dashboard..." />;
  if (!data) return <ErrorState />;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/* Top Row: Welcome & Weather */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="col-span-1 lg:col-span-2 flex flex-col sm:flex-row gap-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex-1 flex flex-col justify-center">
            <h1 className="text-2xl font-bold text-slate-800 mb-2">Welcome back, Divyansh! 👋</h1>
            <p className="text-slate-500">Here's what's happening on your farm today.</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex-1 flex items-center gap-4">
              <div className="w-12 h-12 bg-primary-50 rounded-full flex items-center justify-center text-primary-600">
                <Cpu className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500 mb-1">Active Sensor</p>
                <p className="text-lg font-bold text-slate-800">{data.sensor.id}</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex-1 flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-500">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500 mb-1">Last Updated</p>
                <p className="text-sm font-bold text-slate-800">{data.sensor.lastUpdated.split(',')[0]}</p>
                <p className="text-xs font-medium text-slate-500">{data.sensor.lastUpdated.split(',')[1]}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm col-span-1">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-bold text-slate-800">Weather Today</h3>
              <p className="text-sm text-slate-500">{data.weather.location}</p>
            </div>
            <Link to="/weather" className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center">
              View Forecast <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          <div className="flex items-center gap-4 mb-6">
            <CloudRain className="w-12 h-12 text-blue-400" />
            <div>
              <p className="text-3xl font-bold text-slate-800">{data.weather.temp}°C</p>
              <p className="text-sm font-medium text-slate-500">{data.weather.condition}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-4">
            <div className="text-center">
              <div className="flex items-center justify-center text-slate-400 mb-1"><Droplets className="w-4 h-4 mr-1"/></div>
              <p className="text-xs text-slate-500">Humidity</p>
              <p className="font-semibold text-slate-800">{data.weather.humidity}%</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center text-slate-400 mb-1"><Wind className="w-4 h-4 mr-1"/></div>
              <p className="text-xs text-slate-500">Wind</p>
              <p className="font-semibold text-slate-800">{data.weather.wind} km/h</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center text-slate-400 mb-1"><CloudRain className="w-4 h-4 mr-1"/></div>
              <p className="text-xs text-slate-500">Rainfall</p>
              <p className="font-semibold text-slate-800">{data.weather.rainfall}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row: Crop & Soil */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="font-bold text-slate-800 mb-1">Recommended Crop</h3>
              <p className="text-sm text-slate-500">Based on your live sensor data</p>
            </div>
            <span className="bg-primary-50 text-primary-700 text-xs font-bold px-3 py-1 rounded-full flex items-center">
              <Sprout className="w-3 h-3 mr-1" />
              {data.crop.suitability}
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center border-4 border-primary-50">
                <span className="text-2xl">🌾</span>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800">{data.crop.name}</p>
                <p className="text-sm font-medium text-slate-500 mt-1">Confidence Score: <span className="font-bold text-slate-700">{data.crop.confidence}%</span></p>
              </div>
            </div>
            
            <Link to="/crop-recommendation" className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-semibold rounded-lg transition-colors">
              View Details
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="font-bold text-slate-800 mb-1">Your Soil Summary (Live)</h3>
              <p className="text-sm text-slate-500">Sensor {data.sensor.id}</p>
            </div>
            <Link to="/sensors" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              View Report
            </Link>
          </div>
          
          <div className="grid grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-slate-500 mb-1">pH Level</p>
              <p className="text-lg font-bold text-blue-600">{data.soil.ph}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Moisture</p>
              <p className="text-lg font-bold text-blue-500">{data.soil.moisture}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Nitrogen</p>
              <p className="text-lg font-bold text-green-600">{data.soil.nitrogen} <span className="text-xs font-normal">kg/ha</span></p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Phosphorus</p>
              <p className="text-lg font-bold text-orange-600">{data.soil.phosphorus} <span className="text-xs font-normal">kg/ha</span></p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Potassium</p>
              <p className="text-lg font-bold text-purple-600">{data.soil.potassium} <span className="text-xs font-normal">kg/ha</span></p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">EC</p>
              <p className="text-lg font-bold text-emerald-600">{data.soil.ec} <span className="text-xs font-normal">dS/m</span></p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Temp</p>
              <p className="text-lg font-bold text-orange-500">{data.soil.temp}°C</p>
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Row: Market, Activity & Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800">Market Snapshot (₹/Quintal)</h3>
            <Link to="/market-prices" className="text-sm text-primary-600 hover:text-primary-700 font-medium">View All</Link>
          </div>
          <div className="space-y-4">
            {data.market.map((item) => (
              <div key={item.crop} className="flex justify-between items-center">
                <span className="font-medium text-slate-700">{item.crop}</span>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-800">₹{item.price.toLocaleString()}</span>
                  <span className={`text-xs font-bold px-2 py-1 rounded flex items-center ${item.isUp ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                    {item.isUp ? <TrendingUp className="w-3 h-3 mr-1"/> : <TrendingUp className="w-3 h-3 mr-1 transform rotate-180"/>}
                    {item.change}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-6">Recent Activity</h3>
          <div className="space-y-5">
            {data.activity.map((item) => (
              <div key={item.id} className="flex gap-4">
                <div className="mt-1">
                  <div className="w-2 h-2 rounded-full bg-primary-500 ring-4 ring-primary-50"></div>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800 mb-0.5">{item.title}</p>
                  <p className="text-xs text-slate-500">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-6 text-white flex flex-col justify-between overflow-hidden relative">
          <div className="relative z-10">
            <h3 className="text-2xl font-bold mb-2">Smart Farming<br/>Better Tomorrow</h3>
            <p className="text-primary-100 text-sm mb-6">Empowering farmers with AI & real-time insights.</p>
            <button className="bg-white text-primary-700 font-bold px-5 py-2 rounded-lg text-sm hover:bg-primary-50 transition-colors shadow-lg">
              Explore More
            </button>
          </div>
          <img 
            src="https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?auto=format&fit=crop&q=80&w=400&h=300" 
            alt="Farming" 
            className="absolute bottom-0 right-0 w-48 h-48 object-cover opacity-50 mix-blend-overlay rounded-tl-full"
          />
        </div>

      </div>

    </div>
  );
}
