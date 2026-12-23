import { lazy, Suspense } from 'react'
import { Outlet, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Survey from './pages/Survey'

const Drive = lazy(() => import('./pages/Drive'))

export default function App() {
  return <Suspense fallback="กำลังโหลด…">
    <Routes>
      <Route path="/" element={<Home />} />
      <Route element={<div className="trackBackground"><Outlet /></div>}>
        <Route path="/survey" element={<Survey />} />
        <Route path="/drive" element={<Drive />} />
      </Route>
    </Routes>
  </Suspense>
}
