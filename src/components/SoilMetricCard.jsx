import React from 'react'

export default function SoilMetricCard({
  title,
  value,
  unit = '',
  status,
  colorClass = 'text-slate-800',
}) {
  const getStatusColor = (s) => {
    switch (s.toLowerCase()) {
      case 'optimal':
        return 'bg-primary-100 text-primary-700'
      case 'high':
        return 'bg-red-100 text-red-700'
      case 'low':
        return 'bg-amber-100 text-amber-700'
      case 'slightly high':
        return 'bg-orange-100 text-orange-700'
      case 'slightly acidic':
        return 'bg-blue-100 text-blue-700'
      case 'good':
        return 'bg-purple-100 text-purple-700'
      case 'medium':
        return 'bg-amber-100 text-amber-700'
      default:
        return 'bg-slate-100 text-slate-700'
    }
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
      <h4 className="text-sm font-medium text-slate-500 mb-2">{title}</h4>
      <div className="flex items-baseline gap-1 mb-3">
        <span className={`text-2xl font-bold ${colorClass}`}>{value ?? '—'}</span>
        {unit && <span className="text-sm font-medium text-slate-500">{unit}</span>}
      </div>
      {status && (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusColor(status)}`}
        >
          {status}
        </span>
      )}
    </div>
  )
}
