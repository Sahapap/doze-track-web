import { Navigate, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Survey from './pages/Survey'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route
        path="/survey"
        element={
          <div className="trackBackground">
            <Survey />
          </div>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
