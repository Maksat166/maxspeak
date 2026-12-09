import { Route, Routes } from 'react-router-dom'
import Landing from './pages/Landing'
import Placeholder from './pages/Placeholder'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Placeholder title="Кіру" note="Бұл бет 2-күні жасалады." />} />
      <Route path="/register" element={<Placeholder title="Тіркелу" note="Бұл бет 2-күні жасалады." />} />
      <Route path="/privacy" element={<Placeholder title="Privacy Policy" note="Мәтін 6-күні қосылады." />} />
      <Route path="/terms" element={<Placeholder title="Terms of Service" note="Мәтін 6-күні қосылады." />} />
      <Route path="*" element={<Placeholder title="404" note="Бет табылмады." />} />
    </Routes>
  )
}