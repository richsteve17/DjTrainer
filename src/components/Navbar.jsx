import { Link, useLocation } from 'react-router-dom'
import { useProgress } from '../context/ProgressContext'
import Waveform from './Waveform'

export default function Navbar({ onOverlayToggle, overlayMode }) {
  const { percentage } = useProgress()
  const location = useLocation()

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 glass border-b border-dj-border">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Waveform playing={true} color="#7c3aed" bars={5} size="sm" />
          <span className="font-bold text-dj-text text-sm tracking-tight">DJ Trainer</span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            to="/learn"
            className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition-all ${location.pathname === '/learn' ? 'border-dj-accent text-dj-neon bg-violet-950' : 'border-dj-border text-dj-muted hover:border-dj-accent hover:text-dj-text'}`}
          >
            🎛️ djay Guide
          </Link>

          <Link
            to="/progress"
            className={`text-xs font-semibold transition-colors ${location.pathname === '/progress' ? 'text-dj-neon' : 'text-dj-muted hover:text-dj-text'}`}
          >
            {percentage}%
          </Link>

          <button
            onClick={onOverlayToggle}
            title="Toggle overlay / compact mode"
            className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition-all ${overlayMode ? 'border-dj-accent text-dj-neon bg-violet-950' : 'border-dj-border text-dj-muted hover:border-dj-accent hover:text-dj-text'}`}
          >
            {overlayMode ? '⊞ Full' : '⊟ Overlay'}
          </button>
        </div>
      </div>
    </nav>
  )
}
