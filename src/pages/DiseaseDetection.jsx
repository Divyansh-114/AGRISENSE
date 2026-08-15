import React, { useState, useRef } from 'react';
import { UploadCloud, ShieldAlert, AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { detectDisease } from '../services/diseaseDetectionService';
import { LoadingState, ErrorState } from '../components/StateIndicators';

export default function DiseaseDetection() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setResult(null);
      setError(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.startsWith('image/')) {
      setFile(droppedFile);
      setPreviewUrl(URL.createObjectURL(droppedFile));
      setResult(null);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const data = await detectDisease(file);
      setResult(data);
    } catch (err) {
      setError('Failed to analyze the image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <ShieldAlert className="w-6 h-6 text-primary-600" />
        <h2 className="text-xl font-bold text-slate-800">Disease Detection</h2>
      </div>
      <p className="text-slate-500 mb-6">Upload a clear image of the affected leaf/crop.</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Section */}
        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm flex flex-col h-full">
          <div 
            className="border-2 border-dashed border-slate-300 rounded-xl p-12 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-slate-50 hover:border-primary-400 transition-colors flex-1"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
          >
            <input 
              type="file" 
              className="hidden" 
              ref={fileInputRef} 
              accept="image/*"
              onChange={handleFileSelect}
            />
            {previewUrl ? (
              <div className="relative w-full h-full min-h-[200px] flex items-center justify-center">
                <img src={previewUrl} alt="Crop preview" className="max-h-64 object-contain rounded-lg" />
              </div>
            ) : (
              <>
                <UploadCloud className="w-12 h-12 text-slate-400 mb-4" />
                <h3 className="text-lg font-bold text-slate-800 mb-2">Upload Image</h3>
                <p className="text-sm text-slate-500 max-w-xs mx-auto">Drag & drop or click to upload</p>
                <p className="text-xs text-slate-400 mt-2">JPG, PNG (Max 5MB)</p>
              </>
            )}
          </div>

          <div className="mt-6 flex justify-between items-center">
            {file && (
              <button 
                onClick={(e) => { e.stopPropagation(); setFile(null); setPreviewUrl(null); setResult(null); }}
                className="text-sm text-red-500 hover:text-red-600 font-medium px-4 py-2"
              >
                Remove Image
              </button>
            )}
            <button 
              onClick={handleAnalyze}
              disabled={!file || loading}
              className={`ml-auto px-8 py-3 rounded-xl font-bold text-white transition-colors ${!file || loading ? 'bg-slate-300 cursor-not-allowed' : 'bg-primary-600 hover:bg-primary-700'}`}
            >
              {loading ? 'Analyzing...' : 'Analyze Image'}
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
              <ErrorState message={error} onRetry={handleAnalyze} />
            </div>
          )}
          
          {!loading && !error && result && (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm flex-1 flex flex-col">
              <div className="flex gap-6 mb-8 border-b border-slate-100 pb-8">
                <div className="w-24 h-24 bg-red-50 rounded-2xl flex items-center justify-center shrink-0 border border-red-100">
                  <span className="text-5xl">🍂</span>
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Detection Result</p>
                  <h3 className="text-2xl font-bold text-slate-800 mb-3">{result.diseaseName}</h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Severity</p>
                      <span className="inline-flex items-center gap-1.5 bg-orange-100 text-orange-700 text-xs font-bold px-2.5 py-1 rounded-md">
                        <div className="w-1.5 h-1.5 rounded-full bg-orange-500"></div>
                        {result.severity}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Confidence Score</p>
                      <p className="font-bold text-slate-800">{result.confidence}%</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-8 flex-1">
                <h4 className="font-bold text-slate-800 mb-2">About {result.diseaseName}</h4>
                <p className="text-sm text-slate-600 mb-4">{result.description}</p>
                
                <h4 className="font-bold text-slate-800 mb-2 text-sm mt-6">Symptoms:</h4>
                <ul className="list-disc list-inside space-y-1">
                  {result.symptoms.map((symptom, idx) => (
                    <li key={idx} className="text-sm text-slate-600">{symptom}</li>
                  ))}
                </ul>
              </div>
              
              <div className="flex justify-end mt-auto">
                <button className="text-primary-600 font-bold text-sm hover:text-primary-700 transition-colors">
                  View Treatment Guide &rarr;
                </button>
              </div>
            </div>
          )}

          {!loading && !error && !result && (
            <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-8 h-full flex flex-col items-center justify-center text-center">
               <ShieldAlert className="w-12 h-12 text-slate-300 mb-4" />
               <p className="text-slate-500 font-medium">Upload an image to see detection results here.</p>
            </div>
          )}
        </div>
      </div>

      {/* Recommended Treatment Section (only visible if result exists) */}
      {result && (
        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-6">Recommended Treatment</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {result.recommendedTreatments.map((treatment, idx) => (
              <div key={idx} className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between hover:border-primary-300 transition-colors">
                <div className="w-8 h-8 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center font-bold mb-3 border border-primary-100">
                  {idx + 1}
                </div>
                <p className="text-sm font-medium text-slate-800 leading-snug">{treatment}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-start gap-2 bg-green-50 text-green-800 p-4 rounded-xl border border-green-100">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-green-600" />
            <p className="text-sm font-medium">
              <span className="font-bold text-green-700">Note:</span> Early detection and treatment can save your crop and improve productivity.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
