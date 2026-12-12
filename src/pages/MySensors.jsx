import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Cpu, Plus } from 'lucide-react'
import { useFarm } from '../farmContext'
import api from '../services/apiClient'
import SensorDetails from './SensorDetails'

export default function MySensors() {
  const { channels, update, t } = useFarm()
  const [id, setId] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  function activate(id) {
    update({ channels: [id, ...channels.filter((x) => x !== id)] })
  }
  async function add(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api('sensors/' + id)
      activate(id)
      setId('')
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <section className="panel space-y-4">
        <h1 className="flex items-center gap-3">
          <Cpu className="text-primary-600" />
          {t('My Sensors')}
        </h1>
        <p className="muted">
          Use a public ThingSpeak channel. Only the channel ID is saved on this device. Readings come
          from the latest recorded entry and may be old.
        </p>
        <form onSubmit={add} className="flex flex-wrap gap-3 items-end">
          <label className="flex-1">
            {t('Channel ID')}
            <input
              required
              className="control mt-2"
              pattern="[1-9][0-9]{0,8}"
              inputMode="numeric"
              value={id}
              onChange={(e) => setId(e.target.value)}
            />
          </label>
          <button className="action flex items-center gap-2" disabled={busy}>
            <Plus size={16} />
            {busy ? 'Connecting…' : t('Add New Sensor')}
          </button>
        </form>
        {error && (
          <p className="text-red-600" role="alert">
            {error}
          </p>
        )}
      </section>
      {channels.length > 0 && (
        <>
          <SensorDetails channel={channels[0]} />
          <section className="panel space-y-4">
            {channels.map((id) => (
              <div key={id} className="flex gap-4 flex-wrap justify-between">
                <Link className="link" to={'/sensors/' + id}>
                  Channel {id} ↗
                </Link>
                <button onClick={() => activate(id)} disabled={channels[0] === id}>
                  {channels[0] === id ? t('Active Sensor') : t('Select')}
                </button>
                <button
                  className="text-red-600"
                  onClick={() => update({ channels: channels.filter((x) => x !== id) })}
                >
                  {t('Forget')}
                </button>
              </div>
            ))}
          </section>
        </>
      )}
    </div>
  )
}
