import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import Auth from './pages/Auth'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/journeys" element={<main />} />
      </Routes>
    </BrowserRouter>
  )
}
