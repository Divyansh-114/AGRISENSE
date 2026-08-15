import apiClient from './apiClient';
import { mockDiseaseDetection } from '../mock/diseaseMock';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const detectDisease = async (imageFile) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(1500);
    return mockDiseaseDetection;
  }
  
  const formData = new FormData();
  formData.append('image', imageFile);

  // BACKEND INTEGRATION: POST /api/disease/detect
  const response = await apiClient('/disease/detect', {
    method: 'POST',
    body: formData
  });
  
  return response.data || {};
};
