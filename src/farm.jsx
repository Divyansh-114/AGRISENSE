import { Farm } from './farmContext'
import { useEffect, useState } from 'react'

const hindi = {
  'Find city': 'शहर खोजें',
  'Channel ID': 'चैनल आईडी',
  'Refresh readings': 'आँकड़े ताज़ा करें',
  'Compare soil and climate measurements with records for 22 crops.':
    'मिट्टी और जलवायु के माप की तुलना २२ फसलों के आँकड़ों से करें।',
  'Connect a public ThingSpeak channel to see its most recent readings here.':
    'नवीनतम आँकड़े देखने के लिए सार्वजनिक ThingSpeak चैनल जोड़ें।',
  'Wheat · Uttar Pradesh': 'गेहूँ · उत्तर प्रदेश',
  'Soil pH': 'मिट्टी का पीएच',
  'Nitrogen ratio': 'नाइट्रोजन अनुपात',
  'Phosphorus ratio': 'फॉस्फोरस अनुपात',
  'Potassium ratio': 'पोटैशियम अनुपात',
  'Air temperature (°C)': 'तापमान (°C)',
  'Relative humidity (%)': 'सापेक्ष आर्द्रता (%)',
  'Rainfall (mm)': 'वर्षा (मिमी)',
  'Compare ranges': 'सीमाओं की तुलना करें',
  Parameter: 'मापदंड',
  Input: 'आपका माप',
  'Dataset range': 'आँकड़ों की सीमा',
  Position: 'स्थिति',
  Below: 'नीचे',
  Above: 'ऊपर',
  Within: 'सीमा के भीतर',
  Market: 'मंडी',
  'Arrival date': 'आवक तिथि',
  Records: 'रिकॉर्ड',
  'Price (₹/quintal)': 'भाव (₹/क्विंटल)',
  Fertilizer: 'उर्वरक',
  '₹ per bag': '₹ प्रति बोरी',
  Basis: 'आधार',
  'PIB source': 'पीआईबी स्रोत',
  'Drag & drop or click to upload': 'अपलोड के लिए चित्र खींचें या क्लिक करें',
  'Closest class': 'निकटतम वर्ग',
  Select: 'चुनें',
  Forget: 'हटाएँ',
  'Loading…': 'लोड हो रहा है…',

  Dashboard: 'डैशबोर्ड',
  'Crop Recommendation': 'फसल सुझाव',
  'Disease Detection': 'रोग पहचान',
  'Weather Forecast': 'मौसम पूर्वानुमान',
  'Market Prices': 'मंडी भाव',
  'Fertilizer Prices': 'उर्वरक मूल्य',
  'News & Schemes': 'समाचार और योजनाएँ',
  'AI Chatbot': 'एआई सहायक',
  'My Sensors': 'मेरे सेंसर',
  Profile: 'प्रोफ़ाइल',
  Settings: 'सेटिंग्स',
  Language: 'भाषा',
  Theme: 'थीम',
  Light: 'हल्की',
  Dark: 'गहरी',
  'Smart Farming': 'स्मार्ट खेती',
  'Better Tomorrow': 'बेहतर कल',
  'Field data and farming tools': 'खेत के आँकड़े और कृषि उपकरण',
  'Weather Today': 'आज का मौसम',
  'View Forecast': 'पूर्वानुमान',
  'Soil readings': 'मिट्टी का विवरण',
  'Current Weather': 'वर्तमान मौसम',
  '7-Day Forecast': '7 दिन का पूर्वानुमान',
  'Rainfall Prediction (mm)': 'वर्षा पूर्वानुमान (मिमी)',
  'Weather Insights for Farmers': 'किसानों के लिए मौसम की जानकारी',
  Humidity: 'नमी',
  Wind: 'हवा',
  Rainfall: 'वर्षा',
  Open: 'खोलें',
  'Latest News': 'ताज़ा समाचार',
  'Government Schemes': 'सरकारी योजनाएँ',
  'View All': 'सभी देखें',
  Save: 'सहेजें',
  'City in India': 'भारत में शहर',
  'Display name': 'नाम',
  Farmer: 'किसान',
  'Search pages': 'पेज खोजें',
  'Upload Image': 'चित्र अपलोड करें',
  'Analyze Image': 'चित्र की जाँच करें',
  'Remove Image': 'चित्र हटाएँ',
  'Add New Sensor': 'सेंसर जोड़ें',
  'Last Updated': 'अंतिम अपडेट',
  'Active Sensor': 'चुना गया सेंसर',
  'Select Crop': 'फसल चुनें',
  'Select Market': 'मंडी चुनें',
  State: 'राज्य',
  'Compare crops': 'फसलों की तुलना करें',
  'Recommended Crop': 'सुझाई गई फसल',
  'Recent Activity': 'हाल की गतिविधि',
  'Explore More': 'और देखें',
  'Price Trend (₹/Quintal)': 'मूल्य रुझान (₹/क्विंटल)',
  'Ask a farming question': 'खेती से जुड़ा प्रश्न पूछें',
  Welcome: 'स्वागत है',
  'No sensor selected': 'कोई सेंसर चुना नहीं गया',
  'Saved on this device': 'इस डिवाइस पर सहेजा गया',
  'Market Snapshot (₹/Quintal)': 'मंडी का सार (₹/क्विंटल)',
  'Your farm overview': 'आपके खेत का सारांश',
}
const defaults = { name: '', location: 'Kanpur', theme: 'light', lang: 'en', channels: [] }
export function FarmProvider({ children }) {
  const [prefs, set] = useState(() => {
    try {
      return { ...defaults, ...JSON.parse(localStorage.getItem('agrisense')) }
    } catch {
      return defaults
    }
  })
  const [crop, setCrop] = useState(null)
  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme
    document.documentElement.lang = prefs.lang
    try {
      localStorage.setItem('agrisense', JSON.stringify(prefs))
    } catch {
      /* storage disabled */
    }
  }, [prefs])
  const update = (patch) => set((p) => ({ ...p, ...patch }))
  const t = (key) => (prefs.lang === 'hi' ? hindi[key] || key : key)
  return <Farm.Provider value={{ ...prefs, t, update, crop, setCrop }}>{children}</Farm.Provider>
}
