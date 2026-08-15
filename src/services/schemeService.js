import apiClient from './apiClient';
import { mockSchemes } from '../mock/schemeMock';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const getGovernmentSchemes = async () => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(500);
    return mockSchemes;
  }
  // BACKEND INTEGRATION: GET /api/schemes
  const response = await apiClient('/schemes');
  return response.data || [];
};
