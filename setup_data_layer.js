const fs = require('fs');
const path = require('path');

const baseDir = 'd:/AGRISENSE 2.0';

const files = {
  'src/services/apiClient.js': `const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const apiClient = async (endpoint, options = {}) => {
  const url = \`\${baseURL}\${endpoint}\`;
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      // 'Authorization': \`Bearer \${localStorage.getItem('token')}\`
    },
  };
  
  const mergedOptions = { ...defaultOptions, ...options };
  
  if (options.body instanceof FormData) {
    delete mergedOptions.headers['Content-Type'];
  }

  try {
    const response = await fetch(url, mergedOptions);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || \`API request failed with status \${response.status}\`);
    }
    return await response.json();
  } catch (error) {
    console.error('API Client Error:', error);
    throw error;
  }
};

export default apiClient;`,

  'src/mock/sensorMock.js': `export const mockSensors = [
  { id: 'sensor-1', name: 'Field 1 Sensor Node', location: { lat: 28.7041, lng: 77.1025 }, data: { pH: 6.5, moisture: 45, nitrogen: 40, phosphorus: 20, potassium: 30, organicMatter: 2.5, ec: 1.2, temperature: 24 }, status: 'active', lastUpdated: new Date().toISOString() },
  { id: 'sensor-2', name: 'Field 2 Sensor Node', location: { lat: 28.7050, lng: 77.1030 }, data: { pH: 7.2, moisture: 30, nitrogen: 20, phosphorus: 15, potassium: 25, organicMatter: 1.8, ec: 1.5, temperature: 26 }, status: 'warning', lastUpdated: new Date().toISOString() }
];

export const mockSensorDetails = {
  'sensor-1': mockSensors[0],
  'sensor-2': mockSensors[1]
};`,

  'src/mock/cropMock.js': `export const mockCropRecommendations = {
  'sensor-1': [
    { crop: 'Wheat', suitabilityScore: 92, expectedYield: '4.5 tons/ha', recommendedActions: ['Apply urea'] },
    { crop: 'Mustard', suitabilityScore: 85, expectedYield: '1.2 tons/ha', recommendedActions: [] }
  ],
  'sensor-2': [
    { crop: 'Rice', suitabilityScore: 78, expectedYield: '5.0 tons/ha', recommendedActions: ['Requires more water'] },
    { crop: 'Maize', suitabilityScore: 88, expectedYield: '3.5 tons/ha', recommendedActions: [] }
  ]
};

export const mockAlternativeCropAnalysis = { suitabilityScore: 65, feasibility: 'Moderate', requiredAdjustments: ['Add phosphorus', 'Increase irrigation frequency'], expectedYield: 'Lower than optimal' };`,

  'src/mock/diseaseMock.js': `export const mockDiseaseDetection = {
  diseaseName: 'Leaf Blight',
  confidence: 94.5,
  description: 'A fungal disease causing yellowing and browning of leaves.',
  recommendedTreatments: ['Apply fungicide X', 'Ensure proper spacing for air circulation', 'Remove infected leaves'],
  preventativeMeasures: ['Crop rotation', 'Use resistant varieties']
};`,

  'src/mock/weatherMock.js': `export const mockWeather = {
  location: 'Delhi, India',
  current: { temperature: 32, condition: 'Sunny', humidity: 45, windSpeed: 12 },
  forecast: [
    { date: '2026-08-16', maxTemp: 33, minTemp: 24, condition: 'Clear' },
    { date: '2026-08-17', maxTemp: 31, minTemp: 23, condition: 'Partly Cloudy' },
    { date: '2026-08-18', maxTemp: 29, minTemp: 22, condition: 'Rain' }
  ]
};`,

  'src/mock/marketMock.js': `export const mockMarketPrices = [
  { crop: 'Wheat', pricePerQuintal: 2125, trend: 'up', market: 'Azadpur Mandi' },
  { crop: 'Rice', pricePerQuintal: 3500, trend: 'stable', market: 'Azadpur Mandi' }
];

export const mockMarketHistory = [
  { date: '2026-08-01', price: 2100 },
  { date: '2026-08-05', price: 2110 },
  { date: '2026-08-10', price: 2120 },
  { date: '2026-08-15', price: 2125 }
];`,

  'src/mock/fertilizerMock.js': `export const mockFertilizerPrices = [
  { id: 'f1', name: 'Urea', pricePerBag: 266, weightKg: 45, availability: 'In Stock' },
  { id: 'f2', name: 'DAP', pricePerBag: 1350, weightKg: 50, availability: 'Limited' }
];

export const mockFertilizerDetails = {
  'f1': { ...mockFertilizerPrices[0], usage: 'Nitrogen source for crops' },
  'f2': { ...mockFertilizerPrices[1], usage: 'Phosphorus source for crops' }
};`,

  'src/mock/newsMock.js': `export const mockNews = [
  { id: 'n1', title: 'New MSP announced for Rabi crops', date: '2026-08-10', source: 'AgriMinistry' },
  { id: 'n2', title: 'Monsoon expected to be normal this year', date: '2026-08-12', source: 'IMD' }
];`,

  'src/mock/schemeMock.js': `export const mockSchemes = [
  { id: 's1', name: 'PM-KISAN', description: 'Income support of Rs. 6000 per year', eligibility: 'Small and marginal farmers' },
  { id: 's2', name: 'PMFBY', description: 'Crop insurance scheme', eligibility: 'All farmers' }
];`,

  'src/mock/chatbotMock.js': `export const mockChatbotResponses = {
  default: "I'm an AI assistant. How can I help you with your farming today?",
  greeting: "Hello! Welcome to Agrisense.",
  weather: "The weather today is expected to be sunny with a high of 32°C."
};`,

  'src/services/cropRecommendationService.js': `import apiClient from './apiClient';
import { mockCropRecommendations, mockAlternativeCropAnalysis } from '../mock/cropMock';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const getCropRecommendation = async (sensorId) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(800);
    return mockCropRecommendations[sensorId] || [];
  }
  // BACKEND INTEGRATION: GET /api/recommendations/:sensorId
  const response = await apiClient(\`/recommendations/\${sensorId}\`);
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
};`,

  'src/services/sensorService.js': `import apiClient from './apiClient';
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
  const response = await apiClient(\`/sensors/\${sensorId}/data\`);
  return response.data || null;
};

export const getSensorDetails = async (sensorId) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(500);
    return mockSensorDetails[sensorId] || null;
  }
  // BACKEND INTEGRATION: GET /api/sensors/:sensorId
  const response = await apiClient(\`/sensors/\${sensorId}\`);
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
};`,

  'src/services/diseaseDetectionService.js': `import apiClient from './apiClient';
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
};`,

  'src/services/chatbotService.js': `import apiClient from './apiClient';
import { mockChatbotResponses } from '../mock/chatbotMock';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const sendMessage = async (message, conversationId) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(1000);
    const lowerMsg = message.toLowerCase();
    let reply = mockChatbotResponses.default;
    if (lowerMsg.includes('hi') || lowerMsg.includes('hello')) reply = mockChatbotResponses.greeting;
    if (lowerMsg.includes('weather')) reply = mockChatbotResponses.weather;
    return { text: reply, sender: 'bot' };
  }
  // BACKEND INTEGRATION: POST /api/chatbot/message
  const response = await apiClient('/chatbot/message', {
    method: 'POST',
    body: JSON.stringify({ message, conversationId })
  });
  return response.data || { text: '', sender: 'bot' };
};`,

  'src/services/weatherService.js': `import apiClient from './apiClient';
import { mockWeather } from '../mock/weatherMock';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const getWeather = async (location) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(600);
    return mockWeather;
  }
  // BACKEND INTEGRATION: GET /api/weather?location=...
  const response = await apiClient(\`/weather?location=\${encodeURIComponent(location)}\`);
  return response.data || null;
};`,

  'src/services/marketPriceService.js': `import apiClient from './apiClient';
import { mockMarketPrices, mockMarketHistory } from '../mock/marketMock';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const getMarketPrices = async (crop, location) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(700);
    return mockMarketPrices;
  }
  // BACKEND INTEGRATION: GET /api/market/prices?crop=...&location=...
  const response = await apiClient(\`/market/prices?crop=\${encodeURIComponent(crop)}&location=\${encodeURIComponent(location)}\`);
  return response.data || [];
};

export const getMarketPriceHistory = async (crop, location, range) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(700);
    return mockMarketHistory;
  }
  // BACKEND INTEGRATION: GET /api/market/history?crop=...&location=...&range=...
  const response = await apiClient(\`/market/history?crop=\${encodeURIComponent(crop)}&location=\${encodeURIComponent(location)}&range=\${encodeURIComponent(range)}\`);
  return response.data || [];
};`,

  'src/services/fertilizerService.js': `import apiClient from './apiClient';
import { mockFertilizerPrices, mockFertilizerDetails } from '../mock/fertilizerMock';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const getFertilizerPrices = async (location) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(600);
    return mockFertilizerPrices;
  }
  // BACKEND INTEGRATION: GET /api/fertilizers/prices?location=...
  const response = await apiClient(\`/fertilizers/prices?location=\${encodeURIComponent(location)}\`);
  return response.data || [];
};

export const getFertilizerDetails = async (fertilizerId) => {
  if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
    await delay(600);
    return mockFertilizerDetails[fertilizerId] || null;
  }
  // BACKEND INTEGRATION: GET /api/fertilizers/:fertilizerId
  const response = await apiClient(\`/fertilizers/\${fertilizerId}\`);
  return response.data || null;
};`,

  'src/services/newsService.js': `import apiClient from './apiClient';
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
};`,

  'src/services/schemeService.js': `import apiClient from './apiClient';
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
};`,

  'src/services/authService.js': `import apiClient from './apiClient';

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
};`,

  'docs/API_INTEGRATION.md': `# API Integration Documentation

This document outlines the service layer integration points for the AGRISENSE React application.

## Base URL
All API requests use \`import.meta.env.VITE_API_BASE_URL\` as the prefix.

## Authentication
Authentication is managed via \`authService.js\`. A bearer token should be passed in headers, managed within \`apiClient.js\`.

## Environment Variables
- \`VITE_API_BASE_URL\`: URL to the backend API (e.g., \`http://localhost:3000/api\`)
- \`VITE_USE_MOCK_DATA\`: Set to \`'true'\` to bypass backend calls and use local mock data.

## Endpoints

### 1. Auth Service
- \`POST /api/auth/login\`: Authenticates a user.
- \`POST /api/auth/logout\`: Logs out a user.
- \`GET /api/auth/me\`: Retrieves current logged-in user.
- \`POST /api/auth/register\`: Registers a new user.

### 2. Sensor Service
- \`GET /api/sensors\`: Fetches all sensors.
- \`GET /api/sensors/:sensorId\`: Fetches details of a specific sensor.
- \`GET /api/sensors/:sensorId/data\`: Fetches latest data metrics for a specific sensor (pH, moisture, etc.).
- \`POST /api/sensors\`: Registers a new sensor node.

### 3. Crop Recommendation Service
- \`GET /api/recommendations/:sensorId\`: Fetches crop recommendations based on sensor data.
- \`POST /api/recommendations/analyze\`: Analyzes an alternative crop for a specific sensor environment.

### 4. Disease Detection Service
- \`POST /api/disease/detect\`: Uploads an image (multipart/form-data) to detect plant diseases.

### 5. Chatbot Service
- \`POST /api/chatbot/message\`: Sends a message to the AI chatbot and retrieves the response.

### 6. Weather Service
- \`GET /api/weather?location={location}\`: Retrieves current weather and forecast for a given location.

### 7. Market Price Service
- \`GET /api/market/prices?crop={crop}&location={location}\`: Retrieves current market prices.
- \`GET /api/market/history?crop={crop}&location={location}&range={range}\`: Retrieves historical market prices.

### 8. Fertilizer Service
- \`GET /api/fertilizers/prices?location={location}\`: Fetches fertilizer prices for a region.
- \`GET /api/fertilizers/:fertilizerId\`: Retrieves details for a specific fertilizer.

### 9. News Service
- \`GET /api/news\`: Retrieves agriculture-related news.

### 10. Scheme Service
- \`GET /api/schemes\`: Retrieves government agricultural schemes.
`
};

Object.entries(files).forEach(([filePath, content]) => {
  const fullPath = path.join(baseDir, filePath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log(\`Created \${filePath}\`);
});
