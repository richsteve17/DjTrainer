import React, { createContext, useContext, useState, useEffect } from 'react'
import { MODULES, TOTAL_LESSONS } from '../data/curriculum'

const ProgressContext = createContext(null)

export function ProgressProvider({ children }) {
  const [completed, setCompleted] = useState(() => {
    try {
      const saved = localStorage.getItem('dj_trainer_progress')
      return saved ? JSON.parse(saved) : {}
    } catch {
      return {}
    }
  })

  useEffect(() => {
    localStorage.setItem('dj_trainer_progress', JSON.stringify(completed))
  }, [completed])

  function markComplete(lessonId) {
    setCompleted(prev => ({ ...prev, [lessonId]: true }))
  }

  function isComplete(lessonId) {
    return !!completed[lessonId]
  }

  function resetProgress() {
    setCompleted({})
  }

  const completedCount = Object.keys(completed).length
  const totalCount = TOTAL_LESSONS
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  function getModuleProgress(moduleId) {
    const module = MODULES.find(m => m.id === moduleId)
    if (!module) return { done: 0, total: 0 }
    const done = module.lessons.filter(l => completed[l.id]).length
    return { done, total: module.lessons.length }
  }

  return (
    <ProgressContext.Provider value={{
      completed,
      markComplete,
      isComplete,
      resetProgress,
      completedCount,
      totalCount,
      percentage,
      getModuleProgress,
    }}>
      {children}
    </ProgressContext.Provider>
  )
}

export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider')
  return ctx
}
