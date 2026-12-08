import { useEffect, useMemo, useState } from 'react'
import ParcelCard from '../components/ParcelCard.jsx'
import { useAuth } from '../state/AuthContext.jsx'
import { apiRequest } from '../lib/api.js'
import { Search, Package, Wallet, Activity } from 'lucide-react'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'

const ACTIVE_STATUSES = ['booked', 'in-transit', 'out-for-delivery']

export default function MyParcelsPage() {
  const { token, logout } = useAuth(); const [parcels, setParcels] = useState([]); const [filter, setFilter] = useState('all'); const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [cancellingId, setCancellingId] = useState('')
  useEffect(() => { let active = true
    apiRequest('/api/v1/parcels/my', { token }).then(data => { if (active) setParcels(data.parcels) })
      .catch(err => { if (!active) return; if (err.status === 401) { logout(); window.location.assign('/') } else setError('Unable to load your parcels. Please try again.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token, logout])
  const visibleParcels = useMemo(() => parcels.filter(parcel => (filter === 'all' || (filter === 'in-progress' ? ACTIVE_STATUSES.includes(parcel.status) : parcel.status === filter)) && `${parcel.trackingId} ${parcel.destinationCity}`.toLowerCase().includes(search.trim().toLowerCase())), [parcels, filter, search])
  const totalSpend = useMemo(() => parcels.filter(parcel => parcel.status !== 'cancelled').reduce((sum, parcel) => sum + parcel.charge, 0), [parcels])
  const inProgress = parcels.filter(parcel => ACTIVE_STATUSES.includes(parcel.status)).length
  async function onCancel(id) { setCancellingId(id); setError(''); try { const { parcel } = await apiRequest(`/api/v1/parcels/${id}/cancel`, { token, method: 'PATCH' }); setParcels(current => current.map(item => item._id === id ? { ...item, ...parcel } : item)) } catch (err) { setError(err.message) } finally { setCancellingId('') } }
  const hasActiveFilters = filter !== 'all' || Boolean(search.trim())
  function clearFilters() { setFilter('all'); setSearch('') }
  return <section className="dark-app-page parcels-page"><div className="section-heading"><div><span className="eyebrow">YOUR SHIPMENTS</span><h1>My parcels</h1><p className="muted">Track every delivery from pickup to arrival.</p></div><div className="parcel-tools"><label className="parcel-search"><Search size={15}/><input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Search tracking ID or city" aria-label="Search tracking ID or destination city"/>{search&&<button type="button" className="search-clear" aria-label="Clear search" onClick={()=>setSearch('')}><X size={14}/></button>}</label><label className="filter-control">Filter by status<select value={filter} onChange={e => setFilter(e.target.value)}><option value="all">All statuses</option><option value="in-progress">In progress</option>{['booked','in-transit','out-for-delivery','delivered','cancelled'].map(status => <option key={status} value={status}>{status.replaceAll('-', ' ')}</option>)}</select></label></div></div>
    <div className="parcel-kpi-strip"><div className="parcel-kpi-card"><span className="kpi-icon kpi-total"><Package size={15}/></span><small>Total parcels</small><strong>{parcels.length}</strong></div><button type="button" className={`parcel-kpi-card parcel-kpi-action ${filter==='in-progress'?'selected':''}`} aria-pressed={filter==='in-progress'} onClick={()=>setFilter(current=>current==='in-progress'?'all':'in-progress')}><span className="kpi-icon kpi-progress"><Activity size={15}/></span><small>In progress <span className="kpi-hint">View active</span></small><strong>{inProgress}</strong></button><div className="parcel-kpi-card"><span className="kpi-icon kpi-spend"><Wallet size={15}/></span><small>Successful spend</small><strong>₹{totalSpend.toLocaleString('en-IN')}</strong></div></div>
    {hasActiveFilters&&<div className="active-filter-row"><span>Showing filtered results</span>{search.trim()&&<button onClick={()=>setSearch('')} className="filter-chip">“{search.trim()}” <X size={11}/></button>}{filter!=='all'&&<button onClick={()=>setFilter('all')} className="filter-chip">{filter==='in-progress'?'In progress':filter.replaceAll('-',' ')} <X size={11}/></button>}<button className="clear-all-filters" onClick={clearFilters}>Clear all</button></div>}
    {loading && <div className="loading-card" role="status"><span className="spinner"/>Loading your parcels…</div>}{error && <div className="notice notice-error" role="alert">{error}</div>}
    {!loading && !error && visibleParcels.length === 0 && <div className="empty-state parcel-empty"><div className="empty-icon"><Package size={19}/></div><h2>{parcels.length ? 'No parcels match these filters' : 'No parcels yet'}</h2><p className="muted">{parcels.length?'Try a different status or search term.':'Your shipments will appear here after you book your first delivery.'}</p>{parcels.length?<button className="button button-quiet" onClick={clearFilters}>Clear filters</button>:<Link className="button button-primary" to="/book">Book your first parcel <span>→</span></Link>}</div>}
    {!loading && visibleParcels.length > 0 && <div className="parcel-list">{visibleParcels.map(parcel => <ParcelCard key={parcel._id} trackingId={parcel.trackingId} destinationCity={parcel.destinationCity} weightKg={parcel.weightKg} serviceType={parcel.serviceType} status={parcel.status} charge={parcel.charge} updatedAt={parcel.updatedAt} cancelling={cancellingId===parcel._id} onCancel={() => onCancel(parcel._id)} />)}</div>}
  </section>
}
