import { useEffect, useRef } from 'react'

export default function Turntable({ isPlaying, albumArt, labelColor = '#2a1a4e' }) {
  const vinylRef = useRef(null)
  const angleRef = useRef(0)
  const rafRef = useRef(null)
  const lastTimeRef = useRef(null)

  useEffect(() => {
    if (isPlaying) {
      const animate = (now) => {
        if (lastTimeRef.current !== null) {
          const delta = now - lastTimeRef.current
          // ~33.3 RPM = 0.555 rev/s = 200 deg/s
          angleRef.current = (angleRef.current + delta * 0.2) % 360
          if (vinylRef.current) {
            vinylRef.current.style.transform = `rotate(${angleRef.current}deg)`
          }
        }
        lastTimeRef.current = now
        rafRef.current = requestAnimationFrame(animate)
      }
      rafRef.current = requestAnimationFrame(animate)
    } else {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      lastTimeRef.current = null
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [isPlaying])

  return (
    <div className="relative w-full h-full select-none">
      {/* Platter base — slightly larger dark circle */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'radial-gradient(circle at 50% 50%, #2a2a2a 0%, #1a1a1a 100%)',
          boxShadow: '0 4px 24px rgba(0,0,0,0.8), inset 0 0 0 2px #3a3a3a',
        }}
      />

      {/* Vinyl record — spins */}
      <div
        ref={vinylRef}
        className="absolute inset-[3%] rounded-full"
        style={{
          background: `
            radial-gradient(circle at 50% 50%, transparent 0%, transparent 26%, rgba(0,0,0,0.6) 26.5%) center/100% 100% no-repeat,
            repeating-radial-gradient(
              circle at 50% 50%,
              #111 0px, #0a0a0a 0.8px, #1a1a1a 1.6px, #0d0d0d 2.4px, #111 3.2px
            )
          `,
          boxShadow: 'inset 0 0 0 1px #333, 0 2px 8px rgba(0,0,0,0.6)',
        }}
      >
        {/* Center label */}
        <div
          className="absolute rounded-full overflow-hidden"
          style={{
            top: '37%',
            left: '37%',
            width: '26%',
            height: '26%',
            background: albumArt ? 'transparent' : labelColor,
          }}
        >
          {albumArt ? (
            <img
              src={albumArt}
              alt="album art"
              className="w-full h-full object-cover"
            />
          ) : (
            /* Default label design */
            <div
              className="w-full h-full flex items-center justify-center"
              style={{ background: labelColor }}
            >
              <div
                className="rounded-full"
                style={{ width: '20%', height: '20%', background: '#1a1a1a' }}
              />
            </div>
          )}
        </div>

        {/* Center spindle hole */}
        <div
          className="absolute rounded-full"
          style={{
            top: '49%',
            left: '49%',
            width: '2%',
            height: '2%',
            background: '#0a0a0a',
            transform: 'translate(-50%, -50%)',
          }}
        />
      </div>

      {/* Tonearm — static overlay, positioned top-right */}
      <Tonearm />
    </div>
  )
}

function Tonearm() {
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      viewBox="0 0 200 200"
      style={{ zIndex: 10 }}
    >
      {/* Pivot point */}
      <circle cx="168" cy="22" r="5" fill="#555" stroke="#888" strokeWidth="1" />
      <circle cx="168" cy="22" r="2" fill="#999" />

      {/* Tonearm body */}
      <line
        x1="168" y1="22"
        x2="118" y2="95"
        stroke="#888"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Headshell */}
      <line
        x1="118" y1="95"
        x2="106" y2="108"
        stroke="#777"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Stylus */}
      <circle cx="104" cy="110" r="2" fill="#aaa" />
    </svg>
  )
}
