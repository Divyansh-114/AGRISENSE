import { Beaker } from 'lucide-react'
import { useFarm } from '../farmContext'
import { useData } from '../services/apiClient'
import { LoadingState, ErrorState } from '../components/StateIndicators'

export default function FertilizerPrices() {
  const { t } = useFarm()
  const { data, error, retry, loading } = useData('fertilizers/prices')
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <h1 className="flex gap-3 items-center">
        <Beaker className="text-primary-600" />
        {t('Fertilizer Prices')}
      </h1>
      <p className="muted">
        Indian government reference prices for the stated period. Confirm today’s local dealer price and
        any extra charges before purchase.
      </p>
      <section className="panel overflow-x-auto">
        {loading && <LoadingState />}
        {error && <ErrorState message={error} onRetry={retry} />}
        {data && (
          <table className="farm-table">
            <thead>
              <tr>
                <th>{t('Fertilizer')}</th>
                <th>{t('₹ per bag')}</th>
                <th>{t('Basis')}</th>
                <th>{t('PIB source')}</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.name}>
                  <td>{item.name}</td>
                  <td className="font-bold">
                    ₹{item.price} / {item.unit}
                  </td>
                  <td>{item.note}</td>
                  <td>
                    <a href={item.url} className="link">
                      {item.period} ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
