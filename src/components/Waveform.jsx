export default function Waveform({ playing = true, color = '#7c3aed', bars = 5, size = 'md' }) {
  const heights = [40, 70, 100, 70, 40, 60, 90, 60]
  const delays = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1.05]
  const barCount = Math.min(bars, heights.length)
  const barWidth = size === 'sm' ? 2 : size === 'lg' ? 4 : 3
  const maxH = size === 'sm' ? 14 : size === 'lg' ? 32 : 20

  return (
    <div className="flex items-center gap-px" style={{ height: maxH }}>
      {Array.from({ length: barCount }).map((_, i) => (
        <div
          key={i}
          style={{
            width: barWidth,
            maxHeight: maxH,
            height: `${heights[i % heights.length]}%`,
            background: color,
            borderRadius: 1,
            animation: playing ? `waveform 1.2s ease-in-out ${delays[i]}s infinite` : 'none',
            transform: playing ? undefined : 'scaleY(0.3)',
            transformOrigin: 'bottom',
          }}
        />
      ))}
    </div>
  )
}
