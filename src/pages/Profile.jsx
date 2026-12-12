import { useState } from 'react'
import { useFarm } from '../farmContext'
import { useData } from '../services/apiClient'

export function CityForm() {
  const { location, t, update } = useFarm()
  const [city, setCity] = useState(location)
  const [search, setSearch] = useState('')
  const { data, loading, error, retry } = useData(
    search ? 'weather?location=' + encodeURIComponent(search) : null,
  )
  return (
    <div>
      <form
        className="flex items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (search === city.trim()) retry()
          setSearch(city.trim())
        }}
      >
        <label className="flex-1 min-w-0">
          {t('City in India')}
          <input
            className="control mt-2"
            minLength={2}
            maxLength={60}
            required
            value={city}
            onChange={(e) => {
              setSearch('')
              setCity(e.target.value)
            }}
          />
        </label>
        <button className="action" disabled={loading}>
          {loading ? '…' : t('Find city')}
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-2 text-red-600">
          {error}
        </p>
      )}
      {data && (
        <p className="mt-3">
          {data.current.location} ·{' '}
          <button className="link" onClick={() => update({ location: search })}>
            {search === location ? t('Saved on this device') : t('Save')}
          </button>
        </p>
      )}
    </div>
  )
}

export default function Profile() {
  const { name, t, update } = useFarm()
  const [draft, setDraft] = useState(name)
  const [saved, setSaved] = useState(false)
  return (
    <section className="panel max-w-2xl mx-auto space-y-6">
      <h1>{t('Profile')}</h1>
      <p className="muted">
        Preferences and channel IDs stay in this browser. City searches go to the weather service.
      </p>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          update({ name: draft.trim() })
          setSaved(true)
        }}
      >
        <label>
          {t('Display name')}
          <input
            className="control mt-2"
            maxLength={40}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value)
              setSaved(false)
            }}
          />
        </label>
        <button className="action">{t('Save')}</button>{' '}
        {saved && <span role="status">{t('Saved on this device')}</span>}
      </form>
      <CityForm />
    </section>
  )
}
