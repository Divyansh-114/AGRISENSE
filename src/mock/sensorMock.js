export const mockSensors = [
  { id: 'sensor-1', name: 'Field 1 Sensor Node', location: { lat: 28.7041, lng: 77.1025 }, data: { pH: 6.5, moisture: 45, nitrogen: 40, phosphorus: 20, potassium: 30, organicMatter: 2.5, ec: 1.2, temperature: 24 }, status: 'active', lastUpdated: new Date().toISOString() },
  { id: 'sensor-2', name: 'Field 2 Sensor Node', location: { lat: 28.7050, lng: 77.1030 }, data: { pH: 7.2, moisture: 30, nitrogen: 20, phosphorus: 15, potassium: 25, organicMatter: 1.8, ec: 1.5, temperature: 26 }, status: 'warning', lastUpdated: new Date().toISOString() }
];

export const mockSensorDetails = {
  'sensor-1': mockSensors[0],
  'sensor-2': mockSensors[1]
};
