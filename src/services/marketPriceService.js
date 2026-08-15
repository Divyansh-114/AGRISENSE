import apiClient from './apiClient';
import { mockMarketPrices, mockMarketHistory } from '../mock/marketMock';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const getMarketPrices = async (crop, location) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(700);
    return mockMarketPrices;
  }
  // BACKEND INTEGRATION: GET /api/market/prices?crop=...&location=...
  const response = await apiClient(`/market/prices?crop=${encodeURIComponent(crop)}&location=${encodeURIComponent(location)}`);
  return response.data || [];
};

export const getMarketPriceHistory = async (crop, location, range) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(700);
    return mockMarketHistory;
  }
  // BACKEND INTEGRATION: GET /api/market/history?crop=...&location=...&range=...
  const response = await apiClient(`/market/history?crop=${encodeURIComponent(crop)}&location=${encodeURIComponent(location)}&range=${encodeURIComponent(range)}`);
  return response.data || [];
};
