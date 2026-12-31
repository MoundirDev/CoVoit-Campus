import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import Auth from './pages/Auth'
import Journeys from './pages/Journeys'
import SetNewPassword from './pages/SetNewPassword'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/journeys" element={<Journeys />} />
        <Route path="/reset-password" element={<SetNewPassword />} />
      </Routes>
    </BrowserRouter>
  )
}
