import { Link } from 'react-router-dom'
import { MODULES } from '../data/curriculum'
import { useProgress } from '../context/ProgressContext'
import ProgressBar from '../components/ProgressBar'
import LessonCard from '../components/LessonCard'
import Waveform from '../components/Waveform'

export default function Home() {
  const { completedCount, totalCount, percentage, getModuleProgress } = useProgress()

  // Find the first incomplete lesson
  const firstIncomplete = MODULES
    .flatMap(m => m.lessons.map(l => ({ ...l, moduleId: m.id })))
    .find(l => !percentage === 0 || true) // we get this via context

  return (
    <div className="max-w-2xl mx-auto px-4 pt-20 pb-24">
      {/* Hero */}
      <div className="text-center mb-8">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-dj-card border border-dj-border flex items-center justify-center">
            <Waveform playing={true} bars={5} color="#a855f7" size="lg" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-dj-text mb-2">
          Learn to DJ the <span className="neon-text">Right Way</span>
        </h1>
        <p className="text-dj-muted text-sm leading-relaxed max-w-xs mx-auto">
          Full beginner course. Works alongside Serato DJ Pro &amp; djay. No fluff — just the skills that matter.
        </p>
      </div>

      {/* Overall Progress */}
      {completedCount > 0 && (
        <div className="rounded-xl border border-dj-border bg-dj-card p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-dj-text">Your Progress</span>
            <Link to="/progress" className="text-xs text-dj-neon hover:underline">View all</Link>
          </div>
          <ProgressBar value={completedCount} max={totalCount} showLabel height={8} />
          <p className="text-xs text-dj-muted mt-2">
            {completedCount}/{totalCount} lessons complete · {percentage}% done
          </p>
        </div>
      )}

      {/* Interactive djay guide - primary CTA */}
      <Link
        to="/learn"
        className="block rounded-xl border border-dj-accent bg-violet-950/40 p-5 mb-6 hover:bg-violet-950/60 transition-colors group"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
            style={{ background: '#7c3aed22', border: '1px solid #7c3aed44' }}
          >
            🎛️
          </div>
          <div className="flex-1">
            <div className="font-bold text-dj-text text-sm mb-1 group-hover:text-dj-neon transition-colors">
              Interactive djay Guide
            </div>
            <p className="text-xs text-dj-muted leading-relaxed">
              A replica of djay's interface. Tap any control to learn what it does — no switching back and forth.
            </p>
          </div>
          <span className="text-dj-muted group-hover:text-dj-neon text-lg">→</span>
        </div>
      </Link>

      {/* Modules */}
      <div className="space-y-6">
        {MODULES.map((module, idx) => {
          const { done, total } = getModuleProgress(module.id)
          const isUnlocked = idx === 0 || getModuleProgress(MODULES[idx - 1].id).done > 0

          return (
            <div key={module.id} className={`rounded-xl border ${isUnlocked ? 'border-dj-border' : 'border-dj-border opacity-50'} bg-dj-card overflow-hidden`}>
              {/* Module header */}
              <div className="p-4 border-b border-dj-border">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                    style={{ background: module.color + '22', border: `1px solid ${module.color}44` }}
                  >
                    {module.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="font-bold text-dj-text text-sm">{module.title}</h2>
                      {done === total && total > 0 && (
                        <span className="text-xs bg-emerald-950 text-emerald-400 border border-emerald-800 px-1.5 py-0.5 rounded font-semibold">Done</span>
                      )}
                    </div>
                    <p className="text-xs text-dj-muted mt-0.5 leading-snug">{module.description}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-xs text-dj-muted">{done}/{total}</div>
                  </div>
                </div>
                {total > 0 && (
                  <ProgressBar
                    value={done}
                    max={total}
                    color={module.color}
                    height={3}
                    className="mt-3"
                  />
                )}
              </div>

              {/* Lessons */}
              <div className="p-3 space-y-2">
                {module.lessons.map(lesson => (
                  <LessonCard
                    key={lesson.id}
                    lesson={lesson}
                    module={module}
                    compact
                  />
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Footer hint */}
      <div className="mt-8 text-center text-xs text-dj-muted">
        Progress saves automatically on this device.
      </div>
    </div>
  )
}
