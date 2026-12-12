import { useParams, Link } from 'react-router-dom'
import { useData } from '../services/apiClient'
import { ErrorState, LoadingState } from '../components/StateIndicators'
import SoilMetricCard from '../components/SoilMetricCard'

export default function SensorDetails({ channel }) {
  const { sensorId } = useParams()
  const { data, loading, error, retry } = useData('sensors/' + encodeURIComponent(channel || sensorId))
  if (loading) return <LoadingState />
  return (
    <section className="panel space-y-5">
      {!channel && (
        <Link className="link" to="/sensors">
          ← My Sensors
        </Link>
      )}
      {error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : (
        <>
          <h1>
            {data.name} · {data.id}
          </h1>
          <p className="muted">
            Recorded {new Date(data.lastSync).toLocaleString()} ·{' '}
            <a href={data.source} className="link">
              ThingSpeak ↗
            </a>
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {data.fields.map((f) => (
              <SoilMetricCard key={f.name} title={f.label} value={f.value} />
            ))}
          </div>
          <button className="link" onClick={retry}>
            Refresh readings
          </button>
        </>
      )}
    </section>
  )
}
