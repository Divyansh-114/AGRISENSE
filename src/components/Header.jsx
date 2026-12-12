import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, Search, Moon, Sun, User } from 'lucide-react'
import { useFarm } from '../farmContext'
import { navItems } from '../navigation'

export default function Header({ toggleSidebar }) {
  const { name, lang, theme, t, update } = useFarm()
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const results = navItems.filter((i) => t(i.name).toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <header className="sticky top-0 z-10 bg-white border-b border-slate-200 px-4 md:px-8 py-3 flex items-center justify-between gap-3">
      <button
        aria-label="Open menu"
        onClick={toggleSidebar}
        className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden"
      >
        <Menu />
      </button>
      <span className="sm:hidden font-bold text-primary-700">AGRISENSE</span>
      <form
        className="relative max-w-md w-full hidden sm:block"
        onSubmit={(event) => {
          event.preventDefault()
          if (results.length) {
            navigate(results[0].path)
            setQuery('')
          }
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setQuery('')
        }}
      >
        <Search className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
        <input
          type="search"
          aria-label="Search pages"
          placeholder={t('Search pages')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-slate-50 rounded-xl text-sm"
        />
        {query && (
          <div className="absolute bg-white rounded-lg shadow-lg border border-slate-200 w-full mt-1">
            {results.map((i) => (
              <Link
                key={i.path}
                className="block p-2 hover:bg-primary-50"
                to={i.path}
                onClick={() => setQuery('')}
              >
                {t(i.name)}
              </Link>
            ))}
            {!results.length && <p className="p-3">No matching page</p>}
          </div>
        )}
      </form>
      <div className="flex items-center gap-3 md:gap-5 shrink-0">
        <button
          className="font-semibold text-sm text-primary-700"
          onClick={() => update({ lang: lang === 'en' ? 'hi' : 'en' })}
        >
          {lang === 'en' ? 'हिन्दी' : 'English'}
        </button>
        <button
          aria-label="Toggle theme"
          onClick={() => update({ theme: theme === 'light' ? 'dark' : 'light' })}
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        <Link to="/profile" aria-label="Profile" className="flex items-center gap-2">
          <User className="w-9 h-9 rounded-full p-2 bg-primary-50 text-primary-700" />
          <span className="hidden md:block text-sm font-semibold text-slate-800 truncate max-w-32">
            {name || t('Farmer')}
          </span>
        </Link>
      </div>
    </header>
  )
}
