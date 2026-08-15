import React, { useState, useEffect } from 'react';
import { Cpu, Plus, Wifi, WifiOff, MapPin, Battery } from 'lucide-react';
import { getSensors, getSensorDetails } from '../services/sensorService';
import { LoadingState, ErrorState } from '../components/StateIndicators';
import SoilMetricCard from '../components/SoilMetricCard';

export default function MySensors() {
  const [loading, setLoading] = useState(true);
  const [sensors, setSensors] = useState([]);
  const [activeSensor, setActiveSensor] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const sensorsList = await getSensors();
        setSensors(sensorsList);
        if (sensorsList.length > 0) {
          const details = await getSensorDetails(sensorsList[0].id);
          setActiveSensor(details);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleViewSensor = async (id) => {
    try {
      const details = await getSensorDetails(id);
      setActiveSensor(details);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && !sensors.length) return <LoadingState message="Fetching your sensors..." />;
  if (!sensors.length && !loading) return <ErrorState message="No sensors found." />;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Cpu className="w-6 h-6 text-primary-600" />
            <h2 className="text-xl font-bold text-slate-800">My Sensors</h2>
          </div>
          <p className="text-slate-500">Manage and monitor your connected soil sensors.</p>
        </div>
        <button className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center justify-center transition-colors">
          <Plus className="w-4 h-4 mr-1" /> Add New Sensor
        </button>
      </div>

      {activeSensor && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-8 mb-8">
          
          <div className="lg:w-1/3 flex flex-col justify-center">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold text-slate-800">{activeSensor.id}</h3>
            </div>
            
            <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-3 py-1.5 rounded-full text-xs font-bold mb-6 w-max border border-green-100">
              <Wifi className="w-3.5 h-3.5" /> {activeSensor.status}
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Cpu className="w-5 h-5 text-slate-400 shrink-0" />
                <div>
                  <p className="text-slate-500 font-medium mb-0.5">Last Sync</p>
                  <p className="font-bold text-slate-800">{activeSensor.lastSync}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-slate-400 shrink-0" />
                <div>
                  <p className="text-slate-500 font-medium mb-0.5">Location</p>
                  <p className="font-bold text-slate-800">{activeSensor.location}</p>
                </div>
              </div>
            </div>
            
            <div className="mt-8 flex justify-center">
              <Cpu className="w-32 h-32 text-slate-200" />
            </div>
          </div>

          <div className="lg:w-2/3 grid grid-cols-2 sm:grid-cols-3 gap-4">
            <SoilMetricCard title="pH Level" value={activeSensor.soil.ph} colorClass="text-blue-500" />
            <SoilMetricCard title="Moisture" value={activeSensor.soil.moisture} unit="%" colorClass="text-blue-600" />
            <SoilMetricCard title="Nitrogen (N)" value={activeSensor.soil.nitrogen} unit="kg/ha" colorClass="text-green-600" />
            <SoilMetricCard title="Phosphorus (P)" value={activeSensor.soil.phosphorus} unit="kg/ha" colorClass="text-orange-600" />
            <SoilMetricCard title="Potassium (K)" value={activeSensor.soil.potassium} unit="kg/ha" colorClass="text-purple-600" />
            <SoilMetricCard title="EC" value={activeSensor.soil.ec} unit="dS/m" colorClass="text-emerald-600" />
            <SoilMetricCard title="Soil Temp" value={activeSensor.soil.temperature} unit="°C" colorClass="text-orange-500" />
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center">
               <Battery className="w-6 h-6 text-green-500 mb-2" />
               <p className="text-sm font-medium text-slate-500 mb-1">Battery</p>
               <p className="text-xl font-bold text-slate-800">{activeSensor.battery}%</p>
            </div>
          </div>

        </div>
      )}

      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <h3 className="font-bold text-slate-800 mb-4">All Sensors</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-y border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold rounded-tl-lg">Sensor ID</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Last Sync</th>
                <th className="px-6 py-4 font-semibold">Battery</th>
                <th className="px-6 py-4 font-semibold rounded-tr-lg">Action</th>
              </tr>
            </thead>
            <tbody>
              {sensors.map((sensor) => (
                <tr key={sensor.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-800">{sensor.id}</td>
                  <td className="px-6 py-4">
                    {sensor.status.toLowerCase() === 'connected' ? (
                      <span className="inline-flex items-center gap-1.5 text-green-600 font-bold text-xs">
                        <Wifi className="w-3.5 h-3.5" /> Connected
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-red-500 font-bold text-xs">
                        <WifiOff className="w-3.5 h-3.5" /> Offline
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-slate-500">{sensor.lastSync}</td>
                  <td className="px-6 py-4 font-bold text-slate-800">{sensor.battery}%</td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => handleViewSensor(sensor.id)}
                      className="text-primary-600 font-bold hover:text-primary-700 transition-colors"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
