import { useState } from 'react'
import { Newspaper, ArrowUpRight } from 'lucide-react'
import { useData } from '../services/apiClient'
import { useFarm } from '../farmContext'
import { LoadingState, ErrorState } from '../components/StateIndicators'

export default function NewsSchemes() {
  const { lang, t } = useFarm()
  const [schemes, showSchemes] = useState(false)
  const { data, error, loading, retry } = useData(schemes ? 'schemes' : 'news?lang=' + lang)
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <h1 className="flex gap-3 items-center">
        <Newspaper className="text-primary-600" />
        {t('News & Schemes')}
      </h1>
      <section className="panel space-y-6">
        <div className="flex gap-5 border-b border-slate-200">
          {['Latest News', 'Government Schemes'].map((name, i) => (
            <button
              key={name}
              className={
                'pb-3 text-sm font-bold border-b-2 ' +
                (Boolean(i) === schemes
                  ? 'text-primary-700 border-primary-600'
                  : 'text-slate-500 border-transparent')
              }
              onClick={() => showSchemes(Boolean(i))}
            >
              {t(name)}
            </button>
          ))}
        </div>
        {loading && <LoadingState />}
        {error && <ErrorState message={error} onRetry={retry} />}
        {data && (
          <div className="grid lg:grid-cols-2 gap-4">
            {data.map((item, i) => (
              <a
                key={item.url}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className={
                  'block p-5 border border-slate-200 hover:border-primary-600 rounded-xl ' +
                  (!i && !schemes ? 'lg:col-span-2 bg-primary-50' : '')
                }
              >
                <ArrowUpRight size={18} className="float-right text-primary-600" />
                <h3 className="font-bold mb-3 pr-5">{item.title}</h3>
                <p className="muted">
                  {schemes
                    ? item.description
                    : new Date(item.date).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN')}
                </p>
              </a>
            ))}
          </div>
        )}
        <p className="muted">
          {schemes
            ? 'Official portals · Check each program for current eligibility and deadlines.'
            : 'Headlines via Google News · Open a headline to read the original report.'}
        </p>
      </section>
    </div>
  )
}
