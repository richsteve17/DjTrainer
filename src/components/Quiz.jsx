import { useState } from 'react'

export default function Quiz({ quiz, onComplete }) {
  const [selected, setSelected] = useState(null)
  const [submitted, setSubmitted] = useState(false)

  function handleSelect(idx) {
    if (submitted) return
    setSelected(idx)
  }

  function handleSubmit() {
    if (selected === null) return
    setSubmitted(true)
  }

  const isCorrect = submitted && selected === quiz.correct

  return (
    <div className="rounded-xl border border-dj-border bg-dj-card p-5 mt-6">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-lg">🧠</span>
        <span className="text-sm font-semibold text-dj-muted uppercase tracking-wider">Quick Check</span>
      </div>
      <p className="text-dj-text font-medium mb-4 leading-relaxed">{quiz.question}</p>

      <div className="space-y-2 mb-4">
        {quiz.options.map((opt, idx) => {
          let style = 'border-dj-border bg-dj-surface text-dj-muted'
          if (submitted) {
            if (idx === quiz.correct) {
              style = 'border-dj-green bg-emerald-950 text-emerald-300'
            } else if (idx === selected && !isCorrect) {
              style = 'border-dj-red bg-red-950 text-red-300'
            }
          } else if (selected === idx) {
            style = 'border-dj-accent bg-violet-950 text-dj-text'
          }

          return (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              className={`w-full text-left rounded-lg border px-4 py-3 text-sm transition-all ${style} ${!submitted ? 'hover:border-dj-accent hover:text-dj-text cursor-pointer' : 'cursor-default'}`}
            >
              <span className="font-bold mr-2 opacity-50">{String.fromCharCode(65 + idx)}.</span>
              {opt}
            </button>
          )
        })}
      </div>

      {!submitted ? (
        <button
          onClick={handleSubmit}
          disabled={selected === null}
          className="w-full rounded-lg py-2.5 text-sm font-semibold transition-all bg-dj-accent hover:bg-dj-accentHover text-white disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Submit Answer
        </button>
      ) : (
        <div className={`rounded-lg p-4 ${isCorrect ? 'bg-emerald-950 border border-emerald-800' : 'bg-red-950 border border-red-800'}`}>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">{isCorrect ? '✅' : '❌'}</span>
            <span className={`font-bold text-sm ${isCorrect ? 'text-emerald-300' : 'text-red-300'}`}>
              {isCorrect ? 'Correct!' : 'Not quite'}
            </span>
          </div>
          <p className="text-sm text-dj-muted leading-relaxed">{quiz.explanation}</p>
          {onComplete && (
            <button
              onClick={onComplete}
              className="mt-3 w-full rounded-lg py-2.5 text-sm font-semibold bg-dj-accent hover:bg-dj-accentHover text-white transition-all"
            >
              Continue →
            </button>
          )}
        </div>
      )}
    </div>
  )
}
