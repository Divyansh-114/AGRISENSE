import { useState, useRef, useEffect } from 'react'
import { UploadCloud, ShieldAlert } from 'lucide-react'
import api from '../services/apiClient'
import { useFarm } from '../farmContext'
import { LoadingState, ErrorState } from '../components/StateIndicators'

export default function DiseaseDetection() {
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  const { t } = useFarm()
  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    },
    [previewUrl],
  )
  function select(next) {
    if (loading) return
    setResult(null)
    setFile(null)
    setPreviewUrl(null)
    setError(null)
    fileInputRef.current.value = ''
    if (!next) return
    if (!['image/jpeg', 'image/png'].includes(next.type) || !next.size || next.size > 4000000) {
      setError('Choose a nonempty JPEG or PNG up to 4 MB.')
      return
    }
    setFile(next)
    setPreviewUrl(URL.createObjectURL(next))
  }
  const handleAnalyze = async () => {
    if (!file || loading) return
    setLoading(true)
    setResult(null)
    setError(null)
    try {
      const form = new FormData()
      form.append('image', file)
      setResult(await api('disease/detect', form))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <ShieldAlert className="w-6 h-6 text-primary-600" />
        <h2 className="text-xl font-bold text-slate-800">{t('Disease Detection')}</h2>
      </div>
      <p className="text-slate-500 mb-6">
        Upload a single tomato, potato or bell pepper leaf. The public{' '}
        <a className="link" href="https://huggingface.co/imaflower/plantvillage-mobilenetv3">
          PlantVillage MobileNetV3
        </a>{' '}
        model always chooses among 15 classes, even for unrelated images. Other crops are unsupported.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Section */}
        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm flex flex-col h-full">
          <div
            className="border-2 border-dashed border-slate-300 rounded-xl p-5 md:p-10 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-slate-50 hover:border-primary-400 transition-colors flex-1"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              select(e.dataTransfer.files[0])
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter') fileInputRef.current.click()
            }}
          >
            <input
              type="file"
              className="hidden"
              ref={fileInputRef}
              accept="image/jpeg,image/png"
              disabled={loading}
              onChange={(e) => select(e.target.files[0])}
            />
            {previewUrl ? (
              <div className="relative w-full h-full min-h-[200px] flex items-center justify-center">
                <img
                  src={previewUrl}
                  alt="Crop preview"
                  className="max-h-64 object-contain rounded-lg"
                />
              </div>
            ) : (
              <>
                <UploadCloud className="w-12 h-12 text-slate-400 mb-4" />
                <h3 className="text-lg font-bold text-slate-800 mb-2">{t('Upload Image')}</h3>
                <p className="text-sm text-slate-500 max-w-xs mx-auto">
                  {t('Drag & drop or click to upload')}
                </p>
                <p className="text-xs text-slate-400 mt-2">
                  JPEG or PNG · 4 MB · 96 px minimum · 16 MP maximum
                </p>
              </>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-2 justify-between items-center">
            {file && (
              <button
                onClick={() => select(null)}
                disabled={loading}
                className="text-sm text-red-500 hover:text-red-600 font-medium px-4 py-2"
              >
                {t('Remove Image')}
              </button>
            )}
            <button
              onClick={handleAnalyze}
              disabled={!file || loading}
              className={`ml-auto px-8 py-3 rounded-xl font-bold text-white transition-colors ${!file || loading ? 'bg-slate-300 cursor-not-allowed' : 'bg-primary-600 hover:bg-primary-700'}`}
            >
              {loading ? 'Analyzing...' : t('Analyze Image')}
            </button>
          </div>
        </div>

        {/* Result Section */}
        <div className="flex flex-col h-full">
          {loading && (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm h-full flex items-center justify-center">
              <LoadingState message="Running AI model..." />
            </div>
          )}
          {error && (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm h-full flex items-center justify-center">
              <ErrorState message={error} onRetry={file ? handleAnalyze : null} />
            </div>
          )}

          {!loading && !error && result && (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm flex-1 flex flex-col">
              <p className="muted">{t('Closest class')} · MobileNetV3</p>
              <h3 className="text-2xl font-bold my-4">{result.diseaseName}</h3>
              {[result, ...result.alternatives].map((row) => (
                <div className="my-3" key={row.label}>
                  <div className="flex justify-between gap-2">
                    <span>{row.diseaseName}</span>
                    <strong>{row.confidence}%</strong>
                  </div>
                  <progress className="w-full accent-green-600" value={row.confidence} max="100" />
                </div>
              ))}
              <p className="muted mt-5">
                These are model scores. The classifier cannot determine severity or validate the plant
                species. Confirm suspected disease with a local agronomist before treatment.
              </p>
            </div>
          )}
          {!result && !error && !loading && (
            <div className="border border-dashed border-slate-300 rounded-2xl p-8 flex flex-col justify-center items-center text-center">
              <ShieldAlert className="text-slate-400 mb-4" size={48} />
              <p className="muted">
                Center the leaf in good light. The image is processed on the server without being saved
                by AGRISENSE.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
