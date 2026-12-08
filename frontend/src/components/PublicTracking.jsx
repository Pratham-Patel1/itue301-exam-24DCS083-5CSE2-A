import { useState } from 'react'
import { apiRequest } from '../lib/api.js'
import ParcelStatusStepper from './ParcelStatusStepper.jsx'

export default function PublicTracking({ compact = false }) {
  const [trackingId, setTrackingId] = useState('')
  const [parcel, setParcel] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  async function track(event) {
    event.preventDefault(); setLoading(true); setError(''); setParcel(null)
    try { const result = await apiRequest(`/api/v1/parcels/track/${encodeURIComponent(trackingId.trim())}`); setParcel(result.parcel) }
    catch (err) { setError(err.status === 404 ? 'We couldn’t find that tracking ID. Check it and try again.' : 'Tracking is temporarily unavailable. Please try again shortly.') }
    finally { setLoading(false) }
  }
  return <section className={`public-track ${compact ? 'public-track-compact' : ''}`}>
    <div className="public-track-head"><div><span className="eyebrow">ALREADY SENT SOMETHING?</span><h2>Track your parcel</h2><p>Enter the tracking ID from your booking receipt.</p></div><span className="track-live-dot" aria-hidden="true"/></div>
    <form className="public-track-form" onSubmit={track}><input aria-label="Tracking ID" required value={trackingId} onChange={event => setTrackingId(event.target.value)} placeholder="e.g. SP123456789"/><button className="button button-primary" disabled={loading}>{loading ? 'Checking…' : 'Track parcel'} <span aria-hidden="true">→</span></button></form>
    {error && <div className="track-error" role="alert">{error}</div>}
    {parcel && <div className="public-track-result"><div className="track-result-top"><div><small>TRACKING ID</small><strong className="tracking">{parcel.trackingId}</strong></div><span className={`status-pill ${parcel.status==='booked'?'blue':parcel.status==='in-transit'?'orange':parcel.status==='out-for-delivery'?'purple':parcel.status==='delivered'?'green':'grey'}`}>{parcel.status.replaceAll('-', ' ')}</span></div><div className="track-route"><span>{parcel.originHubId?.city || 'Origin hub'}</span><i>→</i><strong>{parcel.destinationCity}</strong></div><ParcelStatusStepper status={parcel.status}/></div>}
  </section>
}
