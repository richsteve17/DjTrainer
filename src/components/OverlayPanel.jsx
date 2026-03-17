import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { MODULES } from '../data/curriculum'
import { useProgress } from '../context/ProgressContext'

// Quick reference cheat sheet for overlay mode
const CHEATSHEET = [
  {
    title: 'Bass Swap',
    color: '#10b981',
    steps: ['Cut incoming LOW EQ', 'Mix in fader 50%', 'Swap LOW (A down, B up)', 'Fade A out'],
  },
  {
    title: 'BPM Match',
    color: '#3b82f6',
    steps: ['Check BPM on both decks', 'Adjust tempo slider', 'Use jog wheel to nudge', 'Confirm in headphones'],
  },
  {
    title: 'Phrase Mix',
    color: '#7c3aed',
    steps: ['Count: 1234, 2234…', 'Wait for 8-bar phrase end', 'Hit play on beat 1', 'Blend over 8–16 bars'],
  },
  {
    title: 'Echo Out',
    color: '#db2777',
    steps: ['Enable Echo on Deck A', 'Turn wet to 100%', 'Fade Deck A fader down', 'Echo trails away'],
  },
]

export default function OverlayPanel({ onClose }) {
  const [pos, setPos] = useState({ x: 20, y: 80 })
  const [dragging, setDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [tab, setTab] = useState('cheat') // 'cheat' | 'lessons'
  const [size, setSize] = useState('normal') // 'normal' | 'mini'
  const ref = useRef(null)
  const navigate = useNavigate()
  const { isComplete, getModuleProgress } = useProgress()

  // Drag logic (desktop + touch)
  function startDrag(e) {
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    setDragging(true)
    setDragOffset({
      x: clientX - pos.x,
      y: clientY - pos.y,
    })
  }

  useEffect(() => {
    function onMove(e) {
      if (!dragging) return
      const clientX = e.touches ? e.touches[0].clientX : e.clientX
      const clientY = e.touches ? e.touches[0].clientY : e.clientY
      const newX = Math.max(0, Math.min(window.innerWidth - 280, clientX - dragOffset.x))
      const newY = Math.max(0, Math.min(window.innerHeight - 100, clientY - dragOffset.y))
      setPos({ x: newX, y: newY })
    }
    function onUp() { setDragging(false) }

    if (dragging) {
      window.addEventListener('mousemove', onMove)
      window.addEventListener('mouseup', onUp)
      window.addEventListener('touchmove', onMove, { passive: true })
      window.addEventListener('touchend', onUp)
    }
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onUp)
    }
  }, [dragging, dragOffset])

  const allLessons = MODULES.flatMap(m => m.lessons.map(l => ({ ...l, moduleColor: m.color, moduleIcon: m.icon })))
  const nextLesson = allLessons.find(l => !isComplete(l.id))

  if (size === 'mini') {
    return (
      <div
        ref={ref}
        style={{ position: 'fixed', left: pos.x, top: pos.y, zIndex: 9999, width: 56 }}
      >
        <div
          className="glass rounded-xl border border-dj-accent flex flex-col items-center py-2 gap-1 cursor-pointer"
          style={{ boxShadow: '0 0 20px rgba(124,58,237,0.3)' }}
          onClick={() => setSize('normal')}
          onMouseDown={startDrag}
          onTouchStart={startDrag}
          title="Expand DJ Trainer"
        >
          <span className="text-xl">🎧</span>
          <span className="text-dj-neon text-xs font-bold" style={{ writingMode: 'vertical-lr' }}>DJ</span>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={ref}
      style={{ position: 'fixed', left: pos.x, top: pos.y, zIndex: 9999, width: 270 }}
    >
      <div
        className="glass rounded-xl border border-dj-accent overflow-hidden"
        style={{ boxShadow: '0 0 30px rgba(124,58,237,0.25)' }}
      >
        {/* Drag handle / Header */}
        <div
          className="overlay-drag-handle flex items-center justify-between px-3 py-2 border-b border-dj-border"
          onMouseDown={startDrag}
          onTouchStart={startDrag}
        >
          <div className="flex items-center gap-2">
            <span className="text-sm">🎧</span>
            <span className="text-xs font-bold text-dj-neon">DJ Trainer</span>
            <span className="text-dj-border text-xs">·· drag</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSize('mini')}
              className="text-dj-muted hover:text-dj-text text-xs px-1.5 py-0.5 rounded hover:bg-dj-surface"
              title="Minimize"
            >⊟</button>
            <button
              onClick={onClose}
              className="text-dj-muted hover:text-dj-red text-xs px-1.5 py-0.5 rounded hover:bg-dj-surface"
              title="Close overlay"
            >✕</button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-dj-border">
          {[['cheat', '📋 Cheat Sheet'], ['lessons', '📚 Lessons']].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex-1 py-1.5 text-xs font-semibold transition-colors ${tab === id ? 'text-dj-neon border-b-2 border-dj-accent' : 'text-dj-muted hover:text-dj-text'}`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="overflow-y-auto" style={{ maxHeight: 340 }}>
          {tab === 'cheat' && (
            <div className="p-3 space-y-3">
              {CHEATSHEET.map(card => (
                <div key={card.title} className="rounded-lg border border-dj-border bg-dj-surface p-3">
                  <div className="font-bold text-xs mb-2" style={{ color: card.color }}>{card.title}</div>
                  {card.steps.map((step, i) => (
                    <div key={i} className="flex gap-2 text-xs text-dj-muted mb-1">
                      <span className="text-dj-border flex-shrink-0">{i + 1}.</span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {tab === 'lessons' && (
            <div className="p-3 space-y-2">
              {nextLesson && (
                <div className="rounded-lg border border-dj-accent bg-violet-950/40 p-3 mb-3">
                  <div className="text-xs text-dj-muted mb-1">Up next</div>
                  <button
                    onClick={() => { onClose(); navigate(`/lesson/${nextLesson.id}`) }}
                    className="text-xs font-semibold text-dj-neon hover:underline text-left"
                  >
                    {nextLesson.moduleIcon} {nextLesson.title}
                  </button>
                </div>
              )}
              {MODULES.map(module => {
                const { done, total } = getModuleProgress(module.id)
                return (
                  <div key={module.id}>
                    <div className="text-xs font-semibold text-dj-muted mb-1">{module.icon} {module.title} ({done}/{total})</div>
                    {module.lessons.map(lesson => (
                      <button
                        key={lesson.id}
                        onClick={() => { onClose(); navigate(`/lesson/${lesson.id}`) }}
                        className={`w-full text-left flex items-center gap-2 text-xs py-1 px-2 rounded hover:bg-dj-surface transition-colors ${isComplete(lesson.id) ? 'text-emerald-400' : 'text-dj-muted'}`}
                      >
                        <span>{isComplete(lesson.id) ? '✓' : '○'}</span>
                        <span>{lesson.title}</span>
                      </button>
                    ))}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
