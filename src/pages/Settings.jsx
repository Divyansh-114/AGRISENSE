import { useFarm } from '../farmContext'
export default function Settings() {
  const { lang, theme, update, t } = useFarm()
  return (
    <section className="panel space-y-5 max-w-2xl mx-auto">
      <h1>{t('Settings')}</h1>
      <label>
        {t('Language')}
        <select className="control mt-2" value={lang} onChange={(e) => update({ lang: e.target.value })}>
          <option value="en">English</option>
          <option value="hi">हिन्दी</option>
        </select>
      </label>
      <label>
        {t('Theme')}
        <select
          className="control mt-2"
          value={theme}
          onChange={(e) => update({ theme: e.target.value })}
        >
          <option value="light">{t('Light')}</option>
          <option value="dark">{t('Dark')}</option>
        </select>
      </label>
      <p className="muted">
        {t('Saved on this device')} · Hindi covers navigation, selected controls and news. Some data and
        explanations remain in English.
      </p>
    </section>
  )
}
