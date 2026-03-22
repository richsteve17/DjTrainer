import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ProgressProvider } from './context/ProgressContext'
import DJMixer from './pages/DJMixer'
import LessonPage from './pages/Lesson'
import Progress from './pages/Progress'

export default function App() {
  return (
    <ProgressProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DJMixer />} />
          <Route path="/lesson/:lessonId" element={<LessonPage />} />
          <Route path="/progress" element={<Progress />} />
          {/* Legacy /learn route — redirect to home where coach panel lives */}
          <Route path="/learn" element={<DJMixer />} />
        </Routes>
      </BrowserRouter>
    </ProgressProvider>
  )
}
