import { useState } from 'react'
import SpotifyBrowser from './SpotifyBrowser'
import { isConfigured } from '../lib/spotify'

// Control info database - what each djay control does
const CONTROL_INFO = {
  sync: {
    name: 'SYNC Button',
    description: 'Automatically matches the BPM of this deck to the other deck. Press once to sync tempo. Great for beginners, but learn manual beatmatching too.',
    tip: 'SYNC only matches tempo — beats can still be offset by half a beat. Always confirm in your headphones.',
    category: 'tempo',
  },
  bpm: {
    name: 'BPM Display',
    description: 'Shows the current Beats Per Minute of the track. The percentage below shows how much the tempo has been adjusted from the original.',
    tip: 'Tap the BPM in djay to manually adjust. Try to mix tracks within ±5 BPM of each other.',
    category: 'tempo',
  },
  tempo: {
    name: 'Tempo / Pitch Slider',
    description: 'Adjusts how fast or slow the track plays. Slide up to speed up, down to slow down. Default range is ±8%.',
    tip: 'Use this to manually beatmatch. Small adjustments make a big difference — move it slowly.',
    category: 'tempo',
  },
  eq: {
    name: 'EQ Controls',
    description: 'Opens the equalizer panel with HI, MID, and LOW knobs. Use these to control treble, midrange, and bass frequencies independently.',
    tip: 'The LOW knob is your most important tool for clean transitions. Cut the bass on the incoming track before mixing it in.',
    category: 'eq',
  },
  crossfader: {
    name: 'Crossfader',
    description: 'Horizontal slider that blends between Deck A (left) and Deck B (right). Center = both decks equal. Many DJs leave this centered and use channel faders instead.',
    tip: 'For smooth blends, move slowly. For hip-hop cuts, snap it quickly from side to side.',
    category: 'mixing',
  },
  play: {
    name: 'Play / Pause',
    description: 'Starts or stops playback on this deck. In djay, the track stays at its current position when paused.',
    tip: 'Hit play at beat 1 of a phrase for the cleanest entry. Count: 1-2-3-4, 2-2-3-4... and press play on the next "1".',
    category: 'transport',
  },
  set: {
    name: 'SET (Hot Cue)',
    description: 'Sets a hot cue point at the current playback position. Tap the colored pads to jump back to that point instantly.',
    tip: 'Set cues at: intro start (green), drop (red), and outro (yellow). These 3 points make mixing much easier.',
    category: 'cues',
  },
  loop: {
    name: 'Loop',
    description: 'Creates a loop at the current position. The number shows loop length in beats. Use < and > arrows to halve or double the loop length.',
    tip: 'Loop the outro of your current track to buy time while you set up the next one. This is your "emergency brake".',
    category: 'cues',
  },
  fx: {
    name: 'FX (Effects)',
    description: 'Opens the effects panel. Common effects: Echo, Reverb, Flanger, Filter. Swipe down on the deck in djay to access FX.',
    tip: 'Start with just Echo. The "echo out" technique: turn echo to 100% wet, then fade the channel down — the track trails away smoothly.',
    category: 'effects',
  },
  transition: {
    name: 'Transition / Auto-Mix',
    description: 'The circle button between FX controls. In djay, this triggers an automatic transition or accesses transition settings.',
    tip: 'Learn to transition manually first. Auto-mix is great for casual listening but limits your creative control.',
    category: 'mixing',
  },
  turntable: {
    name: 'Virtual Turntable / Jog Wheel',
    description: 'Touch and drag to scratch or nudge the track. Spin clockwise to speed up, counter-clockwise to slow down. The album art shows which track is loaded.',
    tip: 'Use gentle nudges to align beats when beatmatching. Scratching is a separate skill — start with just nudging.',
    category: 'transport',
  },
  waveformDisplay: {
    name: 'Waveform Display',
    description: 'Visual representation of the audio. Red/pink = bass frequencies, Green = mids, Blue = highs. The red playhead line shows current position.',
    tip: 'Watch for peaks (loud sections) and flat areas (quiet). Line up the peaks of both tracks for a clean mix point.',
    category: 'visual',
  },
  miniWaveform: {
    name: 'Track Overview Waveform',
    description: 'Shows the entire track at a glance. The colored bars represent energy throughout the song. The playhead shows where you are.',
    tip: 'Use this to spot breakdowns, drops, and outros ahead of time. Plan your mix points by looking at the structure.',
    category: 'visual',
  },
  trackInfo: {
    name: 'Track Info',
    description: 'Shows artist name, track title, and the Spotify/Apple Music icon. The time display shows remaining time (counts down).',
    tip: 'Keep an eye on the remaining time. Start preparing your next track when you have about 1 minute left.',
    category: 'visual',
  },
  key: {
    name: 'Musical Key',
    description: 'Shows the key of the track (e.g., Db, Ab). Mixing tracks in compatible keys sounds more harmonious. Uses the Camelot wheel system.',
    tip: 'Adjacent keys on the Camelot wheel mix best. 8A goes with 7A, 8A, 9A, or 8B. Same number = safe bet.',
    category: 'visual',
  },
  loopNav: {
    name: 'Loop Length Controls',
    description: 'The < and > arrows halve or double the loop length. The number in the center shows current loop size in beats (e.g., 4 = 4 beats = 1 bar).',
    tip: 'Start with 4-beat loops (1 bar). Use < to go to 2 beats, 1 beat for build-ups. Use > for 8, 16 beat loops for extended sections.',
    category: 'cues',
  },
  viewToggle: {
    name: 'View Toggle',
    description: 'Switches between three views: Mixer/EQ (sliders icon), Waveform (wave icon), and Pads/Sampler (grid icon). Each view shows different controls.',
    tip: 'Use the Waveform view when beatmatching to see both tracks. Use the Mixer view to access EQ knobs. Use Pads for hot cues and samples.',
    category: 'visual',
  },
  pad: {
    name: 'Performance Pad',
    description: 'Trigger samples, hot cues, or drum sounds by tapping. In sampler mode, each pad plays a different sound. Colors indicate different pad banks.',
    tip: 'In Hot Cue mode, these let you jump to saved positions in your track. In Sampler mode, add extra sounds over your mix.',
    category: 'cues',
  },
  samplerBpm: {
    name: 'Sampler BPM',
    description: 'Controls the playback speed of samples to match your current track\'s tempo. Adjust this so samples stay in time with the music.',
    tip: 'Set the sampler BPM to match your playing tracks so drum hits and samples land on beat.',
    category: 'tempo',
  },
  samplerGenre: {
    name: 'Sample Pack Selector',
    description: 'Choose from different sample packs (Deep House, Hip Hop, Essentials, etc.). Each pack contains 8 sounds tailored to that genre.',
    tip: 'Try the Essentials pack first — it has universal sounds like Air Horn, Drum Kick, and Cymbal that work with any genre.',
    category: 'effects',
  },
  musicalNote: {
    name: 'Key Lock / Musical Note',
    description: 'Enables Key Lock — keeps the pitch/key of the track the same even when you change the tempo. Without it, speeding up a track also raises its pitch.',
    tip: 'Always keep Key Lock ON for smooth mixing. Without it, tracks sound chipmunk-like when sped up or deep when slowed down.',
    category: 'tempo',
  },
}

// Category colors
const CATEGORY_COLORS = {
  tempo: '#3b82f6',
  eq: '#10b981',
  mixing: '#f59e0b',
  transport: '#7c3aed',
  cues: '#ef4444',
  effects: '#db2777',
  visual: '#64748b',
}

const CATEGORY_LABELS = {
  tempo: 'Tempo & BPM',
  eq: 'EQ & Frequencies',
  mixing: 'Mixing & Blending',
  transport: 'Transport',
  cues: 'Cues & Loops',
  effects: 'Effects',
  visual: 'Display & Info',
}

// Tappable control wrapper
function Control({ id, children, className = '', style = {}, activeControl, onTap }) {
  const isActive = activeControl === id
  const info = CONTROL_INFO[id]
  const color = CATEGORY_COLORS[info?.category] || '#7c3aed'

  return (
    <div
      className={`relative cursor-pointer transition-all ${className}`}
      style={{
        ...style,
        ...(isActive ? { boxShadow: `0 0 0 2px ${color}, 0 0 12px ${color}66` } : {}),
        borderRadius: isActive ? '6px' : undefined,
      }}
      onClick={(e) => {
        e.stopPropagation()
        onTap(id)
      }}
    >
      {children}
    </div>
  )
}

// Info popup
function InfoPopup({ controlId, onClose, onNext, onPrev, guidedMode, stepIndex, totalSteps }) {
  const info = CONTROL_INFO[controlId]
  if (!info) return null
  const color = CATEGORY_COLORS[info.category]

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50" />
      <div
        className="relative w-full max-w-lg mx-3 mb-4 rounded-2xl border overflow-hidden"
        style={{ background: '#1a1a26', borderColor: color + '88' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: '#2a2a3d' }}>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ background: color + '22', color }}>
              {CATEGORY_LABELS[info.category]}
            </span>
            {guidedMode && (
              <span className="text-xs text-gray-500">{stepIndex + 1}/{totalSteps}</span>
            )}
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-lg">&times;</button>
        </div>

        {/* Content */}
        <div className="px-4 py-4">
          <h3 className="text-white font-bold text-lg mb-2">{info.name}</h3>
          <p className="text-gray-300 text-sm leading-relaxed mb-3">{info.description}</p>
          <div className="rounded-lg p-3 border" style={{ background: color + '11', borderColor: color + '33' }}>
            <div className="flex gap-2">
              <span className="text-sm flex-shrink-0">💡</span>
              <p className="text-sm" style={{ color: color }}>{info.tip}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        {guidedMode && (
          <div className="flex items-center gap-2 px-4 pb-4">
            <button
              onClick={onPrev}
              disabled={stepIndex === 0}
              className="flex-1 py-2 rounded-lg text-sm font-semibold border border-gray-700 text-gray-400 disabled:opacity-30"
            >
              ← Previous
            </button>
            <button
              onClick={onNext}
              className="flex-1 py-2 rounded-lg text-sm font-semibold text-white"
              style={{ background: color }}
            >
              {stepIndex === totalSteps - 1 ? 'Finish' : 'Next →'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// Guided tour sequences
const GUIDED_TOURS = {
  basics: {
    name: 'Interface Basics',
    description: 'Learn what every control does',
    steps: ['trackInfo', 'key', 'miniWaveform', 'turntable', 'sync', 'bpm', 'tempo', 'play', 'crossfader', 'eq', 'fx'],
  },
  mixing: {
    name: 'Your First Mix',
    description: 'Step-by-step mixing walkthrough',
    steps: ['bpm', 'sync', 'tempo', 'crossfader', 'eq', 'play'],
  },
  advanced: {
    name: 'Advanced Controls',
    description: 'Loops, cues, effects & pads',
    steps: ['set', 'loop', 'loopNav', 'fx', 'pad', 'samplerGenre', 'viewToggle'],
  },
}

export default function DjayInterface() {
  const [activeControl, setActiveControl] = useState(null)
  const [centerView, setCenterView] = useState('turntable') // 'turntable' | 'waveform' | 'pads'
  const [guidedTour, setGuidedTour] = useState(null)
  const [guidedStep, setGuidedStep] = useState(0)
  const [showTourPicker, setShowTourPicker] = useState(false)
  const [showSpotify, setShowSpotify] = useState(null) // null | 'A' | 'B'
  const [deckATracks, setDeckATracks] = useState(null)
  const [deckBTracks, setDeckBTracks] = useState(null)

  function loadTrack(track) {
    if (showSpotify === 'A') setDeckATracks(track)
    else if (showSpotify === 'B') setDeckBTracks(track)
    setShowSpotify(null)
  }

  function handleTap(id) {
    setActiveControl(id)
  }

  function closePoup() {
    if (guidedTour) return // don't close in guided mode via backdrop
    setActiveControl(null)
  }

  function startTour(tourId) {
    const tour = GUIDED_TOURS[tourId]
    setGuidedTour(tour)
    setGuidedStep(0)
    setActiveControl(tour.steps[0])
    setShowTourPicker(false)
  }

  function nextStep() {
    if (!guidedTour) return
    if (guidedStep >= guidedTour.steps.length - 1) {
      setGuidedTour(null)
      setActiveControl(null)
      setGuidedStep(0)
      return
    }
    const next = guidedStep + 1
    setGuidedStep(next)
    setActiveControl(guidedTour.steps[next])
  }

  function prevStep() {
    if (!guidedTour || guidedStep <= 0) return
    const prev = guidedStep - 1
    setGuidedStep(prev)
    setActiveControl(guidedTour.steps[prev])
  }

  function exitTour() {
    setGuidedTour(null)
    setActiveControl(null)
    setGuidedStep(0)
  }

  const onTap = handleTap

  return (
    <div className="h-full flex flex-col select-none" style={{ background: '#2c2c2e', color: '#fff' }}>
      {/* === TOP BAR: Track info === */}
      <div className="flex items-center justify-between px-2 py-1.5" style={{ background: '#1c1c1e' }}>
        {/* Deck A info */}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <Control id="trackInfo" activeControl={activeControl} onTap={onTap} className="flex items-center gap-2 flex-1 min-w-0">
            {deckATracks?.albumArtSmall ? (
              <img src={deckATracks.albumArtSmall} alt="" className="w-10 h-10 rounded flex-shrink-0" />
            ) : (
              <div className="w-10 h-10 rounded bg-gradient-to-br from-pink-300 to-pink-400 flex-shrink-0" />
            )}
            <div className="min-w-0">
              <div className="text-xs text-gray-400 truncate">{deckATracks?.artist || 'Tyler, The Creator'}</div>
              <div className="text-sm font-semibold truncate flex items-center gap-1">
                <span className="text-green-500 text-xs">&#9679;</span> {deckATracks?.name || "IGOR'S THEME"}
              </div>
            </div>
          </Control>
          <button onClick={() => setShowSpotify('A')} className="text-xs text-green-400 flex-shrink-0 px-1">+</button>
        </div>

        {/* Center: Key + Time */}
        <div className="flex items-center gap-2 px-2">
          <Control id="key" activeControl={activeControl} onTap={onTap}>
            <div className="text-xs text-gray-400">
              <span className="text-gray-300">♪ {deckATracks?.key || 'Db'}</span> ▾
            </div>
          </Control>
          <div className="text-sm font-mono text-gray-300">-03:15</div>
          <Control id="transition" activeControl={activeControl} onTap={onTap}>
            <div className="w-6 h-6 rounded-full border-2 border-yellow-500 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-yellow-500" />
            </div>
          </Control>
          <div className="text-sm font-mono text-gray-300">-01:47</div>
          <Control id="key" activeControl={activeControl} onTap={onTap}>
            <div className="text-xs text-gray-400">
              <span className="text-gray-300">♪ {deckBTracks?.key || 'Ab'}</span> ▾
            </div>
          </Control>
        </div>

        {/* Deck B info */}
        <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
          <button onClick={() => setShowSpotify('B')} className="text-xs text-green-400 flex-shrink-0 px-1">+</button>
          <Control id="trackInfo" activeControl={activeControl} onTap={onTap} className="flex items-center gap-2 flex-1 min-w-0 justify-end">
            <div className="min-w-0 text-right">
              <div className="text-xs text-gray-400 truncate">{deckBTracks?.artist || 'WILLOW, Travis Barker'}</div>
              <div className="text-sm font-semibold truncate flex items-center gap-1 justify-end">
                <span className="text-green-500 text-xs">&#9679;</span> {deckBTracks?.name || 'Gaslight feat. Travis B...'}
              </div>
            </div>
            {deckBTracks?.albumArtSmall ? (
              <img src={deckBTracks.albumArtSmall} alt="" className="w-10 h-10 rounded flex-shrink-0" />
            ) : (
              <div className="w-10 h-10 rounded bg-gray-700 flex-shrink-0" />
            )}
          </Control>
        </div>
      </div>

      {/* === MINI WAVEFORMS === */}
      <Control id="miniWaveform" activeControl={activeControl} onTap={onTap} className="flex h-6" style={{ background: '#1c1c1e' }}>
        <div className="flex-1 relative overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">
            {/* Simplified waveform visualization for Deck A */}
            <div className="w-full h-full flex items-center gap-px px-2">
              {Array.from({ length: 80 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-1"
                  style={{
                    height: `${Math.random() * 60 + 20}%`,
                    background: i < 35 ? '#ef4444' + '88' : '#ef4444' + '44',
                    minWidth: 1,
                  }}
                />
              ))}
            </div>
          </div>
          <div className="absolute left-[40%] top-0 bottom-0 w-0.5 bg-red-500" />
        </div>
        <div className="flex-1 relative overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">
            {Array.from({ length: 80 }).map((_, i) => (
              <div
                key={i}
                className="flex-1"
                style={{
                  height: `${Math.random() * 60 + 20}%`,
                  background: i < 55 ? '#22c55e' + '88' : '#22c55e' + '44',
                  minWidth: 1,
                }}
              />
            ))}
          </div>
          <div className="absolute left-[65%] top-0 bottom-0 w-0.5 bg-red-500" />
        </div>
      </Control>

      {/* === MAIN AREA === */}
      <div className="flex-1 flex relative overflow-hidden" style={{ background: '#2c2c2e' }}>
        {/* LEFT DECK CONTROLS */}
        <div className="flex flex-col items-center justify-between py-2 px-1" style={{ width: 56 }}>
          <Control id="sync" activeControl={activeControl} onTap={onTap}>
            <div className="px-2 py-1 rounded text-xs font-bold border border-gray-500 text-white" style={{ background: '#3a3a3c' }}>
              SYNC
            </div>
          </Control>
          <Control id="bpm" activeControl={activeControl} onTap={onTap} className="text-center">
            <div className="text-lg font-bold text-white">{deckATracks?.bpm || '86.9'}</div>
            <div className="text-xs text-gray-500">+6.5% ▾</div>
          </Control>
          <Control id="tempo" activeControl={activeControl} onTap={onTap} className="flex flex-col items-center">
            <div className="w-1 rounded-full relative" style={{ height: 80, background: '#3a3a3c' }}>
              <div className="absolute left-1/2 -translate-x-1/2 w-5 h-2 rounded-sm bg-gray-300" style={{ top: '35%' }} />
            </div>
          </Control>
          <Control id="musicalNote" activeControl={activeControl} onTap={onTap}>
            <div className="text-blue-400 text-sm">♪</div>
          </Control>
          <Control id="eq" activeControl={activeControl} onTap={onTap}>
            <div className="w-7 h-7 rounded flex items-center justify-center" style={{ background: '#3a3a3c' }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="2" width="2" height="12" rx="1" fill="#999" />
                <rect x="7" y="5" width="2" height="9" rx="1" fill="#999" />
                <rect x="12" y="3" width="2" height="10" rx="1" fill="#999" />
                <circle cx="3" cy="5" r="2" fill="#ccc" />
                <circle cx="8" cy="9" r="2" fill="#ccc" />
                <circle cx="13" cy="6" r="2" fill="#ccc" />
              </svg>
            </div>
          </Control>
        </div>

        {/* CENTER AREA */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* View toggle tabs (only show for waveform/pads views) */}
          {centerView !== 'turntable' && (
            <div className="flex items-center justify-between px-2 py-1">
              {/* Left loop controls */}
              <Control id="loopNav" activeControl={activeControl} onTap={onTap} className="flex items-center gap-2">
                <span className="text-gray-400 text-sm">&lt;</span>
                <span className="text-white text-sm border border-gray-500 rounded-full w-6 h-6 flex items-center justify-center">4</span>
                <span className="text-gray-400 text-sm">&gt;</span>
              </Control>

              {/* Center view icons */}
              <div className="flex items-center gap-3">
                <button onClick={() => setCenterView('turntable')} className={centerView === 'turntable' ? 'text-blue-400' : 'text-gray-500'}>
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
                    <rect x="2" y="2" width="2" height="14" rx="1" />
                    <rect x="6" y="5" width="2" height="8" rx="1" />
                    <rect x="10" y="3" width="2" height="12" rx="1" />
                    <rect x="14" y="6" width="2" height="6" rx="1" />
                  </svg>
                </button>
                <button onClick={() => setCenterView('waveform')} className={centerView === 'waveform' ? 'text-blue-400' : 'text-gray-500'}>
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
                    <rect x="1" y="4" width="3" height="10" rx="1" />
                    <rect x="5" y="2" width="3" height="14" rx="1" />
                    <rect x="9" y="5" width="3" height="8" rx="1" />
                    <rect x="13" y="3" width="3" height="12" rx="1" />
                  </svg>
                </button>
                <button onClick={() => setCenterView('pads')} className={centerView === 'pads' ? 'text-blue-400' : 'text-gray-500'}>
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
                    <rect x="1" y="1" width="7" height="7" rx="1" />
                    <rect x="10" y="1" width="7" height="7" rx="1" />
                    <rect x="1" y="10" width="7" height="7" rx="1" />
                    <rect x="10" y="10" width="7" height="7" rx="1" />
                  </svg>
                </button>
              </div>

              {/* Right loop controls */}
              <Control id="loopNav" activeControl={activeControl} onTap={onTap} className="flex items-center gap-2">
                <span className="text-gray-400 text-sm">&lt;</span>
                <span className="text-white text-sm border border-gray-500 rounded-full w-6 h-6 flex items-center justify-center">4</span>
                <span className="text-gray-400 text-sm">&gt;</span>
              </Control>
            </div>
          )}

          {/* TURNTABLE VIEW */}
          {centerView === 'turntable' && (
            <div className="flex-1 flex items-center justify-center gap-2 px-2">
              {/* View toggle icons at top center */}
              <div className="absolute top-1 left-1/2 -translate-x-1/2 flex items-center gap-3 z-10">
                <button onClick={() => setCenterView('turntable')} className={centerView === 'turntable' ? 'text-blue-400' : 'text-gray-500'}>
                  <svg width="16" height="16" viewBox="0 0 18 18" fill="currentColor">
                    <rect x="2" y="2" width="2" height="14" rx="1" />
                    <rect x="6" y="5" width="2" height="8" rx="1" />
                    <rect x="10" y="3" width="2" height="12" rx="1" />
                    <rect x="14" y="6" width="2" height="6" rx="1" />
                  </svg>
                </button>
                <button onClick={() => setCenterView('waveform')} className={centerView === 'waveform' ? 'text-blue-400' : 'text-gray-500'}>
                  <svg width="16" height="16" viewBox="0 0 18 18" fill="currentColor">
                    <rect x="1" y="4" width="3" height="10" rx="1" />
                    <rect x="5" y="2" width="3" height="14" rx="1" />
                    <rect x="9" y="5" width="3" height="8" rx="1" />
                    <rect x="13" y="3" width="3" height="12" rx="1" />
                  </svg>
                </button>
                <button onClick={() => setCenterView('pads')} className={centerView === 'pads' ? 'text-blue-400' : 'text-gray-500'}>
                  <svg width="16" height="16" viewBox="0 0 18 18" fill="currentColor">
                    <rect x="1" y="1" width="7" height="7" rx="1" />
                    <rect x="10" y="1" width="7" height="7" rx="1" />
                    <rect x="1" y="10" width="7" height="7" rx="1" />
                    <rect x="10" y="10" width="7" height="7" rx="1" />
                  </svg>
                </button>
              </div>

              {/* Deck A turntable */}
              <Control id="turntable" activeControl={activeControl} onTap={onTap} className="flex-1 flex items-center justify-center">
                <div className="relative" style={{ width: 'min(42vw, 200px)', aspectRatio: '1' }}>
                  {/* Turntable base */}
                  <div className="absolute inset-0 rounded-full border-2 border-gray-600" style={{ background: '#1a1a1a' }}>
                    {/* Dotted ring */}
                    <div className="absolute inset-2 rounded-full" style={{ border: '1px dashed #555' }} />
                    {/* Vinyl grooves */}
                    <div className="absolute inset-4 rounded-full" style={{ border: '1px solid #333' }} />
                    <div className="absolute inset-8 rounded-full" style={{ border: '1px solid #333' }} />
                    <div className="absolute inset-12 rounded-full" style={{ border: '1px solid #333' }} />
                    {/* Center label */}
                    <div className="absolute inset-0 m-auto w-1/2 h-1/2 rounded-full overflow-hidden flex items-center justify-center" style={{ background: deckATracks?.albumArtSmall ? undefined : 'linear-gradient(135deg, #f9a8d4, #f472b6)' }}>
                      {deckATracks?.albumArtSmall ? (
                        <img src={deckATracks.albumArtSmall} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-2 h-2 rounded-full bg-gray-800" />
                      )}
                    </div>
                  </div>
                  {/* Tonearm */}
                  <div className="absolute -top-1 right-2 w-3 h-3 rounded-full bg-gray-400" />
                  <div className="absolute top-2 right-3 w-0.5 h-12 bg-gray-500 origin-top" style={{ transform: 'rotate(15deg)' }} />
                </div>
              </Control>

              {/* Deck B turntable */}
              <Control id="turntable" activeControl={activeControl} onTap={onTap} className="flex-1 flex items-center justify-center">
                <div className="relative" style={{ width: 'min(42vw, 200px)', aspectRatio: '1' }}>
                  <div className="absolute inset-0 rounded-full border-2 border-gray-600" style={{ background: '#1a1a1a' }}>
                    <div className="absolute inset-2 rounded-full" style={{ border: '1px dashed #555' }} />
                    <div className="absolute inset-4 rounded-full" style={{ border: '1px solid #333' }} />
                    <div className="absolute inset-8 rounded-full" style={{ border: '1px solid #333' }} />
                    <div className="absolute inset-12 rounded-full" style={{ border: '1px solid #333' }} />
                    <div className="absolute inset-0 m-auto w-1/2 h-1/2 rounded-full overflow-hidden flex items-center justify-center" style={{ background: deckBTracks?.albumArtSmall ? undefined : '#374151' }}>
                      {deckBTracks?.albumArtSmall ? (
                        <img src={deckBTracks.albumArtSmall} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-2 h-2 rounded-full bg-gray-800" />
                      )}
                    </div>
                  </div>
                  <div className="absolute -top-1 right-2 w-3 h-3 rounded-full bg-gray-400" />
                  <div className="absolute top-2 right-3 w-0.5 h-12 bg-gray-500 origin-top" style={{ transform: 'rotate(15deg)' }} />
                </div>
              </Control>
            </div>
          )}

          {/* WAVEFORM VIEW */}
          {centerView === 'waveform' && (
            <div className="flex-1 flex">
              {/* Deck A waveform */}
              <Control id="waveformDisplay" activeControl={activeControl} onTap={onTap} className="flex-1 relative overflow-hidden border-r border-gray-700">
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-gray-500 text-sm mb-1">1 ▾</div>
                  <div className="flex-1 w-full flex items-center justify-center px-4">
                    <div className="w-20 flex flex-col gap-px">
                      {Array.from({ length: 60 }).map((_, i) => (
                        <div
                          key={i}
                          className="w-full"
                          style={{
                            height: 2,
                            background: `rgba(239, 68, 68, ${Math.random() * 0.6 + 0.2})`,
                            width: `${Math.random() * 60 + 20}%`,
                            marginLeft: 'auto',
                            marginRight: 'auto',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  {/* Playhead */}
                  <div className="absolute left-0 right-0 top-1/2 h-px bg-red-500" />
                  {/* +/- markers */}
                  <div className="absolute left-2 top-1/3 text-gray-600 text-xs">+</div>
                  <div className="absolute left-2 bottom-1/3 text-gray-600 text-xs">-</div>
                </div>
              </Control>

              {/* Deck B waveform */}
              <Control id="waveformDisplay" activeControl={activeControl} onTap={onTap} className="flex-1 relative overflow-hidden">
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-gray-500 text-sm mb-1">2 ▾</div>
                  <div className="flex-1 w-full flex items-center justify-center px-4">
                    <div className="w-20 flex flex-col gap-px">
                      {Array.from({ length: 60 }).map((_, i) => (
                        <div
                          key={i}
                          className="w-full"
                          style={{
                            height: 2,
                            background: `rgba(34, 197, 94, ${Math.random() * 0.6 + 0.2})`,
                            width: `${Math.random() * 60 + 20}%`,
                            marginLeft: 'auto',
                            marginRight: 'auto',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="absolute left-0 right-0 top-1/2 h-px bg-red-500" />
                  <div className="absolute left-2 top-1/3 text-gray-600 text-xs">+</div>
                  <div className="absolute left-2 bottom-1/3 text-gray-600 text-xs">-</div>
                </div>
              </Control>
            </div>
          )}

          {/* PADS VIEW */}
          {centerView === 'pads' && (
            <div className="flex-1 flex flex-col px-1 pb-1">
              <div className="flex-1 grid grid-cols-4 grid-rows-2 gap-1.5 p-1">
                {[
                  { name: 'Air Horn', color: '#ef4444' },
                  { name: 'Uhh', color: '#f97316' },
                  { name: 'Echo Bleep', color: '#eab308' },
                  { name: 'Chord 1', color: '#22c55e' },
                  { name: 'Drum Hat', color: '#3b82f6' },
                  { name: 'Cymbal', color: '#8b5cf6' },
                  { name: 'Drum Kick', color: '#ec4899' },
                  { name: 'Drum Snare', color: '#14b8a6' },
                ].map((pad) => (
                  <Control key={pad.name} id="pad" activeControl={activeControl} onTap={onTap}
                    className="rounded-lg border border-gray-600 flex items-center justify-center"
                    style={{ background: '#2a2a2c' }}
                  >
                    <span className="text-gray-300 text-xs text-center px-1">{pad.name}</span>
                  </Control>
                ))}
              </div>
              {/* Sampler controls bar */}
              <div className="flex items-center justify-between px-2 py-1">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <span className="text-xs text-gray-400">REC ▾</span>
                  <div className="w-16 h-1.5 rounded bg-gray-600 mx-2" />
                </div>
                <Control id="samplerBpm" activeControl={activeControl} onTap={onTap}>
                  <span className="text-xs text-gray-300">110.0 <span className="text-gray-500">BPM ▾</span></span>
                </Control>
                <Control id="samplerGenre" activeControl={activeControl} onTap={onTap}>
                  <span className="text-xs text-gray-300">Essentials <span className="text-gray-500">▾</span></span>
                </Control>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT DECK CONTROLS */}
        <div className="flex flex-col items-center justify-between py-2 px-1" style={{ width: 56 }}>
          <Control id="sync" activeControl={activeControl} onTap={onTap}>
            <div className="px-2 py-1 rounded text-xs font-bold border border-gray-500 text-white" style={{ background: '#3a3a3c' }}>
              SYNC
            </div>
          </Control>
          <Control id="bpm" activeControl={activeControl} onTap={onTap} className="text-center">
            <div className="text-lg font-bold text-white">{deckBTracks?.bpm || '86.9'}</div>
            <div className="text-xs text-gray-500">-6.1% ▾</div>
          </Control>
          <Control id="tempo" activeControl={activeControl} onTap={onTap} className="flex flex-col items-center">
            <div className="w-1 rounded-full relative" style={{ height: 80, background: '#3a3a3c' }}>
              <div className="absolute left-1/2 -translate-x-1/2 w-5 h-2 rounded-sm bg-gray-300" style={{ top: '60%' }} />
            </div>
          </Control>
          <Control id="musicalNote" activeControl={activeControl} onTap={onTap}>
            <div className="text-blue-400 text-sm">♪</div>
          </Control>
          <Control id="eq" activeControl={activeControl} onTap={onTap}>
            <div className="w-7 h-7 rounded flex items-center justify-center" style={{ background: '#3a3a3c' }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="2" width="2" height="12" rx="1" fill="#999" />
                <rect x="7" y="5" width="2" height="9" rx="1" fill="#999" />
                <rect x="12" y="3" width="2" height="10" rx="1" fill="#999" />
                <circle cx="3" cy="5" r="2" fill="#ccc" />
                <circle cx="8" cy="9" r="2" fill="#ccc" />
                <circle cx="13" cy="6" r="2" fill="#ccc" />
              </svg>
            </div>
          </Control>
        </div>
      </div>

      {/* === BOTTOM BAR === */}
      <div className="flex items-center justify-between px-2 py-2" style={{ background: '#1c1c1e' }}>
        {/* Deck A controls */}
        <Control id="play" activeControl={activeControl} onTap={onTap}>
          <div className="w-10 h-10 rounded-full border-2 border-gray-500 flex items-center justify-center" style={{ background: '#2a2a2c' }}>
            <svg width="14" height="16" viewBox="0 0 14 16" fill="white">
              <polygon points="0,0 14,8 0,16" />
            </svg>
          </div>
        </Control>

        <Control id="set" activeControl={activeControl} onTap={onTap}>
          <div className="px-3 py-2 rounded-lg border border-gray-500 text-sm font-bold" style={{ background: '#2a2a2c' }}>
            SET
          </div>
        </Control>

        <Control id="loop" activeControl={activeControl} onTap={onTap}>
          <div className="w-9 h-9 rounded-lg border border-gray-500 flex items-center justify-center" style={{ background: '#2a2a2c' }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="white" strokeWidth="1.5">
              <path d="M2 8a4 4 0 0 1 4-4h4a4 4 0 0 1 0 8H6" />
              <polyline points="3 10 2 12 4 12" />
            </svg>
          </div>
        </Control>

        <Control id="fx" activeControl={activeControl} onTap={onTap}>
          <div className="px-3 py-2 rounded-lg border border-gray-500 text-sm font-bold" style={{ background: '#2a2a2c' }}>
            FX
          </div>
        </Control>

        {/* CROSSFADER */}
        <Control id="crossfader" activeControl={activeControl} onTap={onTap} className="flex-1 mx-2 max-w-[200px]">
          <div className="relative h-8 flex items-center">
            {/* Track marks */}
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-1">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="w-px h-3 bg-gray-600" />
              ))}
            </div>
            {/* Rail */}
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1 bg-gray-600 rounded" />
            {/* Handle */}
            <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-6 h-5 rounded bg-gray-400 border border-gray-300" style={{ boxShadow: '0 0 4px rgba(59,130,246,0.5)' }}>
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-0.5 h-2.5 bg-blue-400 rounded" />
              </div>
            </div>
          </div>
        </Control>

        {/* Transition button */}
        <Control id="transition" activeControl={activeControl} onTap={onTap}>
          <div className="w-8 h-8 rounded-full border border-gray-500 flex items-center justify-center" style={{ background: '#2a2a2c' }}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="white" strokeWidth="1.5">
              <polyline points="3 2 7 5 3 8" />
            </svg>
          </div>
        </Control>

        <Control id="fx" activeControl={activeControl} onTap={onTap}>
          <div className="px-3 py-2 rounded-lg border border-gray-500 text-sm font-bold" style={{ background: '#2a2a2c' }}>
            FX
          </div>
        </Control>

        <Control id="set" activeControl={activeControl} onTap={onTap}>
          <div className="px-3 py-2 rounded-lg border border-gray-500 text-sm font-bold" style={{ background: '#2a2a2c' }}>
            SET
          </div>
        </Control>

        <Control id="loop" activeControl={activeControl} onTap={onTap}>
          <div className="w-9 h-9 rounded-lg border border-gray-500 flex items-center justify-center" style={{ background: '#2a2a2c' }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="white" strokeWidth="1.5">
              <path d="M2 8a4 4 0 0 1 4-4h4a4 4 0 0 1 0 8H6" />
              <polyline points="3 10 2 12 4 12" />
            </svg>
          </div>
        </Control>

        <Control id="play" activeControl={activeControl} onTap={onTap}>
          <div className="w-10 h-10 rounded-full border-2 border-gray-500 flex items-center justify-center" style={{ background: '#2a2a2c' }}>
            <svg width="14" height="16" viewBox="0 0 14 16" fill="white">
              <polygon points="0,0 14,8 0,16" />
            </svg>
          </div>
        </Control>
      </div>

      {/* === LEARN BUTTON (floating) === */}
      {!showTourPicker && !guidedTour && (
        <button
          onClick={() => setShowTourPicker(true)}
          className="fixed bottom-20 right-3 z-40 px-4 py-2.5 rounded-full font-bold text-sm text-white shadow-lg"
          style={{ background: '#7c3aed', boxShadow: '0 0 20px rgba(124,58,237,0.5)' }}
        >
          🎓 Guided Tour
        </button>
      )}

      {/* Guided tour in progress indicator */}
      {guidedTour && (
        <button
          onClick={exitTour}
          className="fixed bottom-20 right-3 z-40 px-3 py-2 rounded-full font-bold text-xs text-white shadow-lg border border-red-500"
          style={{ background: '#1a1a26' }}
        >
          ✕ Exit Tour
        </button>
      )}

      {/* === TOUR PICKER === */}
      {showTourPicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={() => setShowTourPicker(false)}>
          <div className="absolute inset-0 bg-black/60" />
          <div className="relative w-full max-w-sm mx-4 rounded-2xl overflow-hidden" style={{ background: '#1a1a26', border: '1px solid #7c3aed44' }} onClick={e => e.stopPropagation()}>
            <div className="px-5 py-4 border-b border-gray-800">
              <h2 className="text-lg font-bold text-white">Choose a Guided Tour</h2>
              <p className="text-sm text-gray-400 mt-1">Tap any control to learn what it does, or pick a guided tour below</p>
            </div>
            <div className="p-4 space-y-3">
              {Object.entries(GUIDED_TOURS).map(([id, tour]) => (
                <button
                  key={id}
                  onClick={() => startTour(id)}
                  className="w-full text-left rounded-xl p-4 border border-gray-700 hover:border-purple-500 transition-colors"
                  style={{ background: '#2a2a3d' }}
                >
                  <div className="font-semibold text-white text-sm">{tour.name}</div>
                  <div className="text-xs text-gray-400 mt-1">{tour.description}</div>
                  <div className="text-xs text-purple-400 mt-1">{tour.steps.length} controls</div>
                </button>
              ))}
            </div>
            <div className="px-4 pb-4">
              <button
                onClick={() => setShowTourPicker(false)}
                className="w-full py-2.5 rounded-xl text-sm font-semibold border border-gray-700 text-gray-400"
              >
                Close — I'll tap to explore
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === INFO POPUP === */}
      {activeControl && (
        <InfoPopup
          controlId={activeControl}
          onClose={guidedTour ? exitTour : () => setActiveControl(null)}
          onNext={nextStep}
          onPrev={prevStep}
          guidedMode={!!guidedTour}
          stepIndex={guidedStep}
          totalSteps={guidedTour?.steps.length || 0}
        />
      )}

      {/* === SPOTIFY BROWSER MODAL === */}
      {showSpotify && (
        <div className="fixed inset-0 z-50 flex flex-col" onClick={() => setShowSpotify(null)}>
          <div className="absolute inset-0 bg-black/70" />
          <div
            className="relative mt-auto rounded-t-2xl overflow-hidden flex flex-col"
            style={{ background: '#1a1a26', maxHeight: '75vh' }}
            onClick={e => e.stopPropagation()}
          >
            <SpotifyBrowser
              onLoadTrack={loadTrack}
              deckLabel={`Deck ${showSpotify}`}
            />
          </div>
        </div>
      )}
    </div>
  )
}
