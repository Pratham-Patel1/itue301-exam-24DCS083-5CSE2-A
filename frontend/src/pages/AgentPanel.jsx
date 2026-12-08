import { useCallback, useEffect, useMemo, useState } from 'react'
import { Activity, Check, Clock3, MapPin, RefreshCw, Truck } from 'lucide-react'
import { useAuth } from '../state/AuthContext.jsx'
import { apiRequest } from '../lib/api.js'
import ParcelStatusStepper from '../components/ParcelStatusStepper.jsx'

const NEXT_STATUS = { booked: 'in-transit', 'in-transit': 'out-for-delivery', 'out-for-delivery': 'delivered' }
const statusTone = { booked: 'blue', 'in-transit': 'orange', 'out-for-delivery': 'purple' }
const niceStatus = value => value.replaceAll('-', ' ')

function relativeTime(value) {
  if (!value) return 'Just now'
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000))
  if (seconds < 60) return `${seconds}s ago`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  return `${Math.floor(seconds / 3600)}h ago`
}

export default function AgentPanel() {
  const { token, logout } = useAuth()
  const [parcels, setParcels] = useState([])
  const [hubs, setHubs] = useState([])
  const [cacheStatus, setCacheStatus] = useState('—')
  const [filter, setFilter] = useState('all')
  const [hubFilter, setHubFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyParcel, setBusyParcel] = useState('')
  const [busyHub, setBusyHub] = useState('')
  const [toast, setToast] = useState('')

  const loadData = useCallback(async () => {
    setError('')
    try {
      const [parcelData, hubData] = await Promise.all([
        apiRequest('/api/v1/parcels/active', { token }),
        apiRequest('/api/v1/hubs', { onResponse: response => setCacheStatus(response.headers.get('X-Cache') || '—') }),
      ])
      setParcels(parcelData.parcels)
      setHubs(hubData.hubs)
    } catch (err) {
      if (err.status === 401) { logout(); window.location.assign('/') }
      else setError(err.message || 'Unable to load agent operations.')
    } finally { setLoading(false) }
  }, [token, logout])

  useEffect(() => { loadData() }, [loadData])
  const visible = useMemo(() => parcels.filter(parcel => (filter === 'all' || parcel.status === filter) && (hubFilter === 'all' || parcel.originHubId?._id === hubFilter)), [parcels, filter, hubFilter])

  async function advance(parcel) {
    const nextStatus = NEXT_STATUS[parcel.status]
    if (!nextStatus || busyParcel) return
    setBusyParcel(parcel._id); setError('')
    // Optimistically advance the card; a conflict restores the server's latest state.
    setParcels(current => current.map(item => item._id === parcel._id ? { ...item, status: nextStatus } : item))
    try {
      const result = await apiRequest(`/api/v1/parcels/${parcel._id}/status`, { token, method: 'PATCH', body: JSON.stringify({ status: nextStatus, expectedUpdatedAt: parcel.updatedAt }) })
      setParcels(current => current.map(item => item._id === parcel._id ? result.parcel : item))
      setToast(`${parcel.trackingId} is now ${niceStatus(nextStatus)}.`)
    } catch (err) {
      setParcels(current => current.map(item => item._id === parcel._id ? parcel : item))
      if (err.status === 409) { setError('Another agent updated this parcel. The latest status has been restored.'); loadData() }
      else setError(err.message || 'Status update failed.')
    } finally { setBusyParcel('') }
  }

  async function toggleHub(hub) {
    if (busyHub) return
    setBusyHub(hub._id); setError('')
    setHubs(current => current.map(item => item._id === hub._id ? { ...item, isOperational: !hub.isOperational } : item))
    try {
      const result = await apiRequest(`/api/v1/hubs/${hub._id}`, { token, method: 'PATCH', body: JSON.stringify({ isOperational: !hub.isOperational }) })
      setHubs(current => current.map(item => item._id === hub._id ? result.hub : item))
      setToast(`${hub.name} ${result.hub.isOperational ? 'is operational' : 'has been paused'}.`)
      await apiRequest('/api/v1/hubs', { onResponse: response => setCacheStatus(response.headers.get('X-Cache') || '—') })
    } catch (err) {
      setHubs(current => current.map(item => item._id === hub._id ? hub : item))
      setError(err.message || 'Hub update failed.')
    } finally { setBusyHub('') }
  }

  return <section className="agent-dashboard dark-app-page">
    <div className="agent-page-heading"><div><span className="eyebrow">DELIVERY OPERATIONS</span><h1>Agent control room</h1><p>Move parcels forward and keep your hubs ready for the next pickup.</p></div><button className="button button-quiet agent-refresh" onClick={loadData} disabled={loading}><RefreshCw size={14}/> Refresh queue</button></div>
    <div className="agent-metrics"><div className="agent-metric"><span className="agent-metric-icon blue"><Truck size={17}/></span><div><small>Active parcels</small><strong>{parcels.length}</strong></div></div><div className="agent-metric"><span className="agent-metric-icon amber"><Clock3 size={17}/></span><div><small>Awaiting pickup</small><strong>{parcels.filter(parcel=>parcel.status==='booked').length}</strong></div></div><div className="agent-metric"><span className="agent-metric-icon violet"><Activity size={17}/></span><div><small>Out for delivery</small><strong>{parcels.filter(parcel=>parcel.status==='out-for-delivery').length}</strong></div></div></div>
    <div className="agent-layout"><section className="agent-section"><div className="agent-section-head"><div><h2>Active parcel queue</h2><p>Each status can move forward one step at a time.</p></div><div className="agent-filters"><select value={hubFilter} onChange={event=>setHubFilter(event.target.value)}><option value="all">All hubs</option>{hubs.map(hub=><option key={hub._id} value={hub._id}>{hub.city}</option>)}</select><select value={filter} onChange={event=>setFilter(event.target.value)}><option value="all">All statuses</option>{['booked','in-transit','out-for-delivery'].map(status=><option key={status} value={status}>{niceStatus(status)}</option>)}</select></div></div>
      {error&&<div className="notice notice-error" role="alert">{error}</div>}{loading&&<div className="loading-card" role="status"><span className="spinner"/>Loading active parcels…</div>}
      {!loading&&visible.length===0&&<div className="agent-empty"><div className="empty-icon"><Check size={19}/></div><strong>Queue is clear</strong><span>No active parcels match these filters.</span></div>}
      {!loading&&visible.map(parcel=><article className="agent-parcel" key={parcel._id}><div className="agent-parcel-top"><div className="agent-parcel-icon"><Truck size={17}/></div><div className="agent-parcel-id"><strong>{parcel.trackingId}</strong><span><MapPin size={12}/> {parcel.originHubId?.city || 'Origin'} <b>→</b> {parcel.destinationCity} · {parcel.weightKg} kg</span></div><span className={`status-pill ${statusTone[parcel.status]}`}>{niceStatus(parcel.status)}</span></div><ParcelStatusStepper status={parcel.status}/><div className="agent-parcel-footer"><span><Clock3 size={12}/> Updated {relativeTime(parcel.updatedAt)}</span><button className="button button-primary agent-next" disabled={!NEXT_STATUS[parcel.status]||Boolean(busyParcel)} onClick={()=>advance(parcel)}>{busyParcel===parcel._id?'Updating…':NEXT_STATUS[parcel.status]?`Mark ${niceStatus(NEXT_STATUS[parcel.status])}`:'Complete'} <span>→</span></button></div></article>)}
    </section>
    <aside className="agent-section hub-operations"><div className="agent-section-head"><div><h2>Hub operations</h2><p>Availability updates clear the hub cache.</p></div><span className={`cache-badge cache-${cacheStatus.toLowerCase()}`}>X-Cache · {cacheStatus}</span></div>{hubs.map(hub=><div className="hub-operation-row" key={hub._id}><div className="hub-pin"><MapPin size={15}/></div><div className="hub-operation-info"><strong>{hub.name}</strong><span>{hub.city} · {hub.pincode}</span></div><span className={`hub-state ${hub.isOperational?'operational':'paused'}`}>{hub.isOperational?'Online':'Paused'}</span><button className={`hub-switch ${hub.isOperational?'on':''}`} role="switch" aria-checked={hub.isOperational} aria-label={`${hub.isOperational?'Pause':'Activate'} ${hub.name}`} disabled={busyHub===hub._id} onClick={()=>toggleHub(hub)}><i/></button></div>)}<div className="cache-note"><span className="cache-pulse"/>Hub reads return a live cache status. Changes invalidate cached data.</div></aside></div>
    {toast&&<div className="agent-toast" role="status"><Check size={15}/>{toast}</div>}
  </section>
}
