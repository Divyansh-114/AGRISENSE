import apiClient from './apiClient';
import { mockWeather } from '../mock/weatherMock';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const getWeather = async (location) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(600);
    return mockWeather;
  }
  // BACKEND INTEGRATION: GET /api/weather?location=...
  const response = await apiClient(`/weather?location=${encodeURIComponent(location)}`);
  return response.data || null;
};
