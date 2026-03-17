import { useParams, useNavigate, Link } from 'react-router-dom'
import { useState } from 'react'
import { getLessonById, getNextLesson, getPrevLesson } from '../data/curriculum'
import { useProgress } from '../context/ProgressContext'
import Quiz from '../components/Quiz'
import BpmMatcher from '../components/BpmMatcher'
import MixerSim from '../components/MixerSim'

function Section({ section }) {
  // Parse markdown-ish content
  const lines = section.body.split('\n')

  return (
    <div className="mb-6">
      {section.heading && (
        <h3 className="font-bold text-dj-text text-base mb-2">{section.heading}</h3>
      )}
      <div className="space-y-2">
        {lines.map((line, i) => {
          if (!line.trim()) return null

          // Table parsing
          if (line.startsWith('|')) {
            return null // handled below
          }

          // Bold + body text rendering
          const parts = line.split(/(\*\*[^*]+\*\*)/g)
          return (
            <p key={i} className="text-sm text-dj-muted leading-relaxed">
              {parts.map((part, j) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                  return <strong key={j} className="text-dj-text font-semibold">{part.slice(2, -2)}</strong>
                }
                return part
              })}
            </p>
          )
        })}

        {/* Table rendering */}
        {section.body.includes('|') && (() => {
          const tableLines = section.body.split('\n').filter(l => l.trim().startsWith('|'))
          if (tableLines.length < 2) return null
          const headers = tableLines[0].split('|').filter(Boolean).map(h => h.trim())
          const rows = tableLines.slice(2).map(row => row.split('|').filter(Boolean).map(c => c.trim()))

          return (
            <div className="overflow-x-auto mt-2">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr>
                    {headers.map((h, i) => (
                      <th key={i} className="text-left text-xs font-semibold text-dj-muted border-b border-dj-border pb-2 pr-4">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i} className="border-b border-dj-border/50">
                      {row.map((cell, j) => (
                        <td key={j} className="text-dj-text py-1.5 pr-4 text-xs">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        })()}
      </div>
    </div>
  )
}

export default function LessonPage() {
  const { lessonId } = useParams()
  const navigate = useNavigate()
  const { markComplete, isComplete } = useProgress()
  const [quizDone, setQuizDone] = useState(false)

  const result = getLessonById(lessonId)
  if (!result) {
    return (
      <div className="max-w-2xl mx-auto px-4 pt-24 text-center">
        <p className="text-dj-muted">Lesson not found.</p>
        <Link to="/" className="text-dj-neon underline text-sm mt-2 block">← Back home</Link>
      </div>
    )
  }

  const { lesson, module } = result
  const nextLesson = getNextLesson(lessonId)
  const prevLesson = getPrevLesson(lessonId)
  const done = isComplete(lessonId)

  function handleComplete() {
    markComplete(lessonId)
    if (nextLesson) {
      navigate(`/lesson/${nextLesson.id}`)
    } else {
      navigate('/progress')
    }
  }

  function handleQuizComplete() {
    setQuizDone(true)
    markComplete(lessonId)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 pt-16 pb-24">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-dj-muted py-3">
        <Link to="/" className="hover:text-dj-text">Home</Link>
        <span>›</span>
        <span style={{ color: module.color }}>{module.icon} {module.title}</span>
      </div>

      {/* Header */}
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs text-dj-muted">{lesson.duration}</span>
          <span className="text-dj-border">·</span>
          <span className="text-xs text-dj-muted capitalize">{lesson.type}</span>
          {done && <span className="text-xs text-dj-green font-semibold">· ✓ Complete</span>}
        </div>
        <h1 className="text-xl font-bold text-dj-text leading-tight">{lesson.title}</h1>
      </div>

      {/* Content sections */}
      {lesson.content.sections.map((section, i) => (
        <Section key={i} section={section} />
      ))}

      {/* Interactive elements */}
      {lesson.content.interactive?.type === 'bpm_matcher' && <BpmMatcher />}
      {lesson.content.interactive?.type === 'mixer_sim' && <MixerSim />}

      {/* Pro Tip */}
      {lesson.content.tip && (
        <div className="rounded-xl border border-dj-yellow/40 bg-amber-950/30 p-4 mb-6">
          <div className="flex gap-3">
            <span className="text-lg flex-shrink-0">💡</span>
            <p className="text-sm text-amber-200 leading-relaxed">{lesson.content.tip}</p>
          </div>
        </div>
      )}

      {/* Quiz */}
      {lesson.content.quiz && (
        <Quiz
          quiz={lesson.content.quiz}
          onComplete={handleQuizComplete}
        />
      )}

      {/* Mark complete / nav */}
      <div className="mt-8 flex flex-col gap-3">
        {!done && !lesson.content.quiz && (
          <button
            onClick={handleComplete}
            className="w-full rounded-xl py-3 font-bold text-sm bg-dj-accent hover:bg-dj-accentHover text-white transition-all"
          >
            Mark Complete &amp; Continue →
          </button>
        )}

        {done && nextLesson && (
          <button
            onClick={() => navigate(`/lesson/${nextLesson.id}`)}
            className="w-full rounded-xl py-3 font-bold text-sm bg-dj-accent hover:bg-dj-accentHover text-white transition-all"
          >
            Next: {nextLesson.title} →
          </button>
        )}

        <div className="flex gap-3">
          {prevLesson && (
            <button
              onClick={() => navigate(`/lesson/${prevLesson.id}`)}
              className="flex-1 rounded-xl py-2.5 text-sm border border-dj-border text-dj-muted hover:border-dj-accent hover:text-dj-text transition-all"
            >
              ← Previous
            </button>
          )}
          <Link
            to="/"
            className="flex-1 rounded-xl py-2.5 text-sm border border-dj-border text-dj-muted hover:border-dj-accent hover:text-dj-text transition-all text-center"
          >
            All Modules
          </Link>
        </div>
      </div>
    </div>
  )
}
