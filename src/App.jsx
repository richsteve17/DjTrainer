import { useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ProgressProvider } from './context/ProgressContext'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import LessonPage from './pages/Lesson'
import Progress from './pages/Progress'
import Learn from './pages/Learn'
import Callback from './pages/Callback'
import OverlayPanel from './components/OverlayPanel'

export default function App() {
  const [overlayOpen, setOverlayOpen] = useState(false)

  return (
    <ProgressProvider>
      <BrowserRouter>
        <Navbar
          onOverlayToggle={() => setOverlayOpen(o => !o)}
          overlayMode={overlayOpen}
        />

        {overlayOpen && (
          <OverlayPanel onClose={() => setOverlayOpen(false)} />
        )}

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/lesson/:lessonId" element={<LessonPage />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/callback" element={<Callback />} />
        </Routes>
      </BrowserRouter>
    </ProgressProvider>
  )
}
