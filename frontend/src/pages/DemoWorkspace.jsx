import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Box, Check, ChevronDown, CircleHelp, Clock3, Command, CreditCard, Gauge, LayoutDashboard, MapPin, MoreHorizontal, Package, Plus, Search, Settings2, ShieldCheck, SlidersHorizontal, Truck, Users, Wallet, X } from 'lucide-react'

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered']
const STATUS_STYLE = {
  booked: 'border-blue-400/20 bg-blue-400/10 text-blue-300',
  'in-transit': 'border-amber-400/20 bg-amber-400/10 text-amber-300',
  'out-for-delivery': 'border-violet-400/20 bg-violet-400/10 text-violet-300',
  delivered: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',
  cancelled: 'border-rose-400/20 bg-rose-400/10 text-rose-300',
}
const INITIAL_CUSTOMERS = [
  { _id: 'cus-1001', name: 'Aarav Mehta', email: 'aarav.mehta@example.com', password: '', phone: '+91 98765 43210', role: 'customer' },
  { _id: 'cus-1002', name: 'Diya Shah', email: 'diya.shah@example.com', password: '', phone: '+91 98765 23410', role: 'customer' },
  { _id: 'agt-2001', name: 'Rohan Patel', email: 'rohan.patel@swiftparcel.in', password: '', phone: '+91 98250 11223', role: 'agent' },
  { _id: 'adm-3001', name: 'Nisha Desai', email: 'nisha.desai@swiftparcel.in', password: '', phone: '+91 99090 77551', role: 'admin' },
]
const INITIAL_HUBS = [
  { _id: 'hub-surat', name: 'Surat Central', city: 'Surat', pincode: '395003', isOperational: true },
  { _id: 'hub-ahmedabad', name: 'Ahmedabad North', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { _id: 'hub-vadodara', name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
  { _id: 'hub-mumbai', name: 'Mumbai West', city: 'Mumbai', pincode: '400050', isOperational: false },
]
const INITIAL_PARCELS = [
  { _id: 'par-8101', trackingId: 'SP-240816-1032', customerId: 'cus-1001', originHubId: 'hub-surat', destinationCity: 'Ahmedabad', weightKg: 2, serviceType: 'express', charge: 135, status: 'in-transit' },
  { _id: 'par-8102', trackingId: 'SP-240816-1048', customerId: 'cus-1001', originHubId: 'hub-ahmedabad', destinationCity: 'Mumbai', weightKg: 1.5, serviceType: 'standard', charge: 80, status: 'booked' },
  { _id: 'par-8103', trackingId: 'SP-240815-0871', customerId: 'cus-1002', originHubId: 'hub-vadodara', destinationCity: 'Surat', weightKg: 3, serviceType: 'standard', charge: 110, status: 'out-for-delivery' },
  { _id: 'par-8104', trackingId: 'SP-240814-0619', customerId: 'cus-1001', originHubId: 'hub-surat', destinationCity: 'Vadodara', weightKg: 1, serviceType: 'express', charge: 105, status: 'delivered' },
  { _id: 'par-8105', trackingId: 'SP-240813-0542', customerId: 'cus-1002', originHubId: 'hub-ahmedabad', destinationCity: 'Pune', weightKg: 2.5, serviceType: 'standard', charge: 100, status: 'cancelled' },
]
const NAV_ITEMS = {
  customer: [{ key: 'overview', label: 'Overview', icon: LayoutDashboard }, { key: 'parcels', label: 'My parcels', icon: Package }, { key: 'book', label: 'Book a parcel', icon: Plus }],
  agent: [{ key: 'overview', label: 'Overview', icon: LayoutDashboard }, { key: 'operations', label: 'Parcel operations', icon: Truck }],
  admin: [{ key: 'overview', label: 'Overview', icon: Gauge }, { key: 'hubs', label: 'Hub directory', icon: MapPin }, { key: 'parcels', label: 'Parcel directory', icon: Package }],
}

const money = value => `₹${Number(value).toLocaleString('en-IN')}`
const titleCase = value => value.replaceAll('-', ' ').replace(/\b\w/g, char => char.toUpperCase())

function StatusBadge({ status }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold tracking-wide ${STATUS_STYLE[status] || STATUS_STYLE.booked}`}><i className="h-1.5 w-1.5 rounded-full bg-current"/>{titleCase(status)}</span>
}

function StatusStepper({ status }) {
  if (status === 'cancelled') return <div className="mt-5 flex items-center gap-3 rounded-xl border border-rose-400/15 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-300"><X size={15}/> This shipment was cancelled</div>
  const active = FLOW.indexOf(status)
  return <div className="mt-5 grid grid-cols-4">{FLOW.map((step, index) => <div className="relative flex flex-col items-center gap-2" key={step}><div className={`relative z-10 grid h-7 w-7 place-items-center rounded-full border ${index <= active ? 'border-blue-400 bg-blue-500 text-white' : 'border-white/10 bg-[#0b0f15] text-slate-600'}`}>{index < active ? <Check size={13}/> : <span className="text-[10px]">{index + 1}</span>}</div>{index < 3 && <span className={`absolute left-1/2 top-3.5 h-px w-full ${index < active ? 'bg-blue-500' : 'bg-white/10'}`}/>}<span className={`text-center text-[9px] sm:text-[10px] ${index <= active ? 'text-slate-300' : 'text-slate-600'}`}>{titleCase(step)}</span></div>)}</div>
}

function MetricCard({ label, value, change, icon: Icon, tone = 'blue' }) {
  const colors = { blue: 'bg-blue-500/10 text-blue-300', amber: 'bg-amber-400/10 text-amber-300', green: 'bg-emerald-400/10 text-emerald-300', violet: 'bg-violet-400/10 text-violet-300' }
  return <article className="rounded-2xl border border-white/[0.08] bg-[#0f131a] p-5 shadow-xl shadow-black/10"><div className="flex items-center justify-between"><span className="text-xs font-medium text-slate-400">{label}</span><span className={`grid h-9 w-9 place-items-center rounded-xl ${colors[tone]}`}><Icon size={17}/></span></div><div className="mt-4 flex items-end justify-between"><strong className="font-mono text-2xl font-semibold tracking-tight text-slate-100">{value}</strong>{change && <span className="mb-1 inline-flex items-center gap-1 text-[10px] text-emerald-300"><ArrowUpRight size={12}/>{change}</span>}</div></article>
}

function Toast({ toast, onDismiss }) {
  useEffect(() => { if (!toast) return; const timer = setTimeout(onDismiss, 3200); return () => clearTimeout(timer) }, [toast, onDismiss])
  if (!toast) return null
  return <div className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-xl ${toast.kind === 'error' ? 'border-rose-400/25 bg-rose-950/90 text-rose-100' : 'border-emerald-400/20 bg-[#0f211d]/95 text-emerald-100'}`}><span className="grid h-7 w-7 place-items-center rounded-lg bg-white/5">{toast.kind === 'error' ? <X size={14}/> : <Check size={14}/>}</span>{toast.message}</div>
}

export default function DemoWorkspace() {
  const [role, setRole] = useState('customer')
  const [view, setView] = useState('overview')
  const [customers] = useState(INITIAL_CUSTOMERS)
  const [hubs, setHubs] = useState(INITIAL_HUBS)
  const [parcels, setParcels] = useState(INITIAL_PARCELS)
  const [parcelVersions, setParcelVersions] = useState(Object.fromEntries(INITIAL_PARCELS.map(parcel => [parcel._id, { version: 1, updatedAt: '2025-08-16T09:30:00.000Z' }])))
  const [statusFilter, setStatusFilter] = useState('all')
  const [hubFilter, setHubFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [showBooking, setShowBooking] = useState(false)
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)
  const [conflictId, setConflictId] = useState('')
  const versionRef = useRef(parcelVersions)
  const currentCustomer = role === 'customer' ? customers[0] : customers.find(customer => customer.role === role)
  const hubById = useMemo(() => Object.fromEntries(hubs.map(hub => [hub._id, hub])), [hubs])
  const personalParcels = useMemo(() => parcels.filter(parcel => role !== 'customer' || parcel.customerId === currentCustomer?._id), [parcels, role, currentCustomer])
  const filteredParcels = useMemo(() => {
    const query = search.trim().toLowerCase()
    const source = role === 'customer' && query ? parcels : personalParcels
    return source.filter(parcel => (!query || `${parcel.trackingId} ${parcel.destinationCity} ${hubById[parcel.originHubId]?.city || ''}`.toLowerCase().includes(query)) && (statusFilter === 'all' || parcel.status === statusFilter) && (hubFilter === 'all' || parcel.originHubId === hubFilter))
  }, [parcels, personalParcels, role, search, statusFilter, hubFilter, hubById])
  const activeCount = parcels.filter(parcel => ['booked', 'in-transit', 'out-for-delivery'].includes(parcel.status)).length
  const revenue = parcels.filter(parcel => parcel.status !== 'cancelled').reduce((total, parcel) => total + parcel.charge, 0)
  const customerParcels = parcels.filter(parcel => parcel.customerId === currentCustomer?._id)
  useEffect(() => { const timer = setTimeout(() => setLoading(false), 650); return () => clearTimeout(timer) }, [])
  useEffect(() => { versionRef.current = parcelVersions }, [parcelVersions])
  const pushToast = (message, kind = 'success') => setToast({ message, kind, id: Date.now() })

  function updateParcelStatus(parcel, nextStatus) {
    const base = versionRef.current[parcel._id] || { version: 1, updatedAt: new Date().toISOString() }
    const expectedVersion = base.version
    if (conflictId === parcel._id) {
      setConflictId(''); pushToast('This parcel changed in another update. The latest state has been kept.', 'error'); return
    }
    setParcels(current => current.map(item => item._id === parcel._id ? { ...item, status: nextStatus } : item))
    const updatedAt = new Date().toISOString()
    const nextMeta = { version: expectedVersion + 1, updatedAt }
    versionRef.current = { ...versionRef.current, [parcel._id]: nextMeta }
    setParcelVersions(current => ({ ...current, [parcel._id]: nextMeta }))
    pushToast(`${parcel.trackingId} updated to ${titleCase(nextStatus)}.`)
  }
  function toggleHub(id) {
    setHubs(current => current.map(hub => hub._id === id ? { ...hub, isOperational: !hub.isOperational } : hub))
    const hub = hubs.find(item => item._id === id)
    pushToast(`${hub?.name} ${hub?.isOperational ? 'paused' : 'is back online'}.`)
  }
  function createParcel(payload) {
    const parcel = { _id: `par-${Date.now()}`, trackingId: `SP-${Date.now().toString().slice(-10)}`, customerId: currentCustomer._id, originHubId: payload.originHubId, destinationCity: payload.destinationCity.trim(), weightKg: Number(payload.weightKg), serviceType: payload.serviceType, charge: Math.round((50 + 20 * Number(payload.weightKg)) * (payload.serviceType === 'express' ? 1.5 : 1)), status: 'booked' }
    setParcels(current => [parcel, ...current]); const meta = { version: 1, updatedAt: new Date().toISOString() }; versionRef.current = { ...versionRef.current, [parcel._id]: meta }; setParcelVersions(current => ({ ...current, [parcel._id]: meta })); setShowBooking(false); setView('parcels'); pushToast(`Parcel booked · ${parcel.trackingId}`)
  }
  function selectRole(nextRole) { setRole(nextRole); setView('overview'); setSearch(''); setStatusFilter('all'); setHubFilter('all') }
  const navItems = NAV_ITEMS[role]

  return <div className="min-h-screen bg-[#07090d] font-sans text-slate-100 selection:bg-blue-500/30">
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#090c12]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-7">
        <div className="flex min-w-0 items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-500 text-sm font-black text-white shadow-lg shadow-blue-500/20"><Package size={18}/></div><div><div className="font-semibold tracking-tight text-white">SwiftParcel<span className="ml-2 rounded border border-blue-400/20 bg-blue-400/10 px-1.5 py-0.5 align-middle text-[9px] font-semibold uppercase tracking-[.14em] text-blue-300">Studio</span></div><div className="hidden text-[10px] text-slate-500 sm:block">Logistics command center</div></div></div>
        <div className="hidden items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 py-2 text-[11px] text-slate-500 lg:flex"><Command size={13}/><span>Demo workspace</span><span className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[9px]">LOCAL</span></div>
        <div className="flex items-center gap-3"><div className="hidden items-center gap-1 rounded-xl border border-white/[0.08] bg-[#0f131a] p-1 md:flex" aria-label="Switch demo role">{[['customer','Customer'],['agent','Agent'],['admin','Admin']].map(([key,label])=><button key={key} onClick={()=>selectRole(key)} className={`rounded-lg px-3 py-1.5 text-[11px] font-medium transition ${role===key?'bg-blue-500 text-white shadow-lg shadow-blue-900/40':'text-slate-400 hover:text-white'}`}>{label}</button>)}</div><Link className="demo-exit-link" to="/" aria-label="Back to SwiftParcel landing page"><ArrowLeft size={14}/><span>Back to site</span></Link><button className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-[#151b24] text-xs font-semibold text-blue-200" title={currentCustomer.name}>{currentCustomer.name.split(' ').map(part=>part[0]).join('')}</button></div>
      </div>
      <div className="flex gap-1 overflow-x-auto border-t border-white/[0.05] px-4 py-2 md:hidden">{[['customer','Customer'],['agent','Agent'],['admin','Admin']].map(([key,label])=><button key={key} onClick={()=>selectRole(key)} className={`shrink-0 rounded-lg px-3 py-1.5 text-[11px] ${role===key?'bg-blue-500 text-white':'text-slate-400'}`}>{label} view</button>)}</div>
    </header>
    <div className="mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="border-b border-white/[0.08] bg-[#090c12] p-3 lg:min-h-[calc(100vh-68px)] lg:border-b-0 lg:border-r lg:p-5">
        <div className="mb-3 hidden px-2 text-[9px] font-semibold uppercase tracking-[.18em] text-slate-600 lg:block">Workspace</div>
        <nav className="flex gap-1 overflow-x-auto lg:flex-col">{navItems.map(({key,label,icon:Icon})=><button key={key} onClick={()=>{setView(key);setSearch('')}} className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs transition ${view===key?'bg-blue-500/10 text-blue-300 ring-1 ring-inset ring-blue-400/15':'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'}`}><Icon size={16}/>{label}{key==='operations'&&<span className="ml-auto rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[9px] text-slate-400">{activeCount}</span>}</button>)}</nav>
        <div className="mt-8 hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-[#101b2b] to-[#0d1118] p-4 lg:block"><div className="mb-3 flex items-center gap-2 text-blue-300"><ShieldCheck size={16}/><span className="text-[10px] font-semibold uppercase tracking-wider">SwiftParcel protected</span></div><p className="mb-0 text-[10px] leading-5 text-slate-500">Role views are interactive previews powered by local demo data.</p></div>
        <div className="mt-5 hidden items-center justify-between px-2 text-[10px] text-slate-600 lg:flex"><span>Build 1.0.0</span><CircleHelp size={14}/></div>
      </aside>
      <main className="min-w-0 p-4 sm:p-7 lg:p-9">
        <div className="mx-auto max-w-[1240px]">
          <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.16em] text-blue-300"><span className="h-1.5 w-1.5 rounded-full bg-blue-400"/> SwiftParcel / {role}</div><h1 className="text-2xl font-semibold tracking-tight text-white sm:text-[30px]">{view==='book'?'Book a parcel':view==='operations'?'Parcel operations':view==='hubs'?'Hub directory':view==='parcels'?(role==='admin'?'Parcel directory':'My parcels'):'Good morning, '+currentCustomer.name.split(' ')[0]}</h1><p className="mt-2 text-xs text-slate-500 sm:text-sm">{view==='book'?'Create a shipment with clear, upfront pricing.':view==='operations'?'Keep every delivery moving safely through its next milestone.':view==='hubs'?'Manage hub availability across the network.':view==='parcels'?'Search, filter, and follow every shipment.':'Here’s the latest from your delivery network.'}</p></div>
            <div className="flex flex-wrap items-center gap-2"><label className="flex h-10 min-w-[220px] items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0f131a] px-3 text-slate-500 focus-within:border-blue-500/50 focus-within:ring-2 focus-within:ring-blue-500/10"><Search size={15}/><input value={search} onChange={e=>{setSearch(e.target.value);if(view==='overview')setView(role==='agent'?'operations':'parcels')}} placeholder="Track by ID or city…" className="w-full bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-600"/><kbd className="rounded border border-white/10 px-1 py-0.5 font-mono text-[9px]">/</kbd></label>{role==='customer'&&<button onClick={()=>setView('book')} className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-500 px-4 text-xs font-semibold text-white shadow-lg shadow-blue-900/30 transition hover:bg-blue-400"><Plus size={15}/> New parcel</button>}</div>
          </div>
          {loading ? <SkeletonGrid/> : <>
            {view==='overview'&&<Overview role={role} parcels={role==='customer'?customerParcels:parcels} hubs={hubs} activeCount={activeCount} revenue={revenue} hubById={hubById} onOpen={setView} onBook={()=>setView('book')} onToggleHub={toggleHub}/>}
            {view==='book'&&role==='customer'&&<BookingView hubs={hubs} onSubmit={createParcel}/>}
            {view==='parcels'&&<ParcelDirectory role={role} parcels={filteredParcels} hubById={hubById} statusFilter={statusFilter} setStatusFilter={setStatusFilter} statusStepper/>}
            {view==='operations'&&role==='agent'&&<OperationsView parcels={filteredParcels} hubs={hubs} hubById={hubById} statusFilter={statusFilter} setStatusFilter={setStatusFilter} hubFilter={hubFilter} setHubFilter={setHubFilter} onUpdate={updateParcelStatus} parcelVersions={parcelVersions} onSimulateConflict={setConflictId}/>}
            {view==='hubs'&&role==='admin'&&<HubDirectory hubs={hubs} onToggle={toggleHub}/>}
          </>}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4 text-[10px] text-slate-600"><span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400"/>All systems operational</span><span>Interactive demo · Data resets on refresh</span><span className="font-mono">IST · {new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</span></div>
        </div>
      </main>
    </div>
    {showBooking&&<BookingModal hubs={hubs} onClose={()=>setShowBooking(false)} onSubmit={createParcel}/>}
    <Toast toast={toast} onDismiss={()=>setToast(null)}/>
  </div>
}

function SkeletonGrid(){return <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{Array.from({length:4},(_,index)=><div key={index} className="animate-pulse rounded-2xl border border-white/[0.08] bg-[#0f131a] p-5"><div className="h-3 w-24 rounded bg-white/[0.07]"/><div className="mt-5 h-8 w-28 rounded bg-white/[0.07]"/><div className="mt-4 h-2 w-20 rounded bg-white/[0.05]"/></div>)}</div>}

function Overview({role,parcels,hubs,activeCount,revenue,hubById,onOpen,onBook,onToggleHub}){
  const delivered=parcels.filter(parcel=>parcel.status==='delivered').length
  if(role==='admin')return <><section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><MetricCard label="Total parcels" value={parcels.length} change="12.8%" icon={Package}/><MetricCard label="Active in transit" value={activeCount} icon={Activity} tone="amber"/><MetricCard label="Network revenue" value={money(revenue)} change="8.2%" icon={Wallet} tone="green"/><MetricCard label="Operational hubs" value={`${hubs.filter(h=>h.isOperational).length}/${hubs.length}`} icon={MapPin} tone="violet"/></section><div className="mt-6 grid gap-5 xl:grid-cols-[1.45fr_.8fr]"><ParcelDirectory role="admin" parcels={parcels.slice(0,4)} hubById={hubById} statusFilter="all" setStatusFilter={()=>{}}/><HubDirectory hubs={hubs.slice(0,3)} onToggle={onToggleHub} compact/></div></>
  return <><section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><MetricCard label={role==='agent'?'Active queue':'In progress'} value={role==='agent'?activeCount:parcels.filter(p=>['booked','in-transit','out-for-delivery'].includes(p.status)).length} change="Live" icon={Activity} tone="blue"/><MetricCard label="Delivered" value={delivered} icon={Check} tone="green"/><MetricCard label={role==='agent'?'Hubs on route':'Total shipments'} value={role==='agent'?hubs.filter(h=>h.isOperational).length:parcels.length} icon={MapPin} tone="violet"/><MetricCard label="Total spend" value={money(parcels.reduce((sum,p)=>sum+p.charge,0))} icon={CreditCard} tone="amber"/></section><div className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_.8fr]"><ParcelDirectory role={role} parcels={parcels.slice(0,4)} hubById={hubById} statusFilter="all" setStatusFilter={()=>{}} compact onSeeAll={()=>onOpen(role==='agent'?'operations':'parcels')}/><aside className="rounded-2xl border border-white/[0.08] bg-[#0f131a] p-5"><div className="flex items-center justify-between"><div><div className="text-sm font-semibold text-slate-100">Quick actions</div><div className="mt-1 text-[11px] text-slate-500">Everything you need, close by.</div></div><MoreHorizontal size={17} className="text-slate-600"/></div><button onClick={onBook} className="mt-5 flex w-full items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-left transition hover:border-blue-400/20 hover:bg-blue-500/[0.04]"><span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-500/10 text-blue-300"><Plus size={17}/></span><span className="flex-1"><b className="block text-xs text-slate-200">Book a parcel</b><small className="mt-1 block text-[10px] text-slate-500">Get an instant delivery estimate</small></span><ArrowRight size={15} className="text-slate-500"/></button><div className="mt-5 rounded-xl border border-white/[0.06] bg-gradient-to-br from-[#111d2d] to-[#11151c] p-4"><div className="mb-2 flex items-center gap-2 text-blue-300"><ShieldCheck size={15}/><span className="text-[10px] font-semibold uppercase tracking-wider">Your parcels, in view</span></div><p className="m-0 text-[11px] leading-5 text-slate-500">Follow each shipment through its four clear delivery milestones.</p></div></aside></div></>
}

function ParcelDirectory({role,parcels,hubById,statusFilter,setStatusFilter,statusStepper=false,compact=false,onSeeAll}){
  return <section className="min-w-0 rounded-2xl border border-white/[0.08] bg-[#0f131a] p-4 sm:p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><div className="text-sm font-semibold text-slate-100">{role==='admin'?'Parcel directory':role==='agent'?'Latest activity':'Recent shipments'}</div><div className="mt-1 text-[10px] text-slate-500">{role==='customer'?'Your delivery timeline':'Updates across the delivery network'}</div></div><div className="flex items-center gap-2">{!compact&&<select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} className="h-8 rounded-lg border border-white/[0.08] bg-[#0b0f15] px-2 text-[10px] text-slate-300 outline-none focus:border-blue-500/50"><option value="all">All statuses</option>{['booked','in-transit','out-for-delivery','delivered','cancelled'].map(status=><option key={status} value={status}>{titleCase(status)}</option>)}</select>}{onSeeAll&&<button onClick={onSeeAll} className="text-[10px] font-medium text-blue-300 hover:text-blue-200">View all <ArrowRight size={12} className="inline"/></button>}</div></div>
    <div className="divide-y divide-white/[0.06]">{parcels.length===0?<div className="py-12 text-center text-xs text-slate-500">No parcels match this view.</div>:parcels.map(parcel=><ParcelListItem key={parcel._id} parcel={parcel} hub={hubById[parcel.originHubId]} expanded={statusStepper}/>)}</div>
    {!compact&&<div className="mt-3 text-[10px] text-slate-600">Showing {parcels.length} shipment{parcels.length===1?'':'s'} <span className="float-right">Tracking IDs are exact Parcel.trackingId values</span></div>}
  </section>
}

function ParcelListItem({parcel,hub,expanded=false}){
  const [open,setOpen]=useState(false)
  return <article className="py-4 first:pt-1 last:pb-1"><button onClick={()=>setOpen(value=>!value)} className="flex w-full flex-wrap items-center gap-3 text-left"><span className="grid h-10 w-10 place-items-center rounded-xl border border-white/[0.06] bg-[#151b24] text-blue-300"><Package size={17}/></span><span className="min-w-0 flex-1"><span className="block truncate font-mono text-[11px] font-medium text-slate-200">{parcel.trackingId}</span><span className="mt-1 block text-[10px] text-slate-500">{hub?.city||'—'} <ArrowRight size={10} className="mx-1 inline"/> {parcel.destinationCity} · {parcel.weightKg} kg</span></span><span className="hidden min-w-[80px] text-right font-mono text-[11px] text-slate-300 sm:block">{money(parcel.charge)}</span><StatusBadge status={parcel.status}/><ChevronDown size={14} className={`text-slate-600 transition ${open?'rotate-180':''}`}/></button>{open&&<div className="ml-0 mt-3 rounded-xl border border-white/[0.06] bg-[#0b0f15] p-3 sm:ml-[52px]"><div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500"><span>Origin: <b className="text-slate-300">{hub?.name||'Hub unavailable'}</b></span><span className="font-mono">{parcel.serviceType.toUpperCase()} · {money(parcel.charge)}</span></div>{expanded&&<StatusStepper status={parcel.status}/>}</div>}</article>
}

function BookingView({hubs,onSubmit}){
  const [payload,setPayload]=useState({originHubId:hubs.find(h=>h.isOperational)?._id||'',destinationCity:'',weightKg:'',serviceType:'standard'})
  const [error,setError]=useState('')
  const operational=hubs.filter(h=>h.isOperational)
  const weight=Number(payload.weightKg)||0
  const base=50,weightFee=20*weight,multiplier=payload.serviceType==='express'?1.5:1
  const charge=Math.round((50+20*Number(payload.weightKg))*(payload.serviceType==='express'?1.5:1))
  function submit(event){event.preventDefault();if(!operational.some(h=>h._id===payload.originHubId)){setError('Select an operational origin hub.');return}if(!payload.destinationCity.trim()||weight<.1||weight>30){setError('Add a destination and a weight between 0.1 kg and 30 kg.');return}setError('');onSubmit(payload)}
  return <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]"><form onSubmit={submit} className="rounded-2xl border border-white/[0.08] bg-[#0f131a] p-5 sm:p-7"><div className="mb-6 flex items-start justify-between"><div><div className="text-sm font-semibold text-white">Shipment details</div><p className="mt-1 text-xs text-slate-500">Tell us where your parcel is going.</p></div><span className="rounded-lg border border-emerald-400/15 bg-emerald-400/[0.06] px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-emerald-300">Secure booking</span></div>{error&&<div className="mb-4 rounded-lg border border-rose-400/20 bg-rose-400/[0.07] px-3 py-2 text-xs text-rose-200">{error}</div>}<div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-2 text-[11px] font-medium text-slate-300 sm:col-span-2">Origin hub<select required value={payload.originHubId} onChange={e=>setPayload({...payload,originHubId:e.target.value})} className="h-11 rounded-xl border border-white/[0.09] bg-[#0a0d12] px-3 text-xs text-slate-200 outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/10">{operational.map(hub=><option key={hub._id} value={hub._id}>{hub.name} · {hub.city} {hub.pincode}</option>)}</select><span className="-mt-1 text-[10px] font-normal text-slate-600">Only operational hubs can accept parcels.</span></label><label className="grid gap-2 text-[11px] font-medium text-slate-300 sm:col-span-2">Destination city<input required value={payload.destinationCity} onChange={e=>setPayload({...payload,destinationCity:e.target.value})} placeholder="e.g. Mumbai" className="h-11 rounded-xl border border-white/[0.09] bg-[#0a0d12] px-3 text-xs text-slate-200 outline-none placeholder:text-slate-600 focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/10"/></label><label className="grid gap-2 text-[11px] font-medium text-slate-300">Weight (kg)<input type="number" min="0.1" max="30" step="0.1" required value={payload.weightKg} onChange={e=>setPayload({...payload,weightKg:e.target.value})} placeholder="2.0" className="h-11 rounded-xl border border-white/[0.09] bg-[#0a0d12] px-3 font-mono text-xs text-slate-200 outline-none placeholder:text-slate-600 focus:border-blue-500/60"/></label><label className="grid gap-2 text-[11px] font-medium text-slate-300">Service type<select value={payload.serviceType} onChange={e=>setPayload({...payload,serviceType:e.target.value})} className="h-11 rounded-xl border border-white/[0.09] bg-[#0a0d12] px-3 text-xs text-slate-200 outline-none focus:border-blue-500/60"><option value="standard">Standard</option><option value="express">Express</option></select></label></div><button className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-500 text-xs font-semibold text-white shadow-lg shadow-blue-900/30 transition hover:bg-blue-400">Confirm booking <ArrowRight size={15}/></button></form>
    <aside className="xl:sticky xl:top-24"><div className="rounded-2xl border border-blue-400/20 bg-gradient-to-br from-[#101b2c] to-[#0f131a] p-5 shadow-2xl shadow-blue-950/20"><div className="flex items-center justify-between"><div><div className="text-sm font-semibold text-slate-100">Price preview</div><div className="mt-1 text-[10px] text-slate-500">Updates as you type</div></div><div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-500/10 text-blue-300"><Wallet size={17}/></div></div><div className="my-5 flex items-baseline justify-between"><span className="text-[11px] text-slate-400">Estimated total</span><strong className="font-mono text-3xl font-semibold tracking-tight text-white">{money(charge)}</strong></div><div className="space-y-3 border-t border-white/[0.08] pt-4 text-[11px]"><div className="flex justify-between text-slate-400"><span>Base fare</span><span className="font-mono text-slate-200">₹50</span></div><div className="flex justify-between text-slate-400"><span>Weight · {weight||0} kg × ₹20</span><span className="font-mono text-slate-200">{money(weightFee)}</span></div><div className="flex justify-between text-slate-400"><span>Service multiplier</span><span className="font-mono text-slate-200">×{multiplier.toFixed(1)}</span></div><div className="flex justify-between border-t border-white/[0.07] pt-3 font-semibold text-slate-300"><span>Rounded total</span><span className="font-mono text-white">{money(charge)}</span></div></div><div className="mt-4 rounded-xl border border-white/[0.06] bg-black/20 px-3 py-2.5 text-[10px] leading-5 text-slate-500">{payload.serviceType==='express'?'Express service applies a 1.5× multiplier.':'Standard service with no multiplier.'} Final charge is calculated again by the server at booking.</div></div><div className="mt-3 flex items-center gap-2 px-2 text-[10px] text-slate-600"><ShieldCheck size={13} className="text-emerald-400"/> Transparent pricing, no hidden fees</div></aside></div>
}

function BookingModal({hubs,onClose,onSubmit}){return <div className="fixed inset-0 z-40 grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" onMouseDown={event=>{if(event.target===event.currentTarget)onClose()}}><div className="w-full max-w-4xl rounded-2xl border border-white/10 bg-[#0d1118] p-5 shadow-2xl sm:p-7"><div className="mb-5 flex items-center justify-between"><h2 className="m-0 text-lg font-semibold text-white">New parcel</h2><button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white/5"><X size={16}/></button></div><BookingView hubs={hubs} onSubmit={onSubmit}/></div></div>}

function OperationsView({parcels,hubs,hubById,statusFilter,setStatusFilter,hubFilter,setHubFilter,onUpdate,parcelVersions,onSimulateConflict}){
  const active=parcels.filter(parcel=>!['delivered','cancelled'].includes(parcel.status))
  return <><div className="mb-4 grid gap-3 sm:grid-cols-3"><MetricCard label="Active queue" value={active.length} icon={Truck}/><MetricCard label="Awaiting pickup" value={active.filter(p=>p.status==='booked').length} icon={Clock3} tone="amber"/><MetricCard label="Out for delivery" value={active.filter(p=>p.status==='out-for-delivery').length} icon={MapPin} tone="violet"/></div><section className="rounded-2xl border border-white/[0.08] bg-[#0f131a] p-4 sm:p-5"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><div className="text-sm font-semibold text-white">Active shipments</div><div className="mt-1 text-[10px] text-slate-500">Updates are optimistic and version checked.</div></div><div className="flex gap-2"><select value={hubFilter} onChange={e=>setHubFilter(e.target.value)} className="h-9 rounded-lg border border-white/[0.08] bg-[#0b0f15] px-2 text-[10px] text-slate-300"><option value="all">All hubs</option>{hubs.map(h=><option key={h._id} value={h._id}>{h.city}</option>)}</select><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} className="h-9 rounded-lg border border-white/[0.08] bg-[#0b0f15] px-2 text-[10px] text-slate-300"><option value="all">All statuses</option>{['booked','in-transit','out-for-delivery'].map(s=><option key={s} value={s}>{titleCase(s)}</option>)}</select></div></div><div className="space-y-3">{active.map(parcel=><AgentParcel key={parcel._id} parcel={parcel} hub={hubById[parcel.originHubId]} meta={parcelVersions[parcel._id]} onUpdate={onUpdate} onSimulateConflict={onSimulateConflict}/>)}</div>{active.length===0&&<div className="py-12 text-center text-xs text-slate-500">No active parcels match these filters.</div>}</section></>
}

function AgentParcel({parcel,hub,meta,onUpdate,onSimulateConflict}){
  const next=FLOW[FLOW.indexOf(parcel.status)+1]
  return <article className="rounded-xl border border-white/[0.07] bg-[#0b0f15] p-4"><div className="flex flex-wrap items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-500/10 text-blue-300"><Box size={16}/></span><div className="min-w-0 flex-1"><div className="truncate font-mono text-[11px] text-slate-100">{parcel.trackingId}</div><div className="mt-1 text-[10px] text-slate-500">{hub?.city} → {parcel.destinationCity} · {parcel.weightKg} kg · v{meta?.version||1}</div></div><StatusBadge status={parcel.status}/>{next&&<button onClick={()=>onUpdate(parcel,next)} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-blue-500 px-3 text-[10px] font-semibold text-white hover:bg-blue-400">Mark {titleCase(next)} <ArrowRight size={12}/></button>}{!['delivered','cancelled'].includes(parcel.status)&&<button onClick={()=>onUpdate(parcel,'cancelled')} className="h-8 rounded-lg border border-rose-400/15 px-2.5 text-[10px] text-rose-300 hover:bg-rose-400/10">Cancel</button>}</div><StatusStepper status={parcel.status}/><div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3 text-[9px] text-slate-600"><span>Last updated {meta?.updatedAt?new Date(meta.updatedAt).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):'just now'}</span><button onClick={()=>onSimulateConflict(parcel._id)} className="text-slate-500 hover:text-amber-300">Simulate stale update</button></div></article>
}

function HubDirectory({hubs,onToggle,compact=false}){
  return <section className="rounded-2xl border border-white/[0.08] bg-[#0f131a] p-4 sm:p-5"><div className="mb-4 flex items-center justify-between"><div><div className="text-sm font-semibold text-slate-100">Hub network</div><div className="mt-1 text-[10px] text-slate-500">Fast reads <span className="mx-1 text-emerald-300">·</span> Edge Cached • &lt;12ms</div></div><span className="rounded-lg border border-emerald-400/15 bg-emerald-400/[0.06] px-2 py-1 font-mono text-[9px] text-emerald-300">HIT</span></div><div className="divide-y divide-white/[0.06]">{hubs.map(hub=><div key={hub._id} className="flex items-center gap-3 py-3 first:pt-1"><span className={`grid h-9 w-9 place-items-center rounded-lg ${hub.isOperational?'bg-blue-500/10 text-blue-300':'bg-slate-500/10 text-slate-500'}`}><MapPin size={15}/></span><div className="min-w-0 flex-1"><div className="truncate text-xs font-medium text-slate-200">{hub.name}</div><div className="mt-1 font-mono text-[9px] text-slate-600">{hub.city} · {hub.pincode}</div></div>{!compact&&<button role="switch" aria-checked={hub.isOperational} onClick={()=>onToggle(hub._id)} className={`relative h-5 w-9 rounded-full transition ${hub.isOperational?'bg-emerald-500':'bg-slate-700'}`}><span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${hub.isOperational?'left-[18px]':'left-0.5'}`}/></button>}<span className={`hidden text-[9px] sm:block ${hub.isOperational?'text-emerald-300':'text-slate-500'}`}>{hub.isOperational?'Operational':'Paused'}</span></div>)}</div></section>
}
