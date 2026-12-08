import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../state/AuthContext.jsx'
import { apiRequest } from '../lib/api.js'
import { Check, Copy } from 'lucide-react'

export default function BookParcelPage() {
  const { token } = useAuth(); const [hubs, setHubs] = useState([]); const [originHubId, setOriginHubId] = useState('')
  const [destinationCity, setDestinationCity] = useState(''); const [weightKg, setWeightKg] = useState(''); const [serviceType, setServiceType] = useState('standard')
  const [loadingHubs, setLoadingHubs] = useState(true); const [submitting, setSubmitting] = useState(false); const [error, setError] = useState(''); const [trackingId, setTrackingId] = useState(''); const [copied, setCopied] = useState(false)
  useEffect(() => { let active = true
    apiRequest('/api/v1/hubs').then(data => { if (!active) return; setHubs(data.hubs); const operational = data.hubs.find(hub => hub.isOperational); setOriginHubId(operational?._id || '') })
      .catch(err => { if (active) setError(err.message) }).finally(() => { if (active) setLoadingHubs(false) })
    return () => { active = false }
  }, [])
  const estimate = useMemo(() => { const weight = Number(weightKg) || 0; return Math.round((50 + 20 * weight) * (serviceType === 'express' ? 1.5 : 1)) }, [weightKg, serviceType])
  async function submit(event) { event.preventDefault(); setError(''); setTrackingId(''); setSubmitting(true)
    try { const data = await apiRequest('/api/v1/parcels', { token, method: 'POST', body: JSON.stringify({ originHubId, destinationCity, weightKg: Number(weightKg), serviceType }) }); setTrackingId(data.parcel.trackingId); setDestinationCity(''); setWeightKg('') }
    catch (err) { setError(err.message) } finally { setSubmitting(false) }
  }
  async function copyTrackingId() { try { await navigator.clipboard.writeText(trackingId); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { setError('Could not access clipboard. Select and copy the tracking ID.') } }
  return <section className="content-grid"><div><span className="eyebrow">NEW SHIPMENT</span><h1>Book a parcel</h1><p className="muted">A few details and we’ll get your parcel moving.</p><form className="panel form-panel" onSubmit={submit}>
    {trackingId && <div className="booking-receipt" role="status"><div><span>BOOKING CONFIRMED</span><strong>{trackingId}</strong><small>Save this ID to track your parcel anytime.</small></div><button type="button" onClick={copyTrackingId} className="button button-quiet copy-tracking">{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? 'Copied' : 'Copy tracking ID'}</button></div>}{error && <div className="notice notice-error" role="alert">{error}</div>}
    <label>Origin hub<select required disabled={loadingHubs || !hubs.some(hub => hub.isOperational)} value={originHubId} onChange={e => setOriginHubId(e.target.value)}>{loadingHubs && <option>Loading hubs…</option>}{!loadingHubs && !hubs.some(hub => hub.isOperational) && <option value="">No operational hubs available</option>}{hubs.map(hub => <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>{hub.name} · {hub.city}{hub.isOperational ? '' : ' · Currently unavailable'}</option>)}</select>{!loadingHubs && hubs.length === 0 && !error && <small className="muted">No hubs are listed yet. Start the backend and seed the sample hubs with <code>npm run seed</code> from the backend folder.</small>}{!loadingHubs && hubs.length > 0 && !hubs.some(hub => hub.isOperational) && <small className="muted">All listed hubs are currently unavailable. An agent can activate one in the Agent panel, or restore the sample hubs with <code>npm run seed</code> in the backend folder.</small>}</label>
    <label>Destination city<input required value={destinationCity} onChange={e => setDestinationCity(e.target.value)} placeholder="e.g. Mumbai" /></label>
    <div className="form-row"><label>Weight (kg)<input type="number" min="0.1" max="30" step="0.1" required value={weightKg} onChange={e => setWeightKg(e.target.value)} placeholder="2" /></label><label>Service type<select value={serviceType} onChange={e => setServiceType(e.target.value)}><option value="standard">Standard</option><option value="express">Express</option></select></label></div>
    <div className="estimate"><span>Estimated charge</span><strong>₹{estimate}</strong><small>₹50 base + ₹20 per kg{serviceType === 'express' ? ' × 1.5 express rate' : ''}</small></div>
    <button className="button button-primary" disabled={submitting || loadingHubs || !hubs.some(hub => hub.isOperational)}>{submitting ? 'Booking your parcel…' : 'Confirm booking'}</button>
  </form></div><aside className="side-note"><span className="note-icon">↗</span><h3>Clear, upfront pricing</h3><p>Standard delivery starts at ₹50 plus ₹20 per kilogram. Express delivery is 1.5× the standard charge.</p><div className="service-promise"><strong>Every step, visible</strong><span>Track your parcel from booking to delivery in My parcels.</span></div></aside></section>
}
