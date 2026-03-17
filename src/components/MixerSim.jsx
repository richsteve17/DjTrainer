import { useState } from 'react'

function Knob({ label, value, onChange, color = '#7c3aed', disabled = false }) {
  // value: 0–100, center = 50
  const rotation = (value / 100) * 270 - 135 // -135 to +135 degrees

  function handleChange(e) {
    onChange(Number(e.target.value))
  }

  const isCenter = Math.abs(value - 50) < 5
  const isCut = value < 10

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-10 h-10 flex items-center justify-center">
        <div
          className="w-10 h-10 rounded-full border-2 flex items-center justify-center"
          style={{
            borderColor: isCut ? '#ef4444' : isCenter ? '#2a2a3d' : color,
            background: '#12121a',
          }}
        >
          <div
            className="w-1 h-3.5 rounded-full"
            style={{
              background: isCut ? '#ef4444' : color,
              transform: `rotate(${rotation}deg)`,
              transformOrigin: 'bottom center',
              marginBottom: '-2px',
            }}
          />
        </div>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={handleChange}
        disabled={disabled}
        className="w-12 accent-violet-500"
        style={{ writingMode: 'horizontal-tb' }}
      />
      <span className="text-xs text-dj-muted">{label}</span>
      <span className="text-xs font-mono" style={{ color: isCut ? '#ef4444' : color }}>
        {isCut ? 'CUT' : value === 50 ? '0' : value > 50 ? `+${Math.round((value - 50) / 5)}` : `${Math.round((value - 50) / 5)}`}
      </span>
    </div>
  )
}

function Fader({ value, onChange, label, disabled }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-xs text-dj-muted mb-1">{label}</span>
      <div className="relative h-24 flex items-center justify-center">
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          disabled={disabled}
          className="accent-violet-500"
          style={{
            writingMode: 'vertical-lr',
            direction: 'rtl',
            height: 80,
            width: 20,
          }}
        />
      </div>
      <span className="text-xs font-mono text-dj-muted">{value}%</span>
    </div>
  )
}

export default function MixerSim() {
  const [deckA, setDeckA] = useState({ low: 50, mid: 50, hi: 50, fader: 100 })
  const [deckB, setDeckB] = useState({ low: 0, mid: 50, hi: 50, fader: 0 })
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)

  const steps = [
    {
      instruction: 'Step 1: Deck B\'s LOW is already cut. Now bring up Deck B\'s fader to 50% to start mixing it in.',
      check: () => deckB.fader >= 45 && deckA.fader >= 80,
    },
    {
      instruction: 'Step 2: Now do the bass swap — bring Deck B\'s LOW up to ~50 (center) while cutting Deck A\'s LOW down near 0.',
      check: () => deckB.low >= 45 && deckA.low < 15 && deckB.fader >= 45,
    },
    {
      instruction: 'Step 3: Deck B has the bass now. Fade Deck A\'s channel fader all the way down to 0 to complete the transition.',
      check: () => deckA.fader < 10 && deckB.fader >= 80 && deckB.low >= 45,
    },
  ]

  const currentStep = steps[step]
  const checkPassed = currentStep?.check()

  function advance() {
    if (step < steps.length - 1) {
      setStep(s => s + 1)
    } else {
      setDone(true)
    }
  }

  const getBassIndicator = (lowVal) => {
    if (lowVal < 10) return { label: 'BASS CUT', color: '#ef4444' }
    if (lowVal < 40) return { label: 'BASS LOW', color: '#f59e0b' }
    return { label: 'BASS ON', color: '#10b981' }
  }

  const aInd = getBassIndicator(deckA.low)
  const bInd = getBassIndicator(deckB.low)

  return (
    <div className="rounded-xl border border-dj-border bg-dj-card p-5 my-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">🎛️</span>
        <span className="text-sm font-semibold text-dj-muted uppercase tracking-wider">Bass Swap Simulator</span>
      </div>

      {!done ? (
        <>
          <div className={`rounded-lg p-3 mb-4 border text-sm ${checkPassed ? 'border-dj-green bg-emerald-950 text-emerald-300' : 'border-dj-accent bg-violet-950 text-violet-200'}`}>
            {checkPassed
              ? <span>✅ Good! <button onClick={advance} className="underline ml-2 font-semibold">Next step →</button></span>
              : currentStep?.instruction}
          </div>

          <div className="grid grid-cols-2 gap-6">
            {/* Deck A */}
            <div className="rounded-lg bg-dj-surface border border-dj-border p-4">
              <div className="text-center font-bold text-dj-muted text-xs mb-3 uppercase">Deck A (Outgoing)</div>
              <div className="flex justify-center gap-4 mb-3">
                <Knob label="LOW" value={deckA.low} onChange={v => setDeckA(p => ({ ...p, low: v }))} />
                <Knob label="MID" value={deckA.mid} onChange={v => setDeckA(p => ({ ...p, mid: v }))} />
                <Knob label="HI" value={deckA.hi} onChange={v => setDeckA(p => ({ ...p, hi: v }))} />
              </div>
              <div className="flex justify-center">
                <Fader value={deckA.fader} onChange={v => setDeckA(p => ({ ...p, fader: v }))} label="VOL" />
              </div>
              <div className="mt-2 text-center">
                <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ background: aInd.color + '33', color: aInd.color }}>
                  {aInd.label}
                </span>
              </div>
            </div>

            {/* Deck B */}
            <div className="rounded-lg bg-dj-surface border border-dj-border p-4">
              <div className="text-center font-bold text-dj-muted text-xs mb-3 uppercase">Deck B (Incoming)</div>
              <div className="flex justify-center gap-4 mb-3">
                <Knob label="LOW" value={deckB.low} onChange={v => setDeckB(p => ({ ...p, low: v }))} />
                <Knob label="MID" value={deckB.mid} onChange={v => setDeckB(p => ({ ...p, mid: v }))} />
                <Knob label="HI" value={deckB.hi} onChange={v => setDeckB(p => ({ ...p, hi: v }))} />
              </div>
              <div className="flex justify-center">
                <Fader value={deckB.fader} onChange={v => setDeckB(p => ({ ...p, fader: v }))} label="VOL" />
              </div>
              <div className="mt-2 text-center">
                <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ background: bInd.color + '33', color: bInd.color }}>
                  {bInd.label}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-center gap-1">
            {steps.map((_, i) => (
              <div key={i} className={`h-1.5 rounded-full transition-all ${i < step ? 'w-4 bg-dj-green' : i === step ? 'w-6 bg-dj-accent' : 'w-4 bg-dj-border'}`} />
            ))}
          </div>
        </>
      ) : (
        <div className="rounded-lg bg-emerald-950 border border-emerald-800 p-4 text-center">
          <div className="text-2xl mb-2">🎉</div>
          <div className="text-emerald-300 font-bold text-lg">Bass Swap Complete!</div>
          <div className="text-emerald-400 text-sm mt-2">
            You successfully transitioned from Deck A to Deck B using a proper bass swap. That's the #1 technique in DJ mixing.
          </div>
        </div>
      )}
    </div>
  )
}
