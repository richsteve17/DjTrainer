import { Link } from 'react-router-dom'
import { useProgress } from '../context/ProgressContext'

export default function LessonCard({ lesson, module, compact = false }) {
  const { isComplete } = useProgress()
  const done = isComplete(lesson.id)

  const typeIcons = {
    reading: '📖',
    interactive: '🎮',
    exercise: '💪',
  }

  if (compact) {
    return (
      <Link
        to={`/lesson/${lesson.id}`}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-all text-sm ${done ? 'border-dj-green bg-emerald-950' : 'border-dj-border bg-dj-surface hover:border-dj-accent'}`}
      >
        <span className={`w-5 h-5 flex-shrink-0 flex items-center justify-center rounded-full text-xs ${done ? 'bg-dj-green text-white' : 'bg-dj-border text-dj-muted'}`}>
          {done ? '✓' : typeIcons[lesson.type] || '•'}
        </span>
        <span className={done ? 'text-emerald-300' : 'text-dj-text'}>{lesson.title}</span>
        <span className="ml-auto text-dj-muted text-xs flex-shrink-0">{lesson.duration}</span>
      </Link>
    )
  }

  return (
    <Link
      to={`/lesson/${lesson.id}`}
      className={`block rounded-xl border p-4 transition-all ${done ? 'border-dj-green bg-emerald-950/30' : 'border-dj-border bg-dj-card hover:border-dj-accent hover:bg-dj-surface'}`}
    >
      <div className="flex items-start gap-3">
        <div className={`w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-full text-base ${done ? 'bg-dj-green text-white' : 'bg-dj-surface text-dj-muted'}`}>
          {done ? '✓' : typeIcons[lesson.type] || '•'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className={`font-semibold text-sm leading-snug ${done ? 'text-emerald-300' : 'text-dj-text'}`}>
              {lesson.title}
            </h3>
            <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${lesson.type === 'interactive' ? 'bg-violet-950 text-dj-neon' : 'bg-dj-surface text-dj-muted'}`}>
              {lesson.type}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-dj-muted">{lesson.duration}</span>
          </div>
        </div>
        <span className={`text-dj-muted text-lg transition-transform ${done ? '' : 'group-hover:translate-x-1'}`}>›</span>
      </div>
    </Link>
  )
}
