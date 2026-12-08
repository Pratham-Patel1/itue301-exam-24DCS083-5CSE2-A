import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'
import { apiRequest } from '../lib/api.js'
import PublicTracking from '../components/PublicTracking.jsx'

export default function LoginPage() {
  const { token, role, login } = useAuth(); const navigate = useNavigate(); const location = useLocation()
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [loading, setLoading] = useState(false)
  if (token) return <Navigate to={role === 'agent' ? '/agent' : '/book'} replace />
  async function submit(event) { event.preventDefault(); setError(''); setLoading(true); try { const data = await apiRequest('/api/v1/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }); login(data); navigate(location.state?.from?.pathname || (data.customer.role === 'agent' ? '/agent' : '/book'), { replace: true }) } catch (err) { setError(err.message) } finally { setLoading(false) } }
  return <section className="auth-layout"><div className="welcome"><span className="eyebrow">COURIER BOOKING & TRACKING</span><h1>Your parcel, on its way.</h1><p>Book a delivery and follow every step of its journey with SwiftParcel.</p><div className="welcome-stat"><span>01</span> Book a parcel <span>02</span> Track its journey</div><PublicTracking compact/></div>
    <form className="panel login-panel" onSubmit={submit}><span className="eyebrow">WELCOME BACK</span><h2>Sign in to SwiftParcel</h2><p className="muted">Use your SwiftParcel account to continue.</p>{location.state?.notice && <div className="notice notice-success" role="status">{location.state.notice}</div>}{error && <div className="notice notice-error" role="alert">{error}</div>}<label>Email address<input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label><label>Password<input type="password" required minLength="8" value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password" /></label><button className="button button-primary full-width" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button><small className="muted">New to SwiftParcel? <Link to="/signup">Create your account</Link></small></form></section>
}
