import React, { useState, useEffect } from 'react';
import { Sprout, Wifi, AlertCircle, ArrowRight, CheckCircle2, ChevronRight, XCircle, AlertTriangle } from 'lucide-react';
import { getCropRecommendation, analyzeAlternativeCrop } from '../services/cropRecommendationService';
import { LoadingState, ErrorState } from '../components/StateIndicators';
import SoilMetricCard from '../components/SoilMetricCard';

export default function CropRecommendation() {
  const [sensorId, setSensorId] = useState('SN-AX12B7');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const [selectedCrop, setSelectedCrop] = useState('Rice');
  const [analyzing, setAnalyzing] = useState(false);
  const [altAnalysis, setAltAnalysis] = useState(null);

  const fetchData = async () => {
    if (!sensorId) return;
    setLoading(true);
    setError(null);
    try {
      const result = await getCropRecommendation(sensorId);
      if (result && result.sensorId) {
        setData(result);
        setAltAnalysis(null); // reset analysis on new fetch
      } else {
        setError('No data found for this sensor.');
      }
    } catch (err) {
      setError('Failed to fetch recommendation.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAnalyze = async () => {
    if (!data) return;
    setAnalyzing(true);
    try {
      const result = await analyzeAlternativeCrop(data.sensorId, selectedCrop);
      setAltAnalysis(result);
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const getSuitabilityColor = (status) => {
    if (status === 'SUITABLE') return 'bg-green-50 text-green-700 border-green-200';
    if (status === 'PARTIALLY SUITABLE') return 'bg-orange-50 text-orange-700 border-orange-200';
    return 'bg-red-50 text-red-700 border-red-200';
  };

  const getSuitabilityIcon = (status) => {
    if (status === 'SUITABLE') return <CheckCircle2 className="w-8 h-8 text-green-600 mb-2" />;
    if (status === 'PARTIALLY SUITABLE') return <AlertTriangle className="w-8 h-8 text-orange-500 mb-2" />;
    return <XCircle className="w-8 h-8 text-red-500 mb-2" />;
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      
      {/* ==================================================
          1. SENSOR-BASED AI RECOMMENDATION
          ================================================== */}
      <section className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <Sprout className="w-6 h-6 text-primary-600" />
          <h2 className="text-xl font-bold text-slate-800">Crop Recommendation (Sensor Based)</h2>
        </div>
        <p className="text-slate-500 mb-6">Get AI-powered crop recommendations and soil insights from your sensor data.</p>
        
        <div className="flex flex-col md:flex-row gap-6">
          {/* Left: Input & Sensor Status */}
          <div className="flex-1 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Enter Sensor ID</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={sensorId}
                  onChange={(e) => setSensorId(e.target.value)}
                  className="flex-1 border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none"
                  placeholder="e.g. SN-AX12B7"
                />
                <button 
                  onClick={fetchData}
                  className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Fetch Data
                </button>
              </div>
            </div>

            {data && (
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 relative overflow-hidden">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span className="text-sm font-bold text-green-600">Sensor Connected</span>
                </div>
                <p className="font-bold text-slate-800">{data.sensorId}</p>
                <p className="text-xs text-slate-500 mt-1">Last Sync: 14 Aug 2025, 10:30 AM</p>
                <Wifi className="absolute bottom-4 right-4 w-12 h-12 text-slate-200" />
              </div>
            )}
          </div>

          {/* Right: Recommendation Result */}
          <div className="flex-[2]">
            {loading && <LoadingState message="Analyzing soil data..." />}
            {error && <ErrorState message={error} />}
            
            {data && !loading && !error && (
              <div className="border border-primary-200 rounded-xl p-6 bg-primary-50/30 relative">
                <p className="text-sm font-bold text-primary-700 mb-4 uppercase tracking-wider">AI Crop Recommendation</p>
                
                <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                  <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center border-4 border-primary-100 shadow-sm shrink-0">
                    <span className="text-4xl">🌾</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-3xl font-bold text-slate-800">{data.crop}</h3>
                      <span className="bg-primary-100 text-primary-700 text-xs font-bold px-3 py-1 rounded-full">
                        {data.suitability}
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2.5 mb-1 max-w-sm">
                      <div className="bg-primary-600 h-2.5 rounded-full" style={{ width: `${data.confidence}%` }}></div>
                    </div>
                    <div className="flex justify-between max-w-sm mb-4">
                      <span className="text-xs text-slate-500">Confidence Score</span>
                      <span className="text-xs font-bold text-slate-800">{data.confidence}%</span>
                    </div>
                  </div>
                </div>
                
                <p className="text-slate-600 text-sm mt-4 leading-relaxed max-w-2xl">
                  {data.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Live Soil Data (Part of Section 1 but visually distinct) */}
      {data && (
        <section className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <Sprout className="w-5 h-5 text-primary-600" />
            <h3 className="font-bold text-slate-800">Your Soil Content (Live Data)</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <SoilMetricCard title="pH Level" value={data.soilData.ph} colorClass="text-blue-500" />
            <SoilMetricCard title="Moisture" value={data.soilData.moisture} unit="%" colorClass="text-blue-600" />
            <SoilMetricCard title="Nitrogen (N)" value={data.soilData.nitrogen} unit="kg/ha" colorClass="text-green-600" />
            <SoilMetricCard title="Phosphorus (P)" value={data.soilData.phosphorus} unit="kg/ha" colorClass="text-orange-600" />
            <SoilMetricCard title="Potassium (K)" value={data.soilData.potassium} unit="kg/ha" colorClass="text-purple-600" />
            <SoilMetricCard title="Organic Matter" value={data.soilData.organicMatter} unit="%" colorClass="text-purple-700" />
            <SoilMetricCard title="EC" value={data.soilData.ec} unit="dS/m" colorClass="text-emerald-600" />
            <SoilMetricCard title="Soil Temp" value={data.soilData.temperature} unit="°C" colorClass="text-orange-500" />
          </div>
        </section>
      )}

      {/* ==================================================
          2. FARMER'S CROP PREFERENCE
          ================================================== */}
      {data && (
        <section className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
          <div className="max-w-3xl">
            <h3 className="text-xl font-bold text-slate-800 mb-2 flex items-center gap-2">
              <span className="text-2xl">🌱</span> What do you want to grow?
            </h3>
            <p className="text-slate-500 mb-6">Do not want to grow {data.crop}? Select the crop you intend to grow, and we will analyze if your current soil meets its requirements.</p>

            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-slate-50 p-6 rounded-xl border border-slate-100">
              <div className="flex-1 w-full">
                <label className="block text-sm font-bold text-slate-700 mb-2">Select Crop</label>
                <select 
                  value={selectedCrop}
                  onChange={(e) => setSelectedCrop(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 bg-white focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                >
                  <option>Rice</option>
                  <option>Maize</option>
                  <option>Cotton</option>
                  <option>Sugarcane</option>
                  <option>Potato</option>
                </select>
              </div>
              <div className="sm:self-end w-full sm:w-auto">
                <button 
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="w-full sm:w-auto bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 rounded-lg font-bold transition-colors disabled:opacity-50 text-sm shadow-sm"
                >
                  {analyzing ? 'Analyzing...' : 'Check Soil Suitability'}
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ==================================================
          3. SOIL SUITABILITY ANALYSIS (Displays after click)
          ================================================== */}
      {altAnalysis && !analyzing && (
        <section className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          <div className="border-b border-slate-200 pb-4">
            <h3 className="text-2xl font-bold text-slate-800">Soil Suitability Analysis</h3>
            <p className="text-slate-500">Analysis for growing <span className="font-bold text-slate-700">{altAnalysis.crop}</span> using Sensor {data.sensorId}</p>
          </div>

          {/* 6. OVERALL SUITABILITY RESULT */}
          <div className={`border-2 rounded-2xl p-8 flex flex-col items-center justify-center text-center max-w-xl mx-auto ${getSuitabilityColor(altAnalysis.suitability)}`}>
            {getSuitabilityIcon(altAnalysis.suitability)}
            <p className="text-sm font-bold uppercase tracking-widest opacity-80 mb-2">{altAnalysis.crop} SUITABILITY</p>
            <h2 className="text-4xl font-extrabold mb-3">{altAnalysis.suitability}</h2>
            <p className="font-medium opacity-90">{altAnalysis.summaryMessage}</p>
          </div>

          {/* 5. COMPARISON TABLE */}
          <div>
            <h4 className="text-lg font-bold text-slate-800 mb-4">Detailed Parameter Comparison</h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-600 bg-slate-50 uppercase border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-bold">Parameter</th>
                    <th className="px-6 py-4 font-bold">Current Soil</th>
                    <th className="px-6 py-4 font-bold">Required Range</th>
                    <th className="px-6 py-4 font-bold">Status</th>
                    <th className="px-6 py-4 font-bold">What Needs To Change</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {altAnalysis.parameters.map((param, i) => {
                    const isGood = param.status.toLowerCase() === 'good';
                    const isLow = param.status.toLowerCase() === 'low';
                    const isHigh = param.status.toLowerCase() === 'high';
                    return (
                      <tr key={i} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-800">{param.name}</td>
                        <td className="px-6 py-4 font-medium text-slate-700">{param.current}</td>
                        <td className="px-6 py-4 text-slate-600">{param.required}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 font-bold ${isGood ? 'text-green-600' : isHigh ? 'text-orange-500' : 'text-red-500'}`}>
                            {isGood ? <CheckCircle2 className="w-4 h-4" /> : isHigh ? <AlertTriangle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                            {param.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-600">{param.action}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* 7. MISSING COMPONENTS SUMMARY */}
            <div className="bg-red-50/50 rounded-xl p-6 border border-red-100">
              <h4 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-500" /> 
                What is missing?
              </h4>
              <p className="text-sm font-medium text-slate-700 mb-4">
                {altAnalysis.missingComponents.length} soil parameters need improvement:
              </p>
              <div className="space-y-4">
                {altAnalysis.missingComponents.map((item, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-lg border border-red-100 shadow-sm">
                    <p className="font-bold text-slate-800 mb-1">{idx + 1}. {item.name}</p>
                    <div className="text-sm text-slate-600 grid grid-cols-2 gap-2 mt-2">
                      <div><span className="text-slate-400">Current:</span> <span className="font-medium text-slate-800">{item.current}</span></div>
                      <div><span className="text-slate-400">Required:</span> <span className="font-medium text-slate-800">{item.required}</span></div>
                    </div>
                    <div className="mt-2 text-sm font-bold text-red-600">
                      {item.type === 'deficit' ? `Deficit: ${item.deficit}` : `Status: ${item.status}`}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 8. RECOMMENDED ACTION */}
            <div className="bg-green-50/50 rounded-xl p-6 border border-green-100">
              <h4 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="text-xl">🌱</span> 
                What should you do?
              </h4>
              <p className="text-sm text-slate-600 mb-4 italic">
                * Recommendations are provided by the Agrisense Advisory Engine.
              </p>
              <ul className="space-y-3">
                {altAnalysis.recommendedActions.map((action, idx) => (
                  <li key={idx} className="flex items-start gap-3 bg-white p-4 rounded-lg border border-green-100 shadow-sm">
                    <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                    <span className="text-sm font-medium text-slate-800">{action}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

        </section>
      )}

    </div>
  );
}
