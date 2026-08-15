import apiClient from './apiClient';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const login = async (credentials) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(800);
    return { token: 'mock-token', user: { id: 1, name: 'Farmer' } };
  }
  // BACKEND INTEGRATION: POST /api/auth/login
  const response = await apiClient('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials)
  });
  if (response.data?.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data || null;
};

export const logout = async () => {
  localStorage.removeItem('token');
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(200);
    return { success: true };
  }
  // BACKEND INTEGRATION: POST /api/auth/logout
  await apiClient('/auth/logout', { method: 'POST' }).catch(() => {});
  return { success: true };
};

export const getCurrentUser = async () => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(300);
    return { id: 1, name: 'Farmer' };
  }
  // BACKEND INTEGRATION: GET /api/auth/me
  const response = await apiClient('/auth/me');
  return response.data || null;
};

export const register = async (userData) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(1000);
    return { success: true, message: 'Registered successfully' };
  }
  // BACKEND INTEGRATION: POST /api/auth/register
  const response = await apiClient('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData)
  });
  return response.data || null;
};
