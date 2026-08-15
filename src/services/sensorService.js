import apiClient from './apiClient';
import { mockSensors, mockSensorDetails } from '../mock/sensorMock';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const getSensors = async () => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(500);
    return mockSensors;
  }
  // BACKEND INTEGRATION: GET /api/sensors
  const response = await apiClient('/sensors');
  return response.data || [];
};

export const getSensorData = async (sensorId) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(500);
    return mockSensorDetails[sensorId]?.data || null;
  }
  // BACKEND INTEGRATION: GET /api/sensors/:sensorId/data
  const response = await apiClient(`/sensors/${sensorId}/data`);
  return response.data || null;
};

export const getSensorDetails = async (sensorId) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(500);
    return mockSensorDetails[sensorId] || null;
  }
  // BACKEND INTEGRATION: GET /api/sensors/:sensorId
  const response = await apiClient(`/sensors/${sensorId}`);
  return response.data || null;
};

export const addSensor = async (sensorData) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(800);
    return { success: true, id: 'new-sensor' };
  }
  // BACKEND INTEGRATION: POST /api/sensors
  const response = await apiClient('/sensors', {
    method: 'POST',
    body: JSON.stringify(sensorData)
  });
  return response.data || {};
};
