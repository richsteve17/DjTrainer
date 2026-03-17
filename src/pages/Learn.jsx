import { Link } from 'react-router-dom'
import DjayInterface from '../components/DjayInterface'

export default function Learn() {
  return (
    <div className="fixed inset-0 flex flex-col" style={{ background: '#1c1c1e' }}>
      {/* Minimal top bar */}
      <div className="flex items-center justify-between px-3 py-2 z-50" style={{ background: '#0a0a0f' }}>
        <Link to="/" className="text-xs text-gray-400 hover:text-white flex items-center gap-1">
          ← Back
        </Link>
        <span className="text-xs font-bold text-purple-400">djay Interactive Guide</span>
        <Link to="/" className="text-xs text-gray-500">
          Lessons
        </Link>
      </div>

      {/* Full-screen djay interface */}
      <div className="flex-1 overflow-hidden">
        <DjayInterface />
      </div>

      {/* Hint bar */}
      <div className="px-3 py-2 text-center" style={{ background: '#0a0a0f' }}>
        <p className="text-xs text-gray-500">
          Tap any control to learn what it does
        </p>
      </div>
    </div>
  )
}
