import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export default function LoginPage() {
  const { token, login } = useAuth(); const navigate = useNavigate(); const location = useLocation()
  const [email, setEmail] = useState(''); const [role, setRole] = useState('customer')
  if (token) return <Navigate to={role === 'agent' ? '/agent' : '/book'} replace />
  function submit(event) { event.preventDefault(); login({ email, role }); navigate(location.state?.from?.pathname || (role === 'agent' ? '/agent' : '/book'), { replace: true }) }
  return <section className="auth-layout"><div className="welcome"><span className="eyebrow">COURIER BOOKING & TRACKING</span><h1>Your parcel, on its way.</h1><p>Book a delivery and follow every step of its journey with SwiftParcel.</p><div className="welcome-stat"><span>01</span> Book a parcel <span>02</span> Track its journey</div></div>
    <form className="panel login-panel" onSubmit={submit}><span className="eyebrow">WELCOME BACK</span><h2>Sign in to SwiftParcel</h2><p className="muted">Demo sign-in for the frontend task.</p><label>Email address<input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label><label>Demo role<select value={role} onChange={e => setRole(e.target.value)}><option value="customer">Customer</option><option value="agent">Delivery Agent</option></select></label><button className="button button-primary full-width">Continue</button><small className="muted">Authentication connects to the backend in Task 2.</small></form></section>
}
