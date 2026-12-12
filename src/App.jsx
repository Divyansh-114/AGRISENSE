import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import { lazy, Suspense } from 'react'
import { LoadingState } from './components/StateIndicators'
import { FarmProvider } from './farm'
import Dashboard from './pages/Dashboard'
import CropRecommendation from './pages/CropRecommendation'
import DiseaseDetection from './pages/DiseaseDetection'
const WeatherForecast = lazy(() => import('./pages/WeatherForecast'))
const MarketPrices = lazy(() => import('./pages/MarketPrices'))
import FertilizerPrices from './pages/FertilizerPrices'
import NewsSchemes from './pages/NewsSchemes'
import AIChatbot from './pages/AIChatbot'
import MySensors from './pages/MySensors'
import SensorDetails from './pages/SensorDetails'
import Profile from './pages/Profile'
import Settings from './pages/Settings'

function App() {
  return (
    <FarmProvider>
      <Router>
        <Suspense fallback={<LoadingState />}>
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="crop-recommendation" element={<CropRecommendation />} />
              <Route path="disease-detection" element={<DiseaseDetection />} />
              <Route path="weather" element={<WeatherForecast />} />
              <Route path="market-prices" element={<MarketPrices />} />
              <Route path="fertilizer-prices" element={<FertilizerPrices />} />
              <Route path="news" element={<NewsSchemes />} />
              <Route path="chatbot" element={<AIChatbot />} />
              <Route path="sensors" element={<MySensors />} />
              <Route path="sensors/:sensorId" element={<SensorDetails />} />
              <Route path="profile" element={<Profile />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Routes>
        </Suspense>
      </Router>
    </FarmProvider>
  )
}

export default App
