import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { LineChart as LineChartIcon, TrendingUp, TrendingDown, MapPin } from 'lucide-react';
import { getMarketPrices } from '../services/marketPriceService';
import { LoadingState, ErrorState } from '../components/StateIndicators';

export default function MarketPrices() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [selectedCrop, setSelectedCrop] = useState('Wheat');
  const [selectedLocation, setSelectedLocation] = useState('Kanpur (Uttar Pradesh)');
  const [timeRange, setTimeRange] = useState('30 Days');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getMarketPrices(selectedCrop, selectedLocation);
        setData(result);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [selectedCrop, selectedLocation]);

  if (loading && !data) return <LoadingState message="Fetching market data..." />;
  if (!data) return <ErrorState />;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <LineChartIcon className="w-6 h-6 text-primary-600" />
        <h2 className="text-xl font-bold text-slate-800">Market Prices</h2>
      </div>
      <p className="text-slate-500 mb-6">Check latest crop market prices and trends.</p>

      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        
        {/* Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-100">
          <div className="flex flex-col sm:flex-row gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Select Crop</label>
              <select 
                value={selectedCrop}
                onChange={(e) => setSelectedCrop(e.target.value)}
                className="w-48 border border-slate-300 rounded-lg px-4 py-2 bg-white text-sm font-medium outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option>Wheat</option>
                <option>Rice</option>
                <option>Maize</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Select Market</label>
              <select 
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-64 border border-slate-300 rounded-lg px-4 py-2 bg-white text-sm font-medium outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option>Kanpur (Uttar Pradesh)</option>
                <option>Lucknow (Uttar Pradesh)</option>
                <option>Delhi</option>
              </select>
            </div>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-lg self-start lg:self-end mt-4 lg:mt-0">
            {['7 Days', '30 Days', '3 Months', '1 Year'].map((range) => (
              <button 
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${timeRange === range ? 'bg-primary-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        {/* Current Price & Trend Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-8">
          
          <div className="lg:col-span-1 border border-slate-200 rounded-xl p-6 bg-slate-50">
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Current Price</p>
            <div className="flex items-baseline gap-1 mb-2">
              <span className="text-4xl font-bold text-slate-800">₹{data.currentPrice.toLocaleString()}</span>
              <span className="text-slate-500 font-medium">/Quintal</span>
            </div>
            
            <div className={`inline-flex items-center gap-1 font-bold px-2 py-1 rounded mb-8 ${data.isUp ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {data.isUp ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              {data.change}%
              <span className="text-xs font-medium ml-1">vs last week</span>
            </div>

            <p className="text-xs text-slate-400 font-medium">Last Updated: {data.lastUpdated}</p>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-bold text-slate-800 mb-4">Price Trend (₹/Quintal)</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.trend} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 12 }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                    domain={['dataMin - 50', 'dataMax + 50']}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ color: '#16a34a', fontWeight: 'bold' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="price" 
                    stroke="#16a34a" 
                    strokeWidth={3}
                    dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                    activeDot={{ r: 6, strokeWidth: 0, fill: '#16a34a' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Markets Table */}
        <div>
          <h3 className="font-bold text-slate-800 mb-4">Market Prices in Different Markets</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-y border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-semibold rounded-tl-lg">Market</th>
                  <th className="px-4 py-3 font-semibold">Price (₹/Quintal)</th>
                  <th className="px-4 py-3 font-semibold">Change (%)</th>
                  <th className="px-4 py-3 font-semibold rounded-tr-lg">Last Updated</th>
                </tr>
              </thead>
              <tbody>
                {data.markets.map((market, i) => (
                  <tr key={i} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="px-4 py-4 font-medium text-slate-800 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      {market.name}
                    </td>
                    <td className="px-4 py-4 font-bold text-slate-800">₹{market.price.toLocaleString()}</td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center gap-1 font-bold ${market.isUp ? 'text-green-600' : 'text-red-600'}`}>
                        {market.isUp ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                        {market.change}%
                      </span>
                    </td>
                    <td className="px-4 py-4 text-slate-500">{market.lastUpdated}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex justify-end">
            <button className="text-primary-600 font-bold text-sm hover:text-primary-700 transition-colors">
              View All Markets
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
