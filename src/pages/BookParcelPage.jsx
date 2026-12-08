import { useMemo, useState } from 'react'

const hubs = [{ id: 'surat', name: 'Surat Central', city: 'Surat' }, { id: 'ahmedabad', name: 'Ahmedabad Hub', city: 'Ahmedabad' }, { id: 'vadodara', name: 'Vadodara Hub', city: 'Vadodara' }]
export default function BookParcelPage() {
  const [originHub, setOriginHub] = useState('surat'); const [destinationCity, setDestinationCity] = useState('')
  const [weightKg, setWeightKg] = useState(''); const [serviceType, setServiceType] = useState('standard')
  const estimate = useMemo(() => { const weight = Number(weightKg) || 0; return Math.round((50 + 20 * weight) * (serviceType === 'express' ? 1.5 : 1)) }, [weightKg, serviceType])
  function submit(event) { event.preventDefault(); window.alert('Booking form is ready. Task 4 will connect parcel booking to the API.') }
  return <section className="content-grid"><div><span className="eyebrow">NEW SHIPMENT</span><h1>Book a parcel</h1><p className="muted">Enter the delivery details to see your estimated charge.</p><form className="panel form-panel" onSubmit={submit}>
    <label>Origin hub<select required value={originHub} onChange={e => setOriginHub(e.target.value)}>{hubs.map(hub => <option key={hub.id} value={hub.id}>{hub.name} · {hub.city}</option>)}</select></label>
    <label>Destination city<input required value={destinationCity} onChange={e => setDestinationCity(e.target.value)} placeholder="e.g. Mumbai" /></label>
    <div className="form-row"><label>Weight (kg)<input type="number" min="0.1" max="100" step="0.1" required value={weightKg} onChange={e => setWeightKg(e.target.value)} placeholder="2" /></label><label>Service type<select value={serviceType} onChange={e => setServiceType(e.target.value)}><option value="standard">Standard</option><option value="express">Express</option></select></label></div>
    <div className="estimate"><span>Estimated charge</span><strong>₹{estimate}</strong><small>₹50 base + ₹20 per kg{serviceType === 'express' ? ' × 1.5 express rate' : ''}</small></div>
    <button className="button button-primary">Continue to booking</button>
  </form></div><aside className="side-note"><span className="note-icon">↗</span><h3>Simple, clear pricing</h3><p>Standard delivery starts at ₹50 plus ₹20 for each kilogram. Express delivery is 1.5× the standard charge.</p></aside></section>
}
