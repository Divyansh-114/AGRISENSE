import {
  LayoutDashboard,
  Sprout,
  ShieldAlert,
  CloudRain,
  LineChart,
  Beaker,
  Newspaper,
  MessageSquare,
  Cpu,
  User,
  Settings,
} from 'lucide-react'

export const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Crop Recommendation', path: '/crop-recommendation', icon: Sprout },
  { name: 'Disease Detection', path: '/disease-detection', icon: ShieldAlert },
  { name: 'Weather Forecast', path: '/weather', icon: CloudRain },
  { name: 'Market Prices', path: '/market-prices', icon: LineChart },
  { name: 'Fertilizer Prices', path: '/fertilizer-prices', icon: Beaker },
  { name: 'News & Schemes', path: '/news', icon: Newspaper },
  { name: 'AI Chatbot', path: '/chatbot', icon: MessageSquare },
  { name: 'My Sensors', path: '/sensors', icon: Cpu },
  { name: 'Profile', path: '/profile', icon: User },
  { name: 'Settings', path: '/settings', icon: Settings },
]
