import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'
import { apiRequest } from '../lib/api.js'

export default function SignupPage() {
  const { token, role } = useAuth(); const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState(''); const [loading, setLoading] = useState(false)
  if (token) return <Navigate to={role === 'agent' ? '/agent' : '/book'} replace />
  function change(event) { setForm(current => ({ ...current, [event.target.name]: event.target.value })) }
  async function submit(event) { event.preventDefault(); setError(''); setLoading(true)
    try { await apiRequest('/api/v1/auth/register', { method: 'POST', body: JSON.stringify(form) }); navigate('/login', { replace: true, state: { notice: 'Your SwiftParcel account is ready. Sign in to book your first delivery.' } }) }
    catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  return <section className="auth-layout signup-layout"><div className="signup-story"><span className="eyebrow">MAKE ROOM FOR WHAT’S NEXT</span><h1>Good things<br/>are on their way.</h1><p>Create your account to book deliveries, see clear pricing, and keep every parcel in view.</p><div className="signup-perk"><span>✓</span><div><b>One account, every shipment</b><small>Your parcel history and updates stay together.</small></div></div></div>
    <form className="panel login-panel signup-panel" onSubmit={submit}><span className="eyebrow">JOIN SWIFTPARCEL</span><h2>Create your account</h2><p className="muted">It takes just a moment to get started.</p>{error && <div className="notice notice-error" role="alert">{error}</div>}
      <label>Full name<input name="name" autoComplete="name" required minLength="2" maxLength="80" value={form.name} onChange={change} placeholder="Your name" /></label>
      <label>Email address<input name="email" type="email" autoComplete="email" required value={form.email} onChange={change} placeholder="you@example.com" /></label>
      <label>Phone <span className="optional-label">optional</span><input name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={change} placeholder="Your contact number" /></label>
      <label>Password<input name="password" type="password" autoComplete="new-password" required minLength="8" value={form.password} onChange={change} placeholder="At least 8 characters" /></label>
      <button className="button button-primary full-width" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button><small className="muted signup-terms">By creating an account, you agree to use SwiftParcel for your deliveries.</small><div className="signin-prompt">Already registered? <Link to="/login">Sign in</Link></div>
    </form></section>
}
