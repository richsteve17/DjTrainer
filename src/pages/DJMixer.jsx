import { useState, useRef, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useAudioEngine } from '../hooks/useAudioEngine'
import Turntable from '../components/dj/Turntable'
import WaveformCanvas from '../components/dj/WaveformCanvas'
import { MODULES } from '../data/curriculum'
import { detectBPM } from '../utils/bpmDetect'

const DECK_COLORS = { A: '#e05555', B: '#55c878' }
const LABEL_COLORS = { A: '#4a1010', B: '#0f3320' }

const INITIAL_DECK = {
  buffer: null,
  name: null,
  duration: 0,
  currentTime: 0,
  isPlaying: false,
  tempo: 1.0,
  volume: 0.85,
  eqLow: 0,
  eqMid: 0,
  eqHigh: 0,
  albumArt: null,
  bpm: null,
  synced: false,
  detecting: false,
}

// Format seconds as M:SS
function fmtTime(secs) {
  if (!secs || isNaN(secs)) return '0:00'
  const m = Math.floor(secs / 60)
  const s = Math.floor(secs % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

// Format remaining time as -M:SS
function fmtRemaining(current, duration) {
  if (!duration) return '-0:00'
  const remaining = Math.max(0, duration - current)
  return `-${fmtTime(remaining)}`
}

export default function DJMixer() {
  const engine = useAudioEngine()
  const [deckA, setDeckA] = useState({ ...INITIAL_DECK })
  const [deckB, setDeckB] = useState({ ...INITIAL_DECK })
  const [crossfader, setCrossfaderVal] = useState(0.5)
  const [viewMode, setViewMode] = useState('turntable') // 'turntable' | 'waveform'
  const [activePanel, setActivePanel] = useState(null) // null | 'coach' | 'fx' | 'sampler'
  const [fxDeck, setFxDeck] = useState('A')

  // Keep refs to latest deck state for RAF callback
  const deckARef = useRef(deckA)
  const deckBRef = useRef(deckB)
  deckARef.current = deckA
  deckBRef.current = deckB

  // Update playback position via RAF
  const rafRef = useRef(null)
  useEffect(() => {
    const update = () => {
      const tA = engine.getCurrentTime('A')
      const tB = engine.getCurrentTime('B')
      if (deckARef.current.isPlaying) {
        setDeckA(d => ({ ...d, currentTime: tA }))
      }
      if (deckBRef.current.isPlaying) {
        setDeckB(d => ({ ...d, currentTime: tB }))
      }
      rafRef.current = requestAnimationFrame(update)
    }
    rafRef.current = requestAnimationFrame(update)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  const loadTrack = useCallback(async (deckId, file) => {
    const setDeck = deckId === 'A' ? setDeckA : setDeckB
    try {
      const buffer = await engine.loadTrack(deckId, file)
      const name = file.name.replace(/\.[^.]+$/, '')
      setDeck(d => ({
        ...d,
        buffer,
        name,
        duration: buffer.duration,
        currentTime: 0,
        isPlaying: false,
        bpm: null,
        synced: false,
        detecting: true,
      }))
      // BPM detection is CPU-intensive — yield to the browser first
      setTimeout(() => {
        try {
          const bpm = detectBPM(buffer)
          setDeck(d => ({ ...d, bpm, detecting: false }))
        } catch (err) {
          console.error('BPM detection failed:', err)
          setDeck(d => ({ ...d, detecting: false }))
        }
      }, 50)
    } catch (err) {
      console.error('Failed to load track:', err)
    }
  }, [engine])

  const handleSync = useCallback((deckId) => {
    const thisDeck = deckId === 'A' ? deckARef.current : deckBRef.current
    const masterDeck = deckId === 'A' ? deckBRef.current : deckARef.current
    const setDeck = deckId === 'A' ? setDeckA : setDeckB

    if (!thisDeck.bpm || !masterDeck.bpm) return

    // Master's current effective BPM (its detected BPM × its tempo rate)
    const masterEffectiveBPM = masterDeck.bpm * masterDeck.tempo

    // The rate we need to apply to this deck so its effective BPM matches the master
    const neededRate = masterEffectiveBPM / thisDeck.bpm

    // Clamp to the range our tempo slider supports
    const clampedRate = Math.max(0.5, Math.min(1.5, neededRate))

    engine.setTempo(deckId, clampedRate)
    setDeck(d => ({ ...d, tempo: clampedRate, synced: true }))
  }, [engine])

  const togglePlay = useCallback((deckId) => {
    const deck = deckId === 'A' ? deckARef.current : deckBRef.current
    const setDeck = deckId === 'A' ? setDeckA : setDeckB
    if (!deck.buffer) return
    if (deck.isPlaying) {
      engine.pause(deckId)
      setDeck(d => ({ ...d, isPlaying: false }))
    } else {
      engine.play(deckId)
      setDeck(d => ({ ...d, isPlaying: true }))
    }
  }, [engine])

  const handleCrossfader = useCallback((val) => {
    setCrossfaderVal(val)
    engine.setCrossfader(val)
  }, [engine])

  const handleTempo = useCallback((deckId, rate) => {
    const setDeck = deckId === 'A' ? setDeckA : setDeckB
    engine.setTempo(deckId, rate)
    setDeck(d => ({ ...d, tempo: rate, synced: false }))
  }, [engine])

  const handleEQ = useCallback((deckId, band, db) => {
    const setDeck = deckId === 'A' ? setDeckA : setDeckB
    engine.setEQ(deckId, band, db)
    setDeck(d => ({ ...d, [`eq${band.charAt(0).toUpperCase() + band.slice(1)}`]: db }))
  }, [engine])

  const handleSeek = useCallback((deckId, time) => {
    engine.seek(deckId, time)
    const setDeck = deckId === 'A' ? setDeckA : setDeckB
    setDeck(d => ({ ...d, currentTime: time }))
  }, [engine])

  const openFX = (deckId) => {
    setFxDeck(deckId)
    setActivePanel('fx')
  }

  const tempoPercent = (rate) => {
    const pct = (rate - 1) * 100
    return `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`
  }

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden" style={{ background: '#1c1c1e', color: '#fff' }}>

      {/* ── TOP HEADER BAR ── */}
      <div className="flex items-stretch shrink-0" style={{ background: '#2c2c2e', height: 64 }}>
        <TrackHeader deck={deckA} deckId="A" />
        <div className="flex flex-col items-center justify-center px-2 shrink-0">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: '#2c2c2e', border: '2px solid #555' }}
          >
            <span style={{ fontSize: 16 }}>⚡</span>
          </div>
        </div>
        <TrackHeader deck={deckB} deckId="B" mirrored />
      </div>

      {/* ── WAVEFORM STRIP ── */}
      <div className="flex shrink-0" style={{ height: 28, background: '#111', borderBottom: '1px solid #333' }}>
        <div className="flex-1 border-r border-gray-700">
          <WaveformCanvas
            buffer={deckA.buffer} currentTime={deckA.currentTime} duration={deckA.duration}
            color={DECK_COLORS.A} height={28} onClick={(t) => handleSeek('A', t)}
          />
        </div>
        <div className="flex-1">
          <WaveformCanvas
            buffer={deckB.buffer} currentTime={deckB.currentTime} duration={deckB.duration}
            color={DECK_COLORS.B} height={28} onClick={(t) => handleSeek('B', t)}
          />
        </div>
      </div>

      {/* ══════════════════════════════════════════════
          DESKTOP MAIN AREA  (md and up — side by side)
          ══════════════════════════════════════════════ */}
      <div className="hidden md:flex flex-1 min-h-0">
        <DeckSideControls deckId="A" deck={deckA}
          onTempo={(r) => handleTempo('A', r)} onEQ={(b, d) => handleEQ('A', b, d)} onSync={() => handleSync('A')} />

        <div className="flex flex-1 min-w-0">
          {viewMode === 'turntable' ? (
            <>
              <div className="flex-1 flex items-center justify-center p-2 min-w-0">
                <TurntableArea deckId="A" deck={deckA} onLoad={(f) => loadTrack('A', f)} labelColor={LABEL_COLORS.A} />
              </div>
              <CenterControls viewMode={viewMode} onViewChange={setViewMode} />
              <div className="flex-1 flex items-center justify-center p-2 min-w-0">
                <TurntableArea deckId="B" deck={deckB} onLoad={(f) => loadTrack('B', f)} labelColor={LABEL_COLORS.B} />
              </div>
            </>
          ) : (
            <>
              <div className="flex-1 flex flex-col min-w-0 border-r border-gray-800">
                <ZoomedWaveform deck={deckA} color={DECK_COLORS.A} deckId="A"
                  onSeek={(t) => handleSeek('A', t)} onLoad={(f) => loadTrack('A', f)} />
              </div>
              <CenterControls viewMode={viewMode} onViewChange={setViewMode} />
              <div className="flex-1 flex flex-col min-w-0">
                <ZoomedWaveform deck={deckB} color={DECK_COLORS.B} deckId="B"
                  onSeek={(t) => handleSeek('B', t)} onLoad={(f) => loadTrack('B', f)} />
              </div>
            </>
          )}
        </div>

        <DeckSideControls deckId="B" deck={deckB}
          onTempo={(r) => handleTempo('B', r)} onEQ={(b, d) => handleEQ('B', b, d)} onSync={() => handleSync('B')} />
      </div>

      {/* DESKTOP BOTTOM BAR */}
      <div className="hidden md:flex items-center shrink-0 px-3 gap-2"
        style={{ height: 72, background: '#2c2c2e', borderTop: '1px solid #3a3a3c' }}>
        <PlayButton isPlaying={deckA.isPlaying} onClick={() => togglePlay('A')} disabled={!deckA.buffer} />
        <TransportButtons deckId="A" deck={deckA} onFX={() => openFX('A')} />
        <div className="flex-1 flex items-center gap-2 px-2">
          <Crossfader value={crossfader} onChange={handleCrossfader} />
        </div>
        <button className="w-8 h-8 rounded-full flex items-center justify-center"
          style={{ background: '#3a3a3c' }}
          onClick={() => setActivePanel(p => p === 'coach' ? null : 'coach')}>
          <span style={{ fontSize: 14 }}>🎓</span>
        </button>
        <TransportButtons deckId="B" deck={deckB} onFX={() => openFX('B')} mirrored />
        <PlayButton isPlaying={deckB.isPlaying} onClick={() => togglePlay('B')} disabled={!deckB.buffer} />
      </div>

      {/* ══════════════════════════════════════════════
          MOBILE MAIN AREA  (below md — stacked decks)
          ══════════════════════════════════════════════ */}
      <div className="flex md:hidden flex-1 flex-col min-h-0">

        {/* View toggle row */}
        <div className="flex items-center justify-center gap-2 shrink-0 py-1"
          style={{ background: '#1c1c1e', borderBottom: '1px solid #2c2c2e' }}>
          <button onClick={() => setViewMode('turntable')}
            className="px-3 py-1 rounded text-xs font-medium"
            style={{ background: viewMode === 'turntable' ? '#0a84ff' : '#3a3a3c', color: '#fff' }}>
            ◉ Vinyl
          </button>
          <button onClick={() => setViewMode('waveform')}
            className="px-3 py-1 rounded text-xs font-medium"
            style={{ background: viewMode === 'waveform' ? '#0a84ff' : '#3a3a3c', color: '#fff' }}>
            ≋ Wave
          </button>
          <button onClick={() => setActivePanel(p => p === 'fx' ? null : 'fx')}
            className="px-3 py-1 rounded text-xs font-medium"
            style={{ background: activePanel === 'fx' ? '#0a84ff' : '#3a3a3c', color: '#fff' }}>
            FX
          </button>
        </div>

        {/* Deck A (top half) */}
        <div className="flex-1 flex flex-col min-h-0 border-b" style={{ borderColor: '#333' }}>
          <MobileDeckControls deckId="A" deck={deckA}
            onSync={() => handleSync('A')} onTempo={(r) => handleTempo('A', r)}
            onLoad={(f) => loadTrack('A', f)} />
          <div className="flex-1 min-h-0">
            {viewMode === 'turntable'
              ? <TurntableArea deckId="A" deck={deckA} onLoad={(f) => loadTrack('A', f)} labelColor={LABEL_COLORS.A} />
              : <ZoomedWaveform deck={deckA} color={DECK_COLORS.A} deckId="A"
                  onSeek={(t) => handleSeek('A', t)} onLoad={(f) => loadTrack('A', f)} />}
          </div>
        </div>

        {/* Deck B (bottom half) */}
        <div className="flex-1 flex flex-col min-h-0">
          <MobileDeckControls deckId="B" deck={deckB}
            onSync={() => handleSync('B')} onTempo={(r) => handleTempo('B', r)}
            onLoad={(f) => loadTrack('B', f)} />
          <div className="flex-1 min-h-0">
            {viewMode === 'turntable'
              ? <TurntableArea deckId="B" deck={deckB} onLoad={(f) => loadTrack('B', f)} labelColor={LABEL_COLORS.B} />
              : <ZoomedWaveform deck={deckB} color={DECK_COLORS.B} deckId="B"
                  onSeek={(t) => handleSeek('B', t)} onLoad={(f) => loadTrack('B', f)} />}
          </div>
        </div>
      </div>

      {/* MOBILE BOTTOM BAR */}
      <div className="flex md:hidden items-center shrink-0 gap-3 px-3"
        style={{ height: 64, background: '#2c2c2e', borderTop: '1px solid #3a3a3c' }}>
        <PlayButton isPlaying={deckA.isPlaying} onClick={() => togglePlay('A')} disabled={!deckA.buffer} />
        <div className="flex-1 flex items-center">
          <Crossfader value={crossfader} onChange={handleCrossfader} />
        </div>
        <button className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
          style={{ background: '#3a3a3c' }}
          onClick={() => setActivePanel(p => p === 'coach' ? null : 'coach')}>
          <span style={{ fontSize: 14 }}>🎓</span>
        </button>
        <PlayButton isPlaying={deckB.isPlaying} onClick={() => togglePlay('B')} disabled={!deckB.buffer} />
      </div>

      {/* ── OVERLAY PANELS ── */}
      {activePanel && (
        <BottomSheet onClose={() => setActivePanel(null)}>
          {activePanel === 'coach' && <CoachContent />}
          {activePanel === 'fx' && <FXContent deckId={fxDeck} deck={fxDeck === 'A' ? deckA : deckB} onEQ={handleEQ} />}
        </BottomSheet>
      )}
    </div>
  )
}

/* ─── Sub-components ─── */

function TrackHeader({ deck, deckId, mirrored = false }) {
  return (
    <div
      className={`flex flex-1 items-center gap-2 px-3 min-w-0 ${mirrored ? 'flex-row-reverse' : ''}`}
    >
      {/* Album art placeholder */}
      <div
        className="shrink-0 rounded overflow-hidden flex items-center justify-center"
        style={{
          width: 44,
          height: 44,
          background: deck.albumArt ? 'transparent' : '#3a3a3c',
        }}
      >
        {deck.albumArt ? (
          <img src={deck.albumArt} alt="" className="w-full h-full object-cover" />
        ) : (
          <span style={{ fontSize: 20 }}>🎵</span>
        )}
      </div>

      {/* Track info */}
      <div className={`flex flex-col min-w-0 ${mirrored ? 'items-end' : ''}`}>
        <div className="text-xs text-gray-400 truncate" style={{ maxWidth: '14ch' }}>
          {deck.name ? deck.name : 'No track loaded'}
        </div>
        <div className="text-xs font-bold truncate" style={{ color: DECK_COLORS[deckId], maxWidth: '14ch' }}>
          {deckId === 'A' ? 'DECK A' : 'DECK B'}
        </div>
        <div className="text-xs tabular-nums" style={{ color: '#8e8e93' }}>
          {fmtRemaining(deck.currentTime, deck.duration)}
        </div>
      </div>
    </div>
  )
}

// ─── Mobile per-deck controls strip ───────────────────────────────────────
function MobileDeckControls({ deckId, deck, onSync, onTempo, onLoad }) {
  const inputRef = useRef(null)
  const color = DECK_COLORS[deckId]
  const effectiveBPM = deck.bpm ? (deck.bpm * deck.tempo).toFixed(1) : null
  const pct = (rate) => {
    const p = (rate - 1) * 100
    return `${p >= 0 ? '+' : ''}${p.toFixed(1)}%`
  }

  return (
    <div
      className="flex items-center gap-2 px-3 shrink-0"
      style={{ height: 44, background: '#242426', borderBottom: '1px solid #1c1c1e' }}
    >
      {/* SYNC button */}
      <button
        onClick={onSync}
        disabled={!deck.bpm}
        className="shrink-0 px-2 py-1 rounded text-xs font-bold"
        style={{
          background: deck.synced ? '#0a84ff' : '#3a3a3c',
          color: '#fff',
          border: deck.synced ? '1px solid #0a84ff' : '1px solid #555',
          boxShadow: deck.synced ? '0 0 6px rgba(10,132,255,0.5)' : 'none',
          opacity: !deck.bpm ? 0.4 : 1,
          minWidth: 48,
        }}
      >
        SYNC
      </button>

      {/* BPM + tempo % */}
      <div className="shrink-0 text-center" style={{ minWidth: 52 }}>
        <div
          className="text-sm font-bold tabular-nums leading-tight"
          style={{ color: deck.synced ? '#0a84ff' : '#fff' }}
        >
          {deck.detecting ? '···' : effectiveBPM ?? '—'}
        </div>
        <div className="text-xs leading-tight" style={{ color: '#8e8e93' }}>
          {pct(deck.tempo)}
        </div>
      </div>

      {/* Horizontal tempo slider */}
      <input
        type="range"
        min="0.5" max="1.5" step="0.005"
        value={deck.tempo}
        onChange={e => onTempo(parseFloat(e.target.value))}
        className="flex-1"
        style={{ accentColor: color, height: 20 }}
      />

      {/* Deck label + load */}
      <button
        onClick={() => inputRef.current?.click()}
        className="shrink-0 text-xs px-2 py-1 rounded font-bold"
        style={{ background: '#3a3a3c', color, border: `1px solid ${color}55` }}
      >
        {deck.name ? '↑' : `+ ${deckId}`}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.m4a,.aac,.flac"
        className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) onLoad(f); e.target.value = '' }}
      />
    </div>
  )
}

// ─── Desktop per-deck side controls ────────────────────────────────────────
function DeckSideControls({ deckId, deck, onTempo, onEQ, onSync }) {
  const tempoPercent = (rate) => {
    const pct = (rate - 1) * 100
    return `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`
  }

  // When user moves the tempo slider manually, clear sync lock
  const handleTempoChange = (rate) => {
    onTempo(rate)
  }

  return (
    <div
      className="flex flex-col items-center shrink-0 py-2 gap-1"
      style={{ width: 72, background: '#242426' }}
    >
      {/* SYNC button */}
      <button
        onClick={onSync}
        disabled={!deck.bpm}
        className="px-3 py-1 rounded text-xs font-bold tracking-wider transition-all"
        style={{
          background: deck.synced ? '#0a84ff' : '#3a3a3c',
          color: '#fff',
          border: deck.synced ? '1px solid #0a84ff' : '1px solid #555',
          boxShadow: deck.synced ? '0 0 8px rgba(10,132,255,0.6)' : 'none',
          opacity: !deck.bpm ? 0.4 : 1,
          cursor: !deck.bpm ? 'not-allowed' : 'pointer',
        }}
        title={!deck.bpm ? 'Load a track first' : deck.synced ? 'Synced to master' : 'Sync BPM to other deck'}
      >
        SYNC
      </button>

      {/* BPM display */}
      <div className="text-center mt-1">
        <div
          className="text-lg font-bold tabular-nums leading-tight"
          style={{ color: deck.synced ? '#0a84ff' : '#fff' }}
        >
          {deck.detecting
            ? '···'
            : deck.bpm
            ? (deck.bpm * deck.tempo).toFixed(1)
            : '—'}
        </div>
        <div className="text-xs" style={{ color: '#8e8e93' }}>
          {tempoPercent(deck.tempo)}
        </div>
      </div>

      {/* Tempo slider — vertical */}
      <div className="flex flex-col items-center flex-1 gap-1 w-full px-2 py-1">
        <span className="text-xs" style={{ color: '#8e8e93' }}>+</span>
        <div className="flex-1 flex items-center justify-center w-full">
          <input
            type="range"
            min="0.5"
            max="1.5"
            step="0.001"
            value={deck.tempo}
            onChange={e => handleTempoChange(parseFloat(e.target.value))}
            className="vertical-slider"
            style={{
              writingMode: 'vertical-lr',
              direction: 'rtl',
              width: 32,
              height: '100%',
              WebkitAppearance: 'slider-vertical',
              cursor: 'pointer',
              accentColor: '#0a84ff',
            }}
          />
        </div>
        <span className="text-xs" style={{ color: '#8e8e93' }}>−</span>
      </div>

      {/* EQ button */}
      <button
        className="w-8 h-8 rounded-full flex items-center justify-center text-xs"
        style={{ background: '#3a3a3c', color: '#8e8e93' }}
        title="EQ"
      >
        ⏶
      </button>
    </div>
  )
}

function TurntableArea({ deckId, deck, onLoad, labelColor }) {
  const inputRef = useRef(null)

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (file) onLoad(file)
    e.target.value = ''
  }

  return (
    <div className="flex flex-col items-center w-full h-full max-h-full">
      {/* Upload button (shown when no track) */}
      {!deck.buffer && (
        <button
          className="mb-2 px-4 py-1.5 rounded text-sm font-medium"
          style={{ background: '#3a3a3c', color: '#fff', border: '1px solid #555' }}
          onClick={() => inputRef.current?.click()}
        >
          + Load Track
        </button>
      )}
      {deck.buffer && (
        <button
          className="mb-1 px-3 py-0.5 rounded text-xs"
          style={{ background: '#3a3a3c', color: '#8e8e93' }}
          onClick={() => inputRef.current?.click()}
        >
          ↑ {deck.name ?? 'Track'}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.m4a,.aac,.flac"
        className="hidden"
        onChange={handleFile}
      />

      {/* Turntable */}
      <div className="flex-1 w-full min-h-0 aspect-square" style={{ maxHeight: '100%' }}>
        <Turntable
          isPlaying={deck.isPlaying}
          albumArt={deck.albumArt}
          labelColor={labelColor}
        />
      </div>
    </div>
  )
}

function ZoomedWaveform({ deck, color, deckId, onSeek, onLoad }) {
  const inputRef = useRef(null)

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (file) onLoad(file)
    e.target.value = ''
  }

  return (
    <div className="flex flex-col h-full relative" style={{ background: '#111' }}>
      {/* Deck label */}
      <div className="flex items-center justify-between px-3 py-1" style={{ background: '#1c1c1e' }}>
        <span className="text-xs font-bold" style={{ color }}>DECK {deckId}</span>
        <button
          className="text-xs px-2 py-0.5 rounded"
          style={{ background: '#3a3a3c', color: '#8e8e93' }}
          onClick={() => inputRef.current?.click()}
        >
          {deck.buffer ? '↑ Swap' : '+ Load'}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="audio/*,.mp3,.wav,.m4a,.aac,.flac"
          className="hidden"
          onChange={handleFile}
        />
      </div>

      {/* Waveform fills remaining space */}
      <div className="flex-1 relative">
        {deck.buffer ? (
          <>
            <WaveformCanvas
              buffer={deck.buffer}
              currentTime={deck.currentTime}
              duration={deck.duration}
              color={color}
              height={999}
              onClick={onSeek}
            />
            {/* Fixed center playhead line */}
            <div
              className="absolute inset-x-0 pointer-events-none"
              style={{ top: '50%', height: 1, background: '#ef4444', opacity: 0.8 }}
            />
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-600 text-sm">
            No track loaded
          </div>
        )}
      </div>

      {/* Time display */}
      <div className="px-3 py-1 text-xs tabular-nums" style={{ color: '#8e8e93', background: '#1c1c1e' }}>
        {fmtTime(deck.currentTime)} / {fmtTime(deck.duration)}
      </div>
    </div>
  )
}

function CenterControls({ viewMode, onViewChange }) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 shrink-0 px-1"
      style={{ width: 44, background: '#1c1c1e' }}
    >
      {/* View toggle buttons */}
      <button
        onClick={() => onViewChange('turntable')}
        className="w-8 h-8 rounded flex items-center justify-center text-xs"
        style={{
          background: viewMode === 'turntable' ? '#0a84ff' : '#3a3a3c',
          color: viewMode === 'turntable' ? '#fff' : '#8e8e93',
        }}
        title="Turntable view"
      >
        ◉
      </button>
      <button
        onClick={() => onViewChange('waveform')}
        className="w-8 h-8 rounded flex items-center justify-center text-xs"
        style={{
          background: viewMode === 'waveform' ? '#0a84ff' : '#3a3a3c',
          color: viewMode === 'waveform' ? '#fff' : '#8e8e93',
        }}
        title="Waveform view"
      >
        ≋
      </button>
    </div>
  )
}

function PlayButton({ isPlaying, onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="shrink-0 rounded-full flex items-center justify-center transition-all"
      style={{
        width: 52,
        height: 52,
        background: disabled ? '#2a2a2c' : '#3a3a3c',
        border: '2px solid #555',
        color: disabled ? '#555' : '#fff',
        opacity: disabled ? 0.5 : 1,
        boxShadow: isPlaying ? '0 0 0 2px #0a84ff' : 'none',
      }}
    >
      {isPlaying ? (
        /* Pause icon */
        <span style={{ fontSize: 18, letterSpacing: '-2px' }}>⏸</span>
      ) : (
        /* Play icon */
        <span style={{ fontSize: 18, paddingLeft: 2 }}>▶</span>
      )}
    </button>
  )
}

function TransportButtons({ deckId, deck, onFX, mirrored = false }) {
  const buttons = [
    <button
      key="set"
      className="px-3 py-2 rounded text-xs font-bold"
      style={{ background: '#3a3a3c', color: '#fff', border: '1px solid #555' }}
    >
      SET
    </button>,
    <button
      key="loop"
      className="w-9 h-9 rounded-full flex items-center justify-center text-xs"
      style={{ background: '#3a3a3c', color: '#fff', border: '1px solid #555' }}
    >
      ↺4
    </button>,
    <button
      key="fx"
      onClick={onFX}
      className="px-3 py-2 rounded text-xs font-bold"
      style={{ background: '#3a3a3c', color: '#fff', border: '1px solid #555' }}
    >
      FX
    </button>,
  ]

  return (
    <div className={`flex items-center gap-1.5 ${mirrored ? 'flex-row-reverse' : ''}`}>
      {buttons}
    </div>
  )
}

function Crossfader({ value, onChange }) {
  return (
    <div className="flex-1 flex flex-col items-center gap-1">
      {/* Tick marks */}
      <div className="relative w-full flex items-center" style={{ height: 32 }}>
        {/* Track */}
        <div
          className="absolute inset-x-0"
          style={{
            height: 4,
            background: '#3a3a3c',
            borderRadius: 2,
            top: '50%',
            transform: 'translateY(-50%)',
          }}
        />
        {/* Tick marks */}
        {[0, 25, 50, 75, 100].map(p => (
          <div
            key={p}
            className="absolute"
            style={{
              left: `${p}%`,
              top: '50%',
              transform: 'translate(-50%, -50%)',
              width: 1,
              height: p === 50 ? 12 : 6,
              background: '#555',
            }}
          />
        ))}
        {/* Slider input */}
        <input
          type="range"
          min="0"
          max="1"
          step="0.001"
          value={value}
          onChange={e => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer"
          style={{ height: '100%' }}
        />
        {/* Custom thumb */}
        <div
          className="absolute rounded-sm pointer-events-none"
          style={{
            width: 14,
            height: 28,
            background: '#e8e8ea',
            border: '2px solid #aaa',
            top: '50%',
            left: `${value * 100}%`,
            transform: 'translate(-50%, -50%)',
            boxShadow: '0 2px 4px rgba(0,0,0,0.6)',
          }}
        />
      </div>
      <div className="text-xs" style={{ color: '#555' }}>
        {value < 0.1 ? 'A' : value > 0.9 ? 'B' : '·'}
      </div>
    </div>
  )
}

/* ─── Overlay Panels ─── */

function BottomSheet({ children, onClose }) {
  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40"
        style={{ background: 'rgba(0,0,0,0.5)' }}
        onClick={onClose}
      />
      {/* Sheet */}
      <div
        className="fixed inset-x-0 bottom-0 z-50 overflow-y-auto rounded-t-2xl"
        style={{
          background: '#2c2c2e',
          maxHeight: '70vh',
          borderTop: '1px solid #3a3a3c',
        }}
      >
        {/* Handle + close */}
        <div className="flex items-center justify-center pt-2 pb-1">
          <div className="w-10 h-1 rounded-full" style={{ background: '#555' }} />
        </div>
        <button
          className="absolute top-3 right-4 w-7 h-7 rounded-full flex items-center justify-center text-xs"
          style={{ background: '#3a3a3c', color: '#fff', border: '2px solid #0a84ff' }}
          onClick={onClose}
        >
          ✕
        </button>
        {children}
      </div>
    </>
  )
}

function CoachContent() {
  const [activeModule, setActiveModule] = useState(0)
  const [activeLesson, setActiveLesson] = useState(null)

  const mod = MODULES[activeModule]

  if (activeLesson !== null) {
    const lesson = mod.lessons[activeLesson]
    return (
      <div className="p-4">
        <button
          className="text-xs mb-3 flex items-center gap-1"
          style={{ color: '#0a84ff' }}
          onClick={() => setActiveLesson(null)}
        >
          ← Back
        </button>
        <h2 className="text-base font-bold mb-3">{lesson.title}</h2>
        {lesson.content?.sections?.map((sec, i) => (
          <div key={i} className="mb-4">
            <h3 className="text-sm font-semibold mb-1" style={{ color: '#0a84ff' }}>{sec.heading}</h3>
            <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: '#d1d1d6' }}>
              {sec.body}
            </p>
          </div>
        ))}
        {lesson.content?.tip && (
          <div className="mt-3 p-3 rounded-lg text-xs leading-relaxed" style={{ background: '#1c3a5e', color: '#93c5fd' }}>
            💡 {lesson.content.tip}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="p-4">
      <h2 className="text-base font-bold mb-3">🎓 Coach</h2>

      {/* Module tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
        {MODULES.map((m, i) => (
          <button
            key={m.id}
            onClick={() => { setActiveModule(i); setActiveLesson(null) }}
            className="shrink-0 px-3 py-1 rounded-full text-xs font-medium"
            style={{
              background: i === activeModule ? m.color : '#3a3a3c',
              color: '#fff',
            }}
          >
            {m.icon} {m.title}
          </button>
        ))}
      </div>

      {/* Lessons in active module */}
      <div className="space-y-2">
        {mod.lessons.map((lesson, i) => (
          <button
            key={lesson.id}
            className="w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between"
            style={{ background: '#3a3a3c' }}
            onClick={() => setActiveLesson(i)}
          >
            <div>
              <div className="text-sm font-medium">{lesson.title}</div>
              <div className="text-xs mt-0.5" style={{ color: '#8e8e93' }}>{lesson.duration}</div>
            </div>
            <span style={{ color: '#8e8e93' }}>›</span>
          </button>
        ))}
      </div>

      <div className="pt-3 pb-2 text-center">
        <Link to="/learn" className="text-xs" style={{ color: '#0a84ff' }}>
          Full course →
        </Link>
      </div>
    </div>
  )
}

function FXContent({ deckId, deck, onEQ }) {
  const [activeTab, setActiveTab] = useState('eq')

  const eqBands = [
    { key: 'low', label: 'LOW', val: deck.eqLow },
    { key: 'mid', label: 'MID', val: deck.eqMid },
    { key: 'high', label: 'HIGH', val: deck.eqHigh },
  ]

  return (
    <div className="p-4">
      <h2 className="text-base font-bold mb-3">
        FX — Deck {deckId}
      </h2>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        {['eq', 'effects'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="px-4 py-1.5 rounded-full text-xs font-medium"
            style={{
              background: activeTab === tab ? '#0a84ff' : '#3a3a3c',
              color: '#fff',
            }}
          >
            {tab === 'eq' ? 'EQ' : 'Effects'}
          </button>
        ))}
      </div>

      {activeTab === 'eq' && (
        <div className="space-y-4">
          {eqBands.map(({ key, label, val }) => (
            <div key={key} className="flex items-center gap-3">
              <span className="text-xs w-10 text-right font-medium" style={{ color: '#8e8e93' }}>{label}</span>
              <input
                type="range"
                min="-15"
                max="15"
                step="0.5"
                value={val}
                onChange={e => onEQ(deckId, key, parseFloat(e.target.value))}
                className="flex-1"
                style={{ accentColor: DECK_COLORS[deckId] }}
              />
              <span className="text-xs w-10 tabular-nums" style={{ color: '#8e8e93' }}>
                {val >= 0 ? '+' : ''}{val.toFixed(1)} dB
              </span>
            </div>
          ))}
          <p className="text-xs mt-2" style={{ color: '#555' }}>
            Tip: Cut LOW EQ on the incoming track, blend with crossfader, then restore.
          </p>
        </div>
      )}

      {activeTab === 'effects' && (
        <div className="grid grid-cols-2 gap-2">
          {['Echo', 'Reverb', 'Flanger', 'Phaser', 'Bit Crusher', 'Gate', 'Chop', 'Echo Out'].map(fx => (
            <button
              key={fx}
              className="p-3 rounded-lg text-left"
              style={{ background: '#3a3a3c' }}
            >
              <div className="text-xs font-semibold mb-0.5" style={{ color: '#8e8e93' }}>FX</div>
              <div className="text-sm font-bold">{fx}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
