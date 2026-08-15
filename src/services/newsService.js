import apiClient from './apiClient';
import { mockNews } from '../mock/newsMock';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const getAgricultureNews = async () => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(500);
    return mockNews;
  }
  // BACKEND INTEGRATION: GET /api/news
  const response = await apiClient('/news');
  return response.data || [];
};
