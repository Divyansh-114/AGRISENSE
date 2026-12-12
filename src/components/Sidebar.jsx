import React from 'react'
import { useFarm } from '../farmContext'
import { NavLink } from 'react-router-dom'
import { Sprout } from 'lucide-react'
import { navItems } from '../navigation'
export default function Sidebar({ isOpen, setIsOpen }) {
  const { t } = useFarm()
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-slate-800/50 z-20 lg:hidden" onClick={() => setIsOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`
        fixed top-0 left-0 h-dvh w-64 max-w-full bg-white border-r border-slate-200 z-30 transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}
      >
        <div className="flex items-center gap-2 p-6 border-b border-slate-100">
          <Sprout className="w-8 h-8 text-primary-600" />
          <span className="text-xl font-bold text-slate-800 tracking-tight">AGRISENSE</span>
        </div>

        <nav className="p-4 space-y-1 h-[calc(100dvh-80px)] overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            // Add a separator before Profile
            const isBottomSection = item.name === 'Profile'

            return (
              <React.Fragment key={t(item.name)}>
                {isBottomSection && <hr className="my-4 border-slate-100" />}
                <NavLink
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) => `
                    flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors
                    ${
                      isActive
                        ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20'
                        : 'text-slate-600 hover:bg-primary-50 hover:text-primary-600'
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  {t(item.name)}
                </NavLink>
              </React.Fragment>
            )
          })}

          <div className="mt-8 rounded-xl bg-gradient-to-b from-primary-600 to-primary-700 p-4 text-white">
            <h4 className="font-bold mb-1">
              {t('Smart Farming')}
              <br />
              {t('Better Tomorrow')}
            </h4>
            <p className="text-xs text-primary-100 mb-4">{t('Field data and farming tools')}</p>
            <img
              src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&q=80&w=300&h=200"
              alt="Farmer"
              className="w-full h-24 object-cover rounded-lg"
            />
          </div>
        </nav>
      </aside>
    </>
  )
}
