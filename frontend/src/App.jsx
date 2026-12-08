import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import NavBar from './components/NavBar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import LoginPage from './pages/LoginPage.jsx'
import BookParcelPage from './pages/BookParcelPage.jsx'
import MyParcelsPage from './pages/MyParcelsPage.jsx'
import LandingPage from './pages/LandingPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import DemoWorkspace from './pages/DemoWorkspace.jsx'

const AgentPanel = lazy(() => import('./pages/AgentPanel.jsx'))

export default function App() {
  const { pathname } = useLocation()
  const workspace = pathname === '/workspace'
  return <>{!workspace && <NavBar />}<main className={`site-main ${workspace ? 'dashboard-shell' : pathname === '/' ? 'landing-shell' : 'page-shell'}`}><Suspense fallback={<div className="loading">Loading agent panel…</div>}>
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/workspace" element={<DemoWorkspace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/book" element={<ProtectedRoute><BookParcelPage /></ProtectedRoute>} />
      <Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage /></ProtectedRoute>} />
      <Route path="/agent" element={<ProtectedRoute requiredRole="agent"><AgentPanel /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </Suspense></main></>
}
