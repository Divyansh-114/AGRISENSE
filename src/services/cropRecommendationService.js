import apiClient from './apiClient';
import { mockCropRecommendations, mockAlternativeCropAnalysis } from '../mock/cropMock';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const getCropRecommendation = async (sensorId) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(800);
    return mockCropRecommendations[sensorId] || [];
  }
  // BACKEND INTEGRATION: GET /api/recommendations/:sensorId
  const response = await apiClient(`/recommendations/${sensorId}`);
  return response.data || [];
};

export const analyzeAlternativeCrop = async (sensorId, crop) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(800);
    return mockAlternativeCropAnalysis;
  }
  // BACKEND INTEGRATION: POST /api/recommendations/analyze
  const response = await apiClient('/recommendations/analyze', {
    method: 'POST',
    body: JSON.stringify({ sensorId, crop })
  });
  return response.data || {};
};
