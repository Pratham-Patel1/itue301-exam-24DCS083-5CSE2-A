import { useEffect, useMemo, useState } from 'react'
import ParcelCard from '../components/ParcelCard.jsx'
import { useAuth } from '../state/AuthContext.jsx'
import { apiRequest } from '../lib/api.js'

export default function MyParcelsPage() {
  const { token, logout } = useAuth(); const [parcels, setParcels] = useState([]); const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true); const [error, setError] = useState('')
  useEffect(() => { let active = true
    apiRequest('/api/v1/parcels/my', { token }).then(data => { if (active) setParcels(data.parcels) })
      .catch(err => { if (!active) return; if (err.status === 401) { logout(); window.location.assign('/') } else setError('Unable to load your parcels. Please try again.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token, logout])
  const visibleParcels = useMemo(() => filter === 'all' ? parcels : parcels.filter(parcel => parcel.status === filter), [parcels, filter])
  async function onCancel(id) { try { const { parcel } = await apiRequest(`/api/v1/parcels/${id}/cancel`, { token, method: 'PATCH' }); setParcels(current => current.map(item => item._id === id ? { ...item, ...parcel } : item)) } catch (err) { setError(err.message) } }
  return <section><div className="section-heading"><div><span className="eyebrow">YOUR SHIPMENTS</span><h1>My parcels</h1><p className="muted">Track every delivery from pickup to arrival.</p></div><label className="filter-control">Filter by status<select value={filter} onChange={e => setFilter(e.target.value)}><option value="all">All statuses</option>{['booked','in-transit','out-for-delivery','delivered','cancelled'].map(status => <option key={status} value={status}>{status.replaceAll('-', ' ')}</option>)}</select></label></div>
    {loading && <div className="loading-card" role="status"><span className="spinner"/>Loading your parcels…</div>}{error && <div className="notice notice-error" role="alert">{error}</div>}
    {!loading && !error && visibleParcels.length === 0 && <div className="empty-state"><div className="empty-icon">↗</div><h2>{parcels.length ? 'No parcels match this filter' : 'No parcels yet'}</h2><p className="muted">Your bookings will appear here as soon as you send your first parcel.</p></div>}
    {!loading && visibleParcels.length > 0 && <div className="parcel-list">{visibleParcels.map(parcel => <ParcelCard key={parcel._id} trackingId={parcel.trackingId} destinationCity={parcel.destinationCity} weightKg={parcel.weightKg} serviceType={parcel.serviceType} status={parcel.status} charge={parcel.charge} onCancel={() => onCancel(parcel._id)} />)}</div>}
  </section>
}
