import React, { useState, useEffect } from 'react';
import { Beaker, TrendingUp, TrendingDown, Info } from 'lucide-react';
import { getFertilizerPrices } from '../services/fertilizerService';
import { LoadingState, ErrorState } from '../components/StateIndicators';

export default function FertilizerPrices() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchFertilizers = async () => {
      try {
        const result = await getFertilizerPrices('Kanpur');
        setData(result);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFertilizers();
  }, []);

  if (loading && !data) return <LoadingState message="Fetching latest fertilizer prices..." />;
  if (!data) return <ErrorState />;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <Beaker className="w-6 h-6 text-primary-600" />
        <h2 className="text-xl font-bold text-slate-800">Fertilizer Prices</h2>
      </div>
      <p className="text-slate-500 mb-6">Check latest fertilizer prices in your area.</p>

      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-y border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold rounded-tl-lg">Fertilizer</th>
                <th className="px-6 py-4 font-semibold">Price (₹/Bag)</th>
                <th className="px-6 py-4 font-semibold">Change (%)</th>
                <th className="px-6 py-4 font-semibold rounded-tr-lg">Last Updated</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item, i) => (
                <tr key={i} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-800 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center text-primary-600">
                      <Beaker className="w-4 h-4" />
                    </div>
                    {item.name}
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-800">₹{item.price.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 font-bold ${item.isUp ? 'text-green-600' : 'text-red-600'}`}>
                      {item.isUp ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      {item.change}%
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-500">{item.lastUpdated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex items-start gap-2 bg-slate-50 text-slate-600 p-4 rounded-xl border border-slate-100">
          <Info className="w-5 h-5 shrink-0 mt-0.5 text-slate-400" />
          <p className="text-sm">
            Prices may vary slightly in local markets. Please check before purchase. Subsidized prices are applicable for registered farmers only.
          </p>
        </div>
      </div>
    </div>
  );
}
