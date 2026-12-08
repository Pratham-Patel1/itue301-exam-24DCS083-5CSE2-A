import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth()
  const location = useLocation()
  if (!token) return <Navigate to="/" replace state={{ from: location }} />
  if (requiredRole && role !== requiredRole) return <Navigate to={requiredRole === 'agent' ? '/my-parcels' : '/book'} replace />
  return children
}
