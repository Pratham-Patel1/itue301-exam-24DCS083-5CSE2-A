import ParcelCard from '../components/ParcelCard.jsx'
const sampleParcels = [{ trackingId: 'SP-240816-1032', destinationCity: 'Ahmedabad', weightKg: 2, serviceType: 'express', status: 'in-transit', charge: 135 }, { trackingId: 'SP-240810-0871', destinationCity: 'Vadodara', weightKg: 1.5, serviceType: 'standard', status: 'delivered', charge: 80 }]
export default function MyParcelsPage() {
  function onCancel(id) { window.alert(`Cancellation for ${id} will connect to the API in Task 4.`) }
  return <section><span className="eyebrow">YOUR SHIPMENTS</span><h1>My parcels</h1><p className="muted">Track the latest status of your deliveries.</p><div className="parcel-list">{sampleParcels.map(parcel => <ParcelCard key={parcel.trackingId} {...parcel} onCancel={onCancel} />)}</div></section>
}
