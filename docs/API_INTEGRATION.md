# API Integration Documentation

This document outlines the service layer integration points for the AGRISENSE React application.

## Base URL
All API requests use `import.meta.env.VITE_API_BASE_URL` as the prefix.

## Authentication
Authentication is managed via `authService.js`. A bearer token should be passed in headers, managed within `apiClient.js`.

## Environment Variables
- `VITE_API_BASE_URL`: URL to the backend API (e.g., `http://localhost:3000/api`)
- `VITE_USE_MOCK_DATA`: Set to `'true'` to bypass backend calls and use local mock data.

## Endpoints

### 1. Auth Service
- `POST /api/auth/login`: Authenticates a user.
- `POST /api/auth/logout`: Logs out a user.
- `GET /api/auth/me`: Retrieves current logged-in user.
- `POST /api/auth/register`: Registers a new user.

### 2. Sensor Service
- `GET /api/sensors`: Fetches all sensors.
- `GET /api/sensors/:sensorId`: Fetches details of a specific sensor.
- `GET /api/sensors/:sensorId/data`: Fetches latest data metrics for a specific sensor (pH, moisture, etc.).
- `POST /api/sensors`: Registers a new sensor node.

### 3. Crop Recommendation Service
- `GET /api/recommendations/:sensorId`: Fetches crop recommendations based on sensor data.
- `POST /api/recommendations/analyze`: Analyzes an alternative crop for a specific sensor environment.

### 4. Disease Detection Service
- `POST /api/disease/detect`: Uploads an image (multipart/form-data) to detect plant diseases.

### 5. Chatbot Service
- `POST /api/chatbot/message`: Sends a message to the AI chatbot and retrieves the response.

### 6. Weather Service
- `GET /api/weather?location={location}`: Retrieves current weather and forecast for a given location.

### 7. Market Price Service
- `GET /api/market/prices?crop={crop}&location={location}`: Retrieves current market prices.
- `GET /api/market/history?crop={crop}&location={location}&range={range}`: Retrieves historical market prices.

### 8. Fertilizer Service
- `GET /api/fertilizers/prices?location={location}`: Fetches fertilizer prices for a region.
- `GET /api/fertilizers/:fertilizerId`: Retrieves details for a specific fertilizer.

### 9. News Service
- `GET /api/news`: Retrieves agriculture-related news.

### 10. Scheme Service
- `GET /api/schemes`: Retrieves government agricultural schemes.
