export default function ProgressBar({ value, max, color = '#7c3aed', height = 6, showLabel = false, className = '' }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0

  return (
    <div className={className}>
      {showLabel && (
        <div className="flex justify-between text-xs text-dj-muted mb-1">
          <span>{value}/{max} lessons</span>
          <span>{pct}%</span>
        </div>
      )}
      <div
        className="w-full rounded-full overflow-hidden"
        style={{ height, background: '#2a2a3d' }}
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  )
}
