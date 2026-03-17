import { useState, useEffect, useRef } from 'react'

export default function BpmMatcher() {
  const [targetBpm] = useState(() => Math.floor(Math.random() * 20) + 118) // 118–138
  const [currentBpm, setCurrentBpm] = useState(128)
  const [locked, setLocked] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const animRef = useRef(null)
  const [beatA, setBeatA] = useState(false)
  const [beatB, setBeatB] = useState(false)

  // Animate beats based on BPM
  useEffect(() => {
    let tA, tB
    const intervalA = (60 / 128) * 1000

    function flashA() {
      setBeatA(true)
      setTimeout(() => setBeatA(false), 80)
    }
    function flashB() {
      setBeatB(true)
      setTimeout(() => setBeatB(false), 80)
    }

    tA = setInterval(flashA, intervalA)
    return () => clearInterval(tA)
  }, [])

  useEffect(() => {
    const intervalB = (60 / currentBpm) * 1000
    const t = setInterval(() => {
      setBeatB(true)
      setTimeout(() => setBeatB(false), 80)
    }, intervalB)
    return () => clearInterval(t)
  }, [currentBpm])

  function handleSlider(e) {
    if (locked) return
    setCurrentBpm(Number(e.target.value))
    setAttempts(a => a + 1)
  }

  function checkMatch() {
    if (Math.abs(currentBpm - targetBpm) <= 1) {
      setLocked(true)
    }
  }

  useEffect(() => {
    checkMatch()
  }, [currentBpm])

  const diff = currentBpm - targetBpm
  const close = Math.abs(diff) <= 3
  const perfect = Math.abs(diff) <= 1

  return (
    <div className="rounded-xl border border-dj-border bg-dj-card p-5 my-4">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-lg">🎯</span>
        <span className="text-sm font-semibold text-dj-muted uppercase tracking-wider">BPM Matching Exercise</span>
      </div>

      <p className="text-sm text-dj-muted mb-4">
        Drag the slider to match Deck B's BPM to Deck A's BPM. Watch the beat indicators to feel when they sync.
      </p>

      <div className="grid grid-cols-2 gap-4 mb-5">
        <div className="rounded-lg bg-dj-surface border border-dj-border p-3 text-center">
          <div className="text-xs text-dj-muted mb-1">Deck A (Playing)</div>
          <div className="text-2xl font-bold text-dj-text">128</div>
          <div className="text-xs text-dj-muted">BPM</div>
          <div className={`mt-2 mx-auto w-3 h-3 rounded-full transition-all ${beatA ? 'bg-dj-neon scale-125' : 'bg-dj-border'}`} />
        </div>
        <div className="rounded-lg bg-dj-surface border border-dj-border p-3 text-center">
          <div className="text-xs text-dj-muted mb-1">Deck B (Incoming)</div>
          <div className={`text-2xl font-bold transition-colors ${perfect ? 'text-dj-green' : close ? 'text-dj-yellow' : 'text-dj-red'}`}>
            {currentBpm}
          </div>
          <div className="text-xs text-dj-muted">BPM</div>
          <div className={`mt-2 mx-auto w-3 h-3 rounded-full transition-all ${beatB ? (perfect ? 'bg-dj-green scale-125' : 'bg-dj-yellow scale-110') : 'bg-dj-border'}`} />
        </div>
      </div>

      <div className="mb-3">
        <div className="flex justify-between text-xs text-dj-muted mb-1">
          <span>Slower</span>
          <span className={`font-semibold ${perfect ? 'text-dj-green' : close ? 'text-dj-yellow' : 'text-dj-red'}`}>
            {perfect ? '✓ Matched!' : diff > 0 ? `+${diff} BPM too fast` : `${diff} BPM too slow`}
          </span>
          <span>Faster</span>
        </div>
        <input
          type="range"
          min={100}
          max={155}
          value={currentBpm}
          onChange={handleSlider}
          disabled={locked}
          className="w-full accent-violet-500"
        />
      </div>

      {locked && (
        <div className="rounded-lg bg-emerald-950 border border-emerald-800 p-3 text-center">
          <div className="text-emerald-300 font-bold">🎧 Beatmatched! Nice work!</div>
          <div className="text-emerald-400 text-sm mt-1">Both decks are now running at 128 BPM in sync.</div>
        </div>
      )}
    </div>
  )
}
