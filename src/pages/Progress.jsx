import { Link } from 'react-router-dom'
import { MODULES } from '../data/curriculum'
import { useProgress } from '../context/ProgressContext'
import ProgressBar from '../components/ProgressBar'

export default function Progress() {
  const { completedCount, totalCount, percentage, getModuleProgress, isComplete, resetProgress } = useProgress()

  const allLessons = MODULES.flatMap(m => m.lessons.map(l => ({ ...l, moduleColor: m.color, moduleIcon: m.icon, moduleName: m.title })))
  const completedLessons = allLessons.filter(l => isComplete(l.id))

  function handleReset() {
    if (window.confirm('Reset all progress? This cannot be undone.')) {
      resetProgress()
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 pt-20 pb-24">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-dj-text">Your Progress</h1>
        <Link to="/" className="text-xs text-dj-muted hover:text-dj-text">← Home</Link>
      </div>

      {/* Overall */}
      <div className="rounded-xl border border-dj-border bg-dj-card p-5 mb-6">
        <div className="flex items-end gap-4 mb-3">
          <div>
            <div className="text-4xl font-bold text-dj-text">{percentage}%</div>
            <div className="text-xs text-dj-muted mt-0.5">Overall completion</div>
          </div>
          <div className="flex-1">
            <ProgressBar value={completedCount} max={totalCount} height={10} />
            <div className="text-xs text-dj-muted mt-1">{completedCount} of {totalCount} lessons</div>
          </div>
        </div>
      </div>

      {/* Module breakdown */}
      <div className="space-y-3 mb-8">
        {MODULES.map(module => {
          const { done, total } = getModuleProgress(module.id)
          return (
            <div key={module.id} className="rounded-xl border border-dj-border bg-dj-card p-4">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xl">{module.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-dj-text">{module.title}</span>
                    <span className="text-xs text-dj-muted">{done}/{total}</span>
                  </div>
                </div>
              </div>
              <ProgressBar value={done} max={total} color={module.color} height={5} />
              <div className="mt-3 space-y-1">
                {module.lessons.map(lesson => (
                  <Link
                    key={lesson.id}
                    to={`/lesson/${lesson.id}`}
                    className="flex items-center gap-2 text-xs py-1 group"
                  >
                    <span className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${isComplete(lesson.id) ? 'bg-dj-green text-white' : 'bg-dj-border text-dj-muted'}`}>
                      {isComplete(lesson.id) ? '✓' : '○'}
                    </span>
                    <span className={`group-hover:text-dj-text transition-colors ${isComplete(lesson.id) ? 'text-emerald-400' : 'text-dj-muted'}`}>
                      {lesson.title}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {percentage === 100 && (
        <div className="rounded-xl border border-dj-neon bg-violet-950/30 p-5 text-center mb-6">
          <div className="text-3xl mb-2">🎧</div>
          <div className="font-bold text-dj-neon text-lg">Course Complete!</div>
          <div className="text-sm text-dj-muted mt-2 leading-relaxed">
            You've completed all lessons. Now the real learning begins — get in there and mix. Record yourself, listen back, and keep improving.
          </div>
        </div>
      )}

      <button
        onClick={handleReset}
        className="w-full py-2.5 rounded-xl border border-dj-border text-dj-muted text-xs hover:border-dj-red hover:text-dj-red transition-all"
      >
        Reset Progress
      </button>
    </div>
  )
}
