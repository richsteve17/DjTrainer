import { useEffect, useRef } from 'react'

// Draws a static waveform from an AudioBuffer onto a canvas.
// The playhead is rendered as an overlay div.
export default function WaveformCanvas({
  buffer,
  currentTime = 0,
  duration = 0,
  color = '#e05555',
  height = 32,
  onClick,
}) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const W = canvas.width
    const H = canvas.height
    ctx.clearRect(0, 0, W, H)

    if (!buffer) return

    const data = buffer.getChannelData(0)
    const blockSize = Math.ceil(data.length / W)

    ctx.fillStyle = color
    for (let x = 0; x < W; x++) {
      let min = 1
      let max = -1
      for (let j = 0; j < blockSize; j++) {
        const v = data[x * blockSize + j] || 0
        if (v < min) min = v
        if (v > max) max = v
      }
      const barH = Math.max(1, (max - min) * H * 0.5)
      ctx.fillRect(x, (H - barH) / 2, 1, barH)
    }
  }, [buffer, color])

  const playheadPct = duration > 0 ? Math.min((currentTime / duration) * 100, 100) : 0

  const handleClick = (e) => {
    if (!onClick || !duration) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const t = (x / rect.width) * duration
    onClick(t)
  }

  return (
    <div
      className="relative w-full overflow-hidden cursor-pointer"
      style={{ height }}
      onClick={handleClick}
    >
      <canvas
        ref={canvasRef}
        width={512}
        height={height}
        className="w-full h-full"
      />
      {/* Red playhead */}
      <div
        className="absolute top-0 h-full w-px bg-red-500 z-10 pointer-events-none"
        style={{ left: `${playheadPct}%` }}
      />
    </div>
  )
}
