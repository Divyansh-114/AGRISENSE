import apiClient from './apiClient';
import { mockFertilizerPrices, mockFertilizerDetails } from '../mock/fertilizerMock';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const getFertilizerPrices = async (location) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(600);
    return mockFertilizerPrices;
  }
  // BACKEND INTEGRATION: GET /api/fertilizers/prices?location=...
  const response = await apiClient(`/fertilizers/prices?location=${encodeURIComponent(location)}`);
  return response.data || [];
};

export const getFertilizerDetails = async (fertilizerId) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(600);
    return mockFertilizerDetails[fertilizerId] || null;
  }
  // BACKEND INTEGRATION: GET /api/fertilizers/:fertilizerId
  const response = await apiClient(`/fertilizers/${fertilizerId}`);
  return response.data || null;
};
