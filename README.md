# AGRISENSE 

AGRISENSE is an agricultural advisory interface for exploring crop recommendations, submitting leaf images for disease detection and monitoring soil conditions. This repository contains the React frontend, service adapters and mock datasets. Models and live data are served by a separate backend when configured.

![AGRISENSE dashboard running locally with sample sensor, weather and market records](docs/mock-dashboard.jpg)

The dashboard above displays mock data from the frontend checkout.

## Features

- Sensor dashboard with soil metrics and individual sensor views.
- Crop recommendations and alternative-crop analysis based on sensor context.
- Leaf image upload and disease result display.
- Interfaces for weather, market and fertilizer prices, news and schemes, and agricultural chat.
- Mock mode for demonstrating the interface and service flows locally.

## Run locally

Use Node.js 22.12 or later. Copy [`.env.example`](.env.example) to `.env.local`. The template enables mock mode.

```sh
npm ci
npm run dev
```

Open `http://localhost:5173`. Run `npm run build` to compile the production frontend.

## Architecture

```mermaid
flowchart LR
    Views[React pages] --> Services[Service adapters]
    Services -->|Mock mode| Fixtures[Local mock data]
    Services -->|Backend mode| Client[HTTP client]
    Client --> API[External agricultural API]
```

The frontend uses Vite, React Router, Tailwind CSS and Recharts. Find views in [src/pages](src/pages), reusable UI in [src/components](src/components), request adapters in [src/services](src/services) and fixtures in [src/mock](src/mock).

To connect a backend, set `VITE_USE_MOCK_DATA=false` and point `VITE_API_BASE_URL` at the compatible API base URL. See the [integration notes](docs/API_INTEGRATION.md) and service adapters for the request contract. Values prefixed with `VITE_` are visible to the browser.

Maintained by [Divyansh Saini](https://github.com/Divyansh-114).
