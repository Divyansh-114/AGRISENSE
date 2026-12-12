import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Sprout } from 'lucide-react'
import api, { useData } from '../services/apiClient'
import { useFarm } from '../farmContext'
import { LoadingState, ErrorState } from '../components/StateIndicators'

const fields = {
  N: 'Nitrogen ratio',
  P: 'Phosphorus ratio',
  K: 'Potassium ratio',
  temperature: 'Air temperature (°C)',
  humidity: 'Relative humidity (%)',
  ph: 'Soil pH',
  rainfall: 'Rainfall (mm)',
}
export default function CropRecommendation() {
  const { t, channels, crop, setCrop } = useFarm()
  const [values, setValues] = useState(crop?.values || {})
  const [target, setTarget] = useState('')
  const [result, setResult] = useState(crop?.result)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { data } = useData(channels[0] ? 'sensors/' + channels[0] : null)
  function edit(updated) {
    setValues(updated)
    setTarget('')
    setResult(null)
    setError('')
  }
  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const payload = Object.fromEntries(Object.keys(fields).map((key) => [key, Number(values[key])]))
    try {
      const response = await api(
        target ? 'recommendations/analyze' : 'recommendations',
        target ? { ...payload, crop: target } : payload,
      )
      setResult(response)
      setTarget(response.target)
      setCrop({ result: response, values, time: new Date().toLocaleString() })
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <section className="panel">
        <h1 className="flex gap-3 items-center">
          <Sprout className="text-primary-600" />
          {t('Crop Recommendation')}
        </h1>
        <p className="muted mt-3">
          Compare your inputs with 2,200 augmented Indian crop records. The most frequent crop among the
          15 closest matches is shown. This is an experimental comparison, without a yield estimate.
        </p>
        <p className="muted mt-2">
          Use N, P and K ratios on the{' '}
          <a
            className="link"
            href="https://www.kaggle.com/datasets/atharvaingle/crop-recommendation-dataset"
          >
            reference dataset
          </a>{' '}
          scale. Do not enter kg/ha. The source does not specify the rainfall period.
        </p>
        {data ? (
          <details className="mt-4 bg-primary-50 p-4 rounded-xl">
            <summary>
              Use readings from {data.name} · {new Date(data.lastSync).toLocaleString()}
            </summary>
            <p className="muted my-2">Match only fields with compatible units.</p>
            {data.fields
              .filter((f) => f.value && Number.isFinite(Number(f.value)))
              .map((f) => (
                <div key={f.name} className="my-2">
                  <label>
                    {f.label} · {f.value}
                    <select
                      className="control"
                      value=""
                      onChange={(e) => edit({ ...values, [e.target.value]: f.value })}
                    >
                      <option disabled value="">
                        Copy reading to…
                      </option>
                      {Object.entries(fields).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              ))}
          </details>
        ) : (
          <Link className="link mt-3 inline-block" to="/sensors">
            Connect a public sensor →
          </Link>
        )}
        <form onSubmit={submit} className="mt-6">
          <fieldset disabled={busy} className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 items-end">
            {Object.entries(fields).map(([k, title]) => (
              <label key={k}>
                {t(title)}
                <input
                  className="control mt-2"
                  required
                  type="number"
                  step="any"
                  name={k}
                  value={values[k] ?? ''}
                  onChange={(e) => edit({ ...values, [k]: e.target.value })}
                />
              </label>
            ))}
            <button className="action">{t('Compare crops')}</button>
          </fieldset>
        </form>
        {busy && <LoadingState />}
        {error && <ErrorState message={error} />}
      </section>
      {result && (
        <section className="panel space-y-5">
          <div className="p-5 bg-primary-50 rounded-xl">
            <p className="font-bold text-primary-700">{t('Recommended Crop')}</p>
            <h2 className="font-bold text-3xl my-2 capitalize">{result.crop}</h2>
            <p>
              {result.count} of the {result.total} nearest records · match frequency only
            </p>
          </div>
          <form onSubmit={submit} className="flex flex-wrap items-end gap-4">
            <label className="flex-1">
              {t('Select Crop')}
              <select
                className="control mt-2 capitalize"
                value={target}
                disabled={busy}
                onChange={(e) => setTarget(e.target.value)}
              >
                {result.crops.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <button className="action" disabled={busy}>
              {t('Compare ranges')}
            </button>
          </form>
          <h3 className="font-bold capitalize">{result.target} · observed ranges</h3>
          <div className="overflow-x-auto">
            <table className="farm-table">
              <thead>
                <tr>
                  <th>{t('Parameter')}</th>
                  <th>{t('Input')}</th>
                  <th>{t('Dataset range')}</th>
                  <th>{t('Position')}</th>
                </tr>
              </thead>
              <tbody>
                {result.parameters.map((p) => (
                  <tr key={p.name}>
                    <td>{t(fields[p.name])}</td>
                    <td>{p.current}</td>
                    <td>
                      {p.low.toFixed(2)} – {p.high.toFixed(2)}
                    </td>
                    <td className={p.status === 'Within' ? 'text-primary-700' : 'text-orange-600'}>
                      {t(p.status)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted">
            These ranges describe records in the dataset. Ask a local extension officer to interpret your
            soil test before making planting or fertilizer decisions.
          </p>
        </section>
      )}
    </div>
  )
}
