import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Sprout, ShieldAlert, CloudRain, 
  LineChart, Beaker, Newspaper, MessageSquare, 
  Cpu, User, Settings, LogOut 
} from 'lucide-react';

const navItems = [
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
];

export default function Sidebar({ isOpen, setIsOpen }) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-800/50 z-20 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-screen w-64 bg-white border-r border-slate-200 z-30 transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex items-center gap-2 p-6 border-b border-slate-100">
          <Sprout className="w-8 h-8 text-primary-600" />
          <span className="text-xl font-bold text-slate-800 tracking-tight">AGRISENSE</span>
        </div>

        <nav className="p-4 space-y-1 h-[calc(100vh-80px)] overflow-y-auto">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            // Add a separator before Profile
            const isBottomSection = item.name === 'Profile';
            
            return (
              <React.Fragment key={item.name}>
                {isBottomSection && <hr className="my-4 border-slate-100" />}
                <NavLink
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) => `
                    flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors
                    ${isActive 
                      ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20' 
                      : 'text-slate-600 hover:bg-primary-50 hover:text-primary-600'
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  {item.name}
                </NavLink>
              </React.Fragment>
            );
          })}
          
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors mt-2">
            <LogOut className="w-5 h-5" />
            Logout
          </button>
          
          <div className="mt-8 rounded-xl bg-gradient-to-b from-primary-600 to-primary-700 p-4 text-white">
            <h4 className="font-bold mb-1">Smart Farming<br/>Better Tomorrow</h4>
            <p className="text-xs text-primary-100 mb-4">Empowering farmers with AI & real-time insights</p>
            <img 
              src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&q=80&w=300&h=200" 
              alt="Farmer" 
              className="w-full h-24 object-cover rounded-lg"
            />
          </div>
        </nav>
      </aside>
    </>
  );
}
