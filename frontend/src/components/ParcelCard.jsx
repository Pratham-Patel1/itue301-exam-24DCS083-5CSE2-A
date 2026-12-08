const statusColors = { booked: 'blue', 'in-transit': 'orange', 'out-for-delivery': 'purple', delivered: 'green', cancelled: 'grey' }

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return <article className="parcel-card"><div className="parcel-card-top"><span className="tracking">{trackingId}</span><span className={`status-pill ${statusColors[status] || 'grey'}`}>{status}</span></div>
    <h3>{destinationCity}</h3><p>{weightKg} kg · {serviceType}{serviceType === 'express' && <span className="express-tag">EXPRESS</span>}</p>
    <div className="parcel-card-bottom"><strong>₹{charge}</strong>{status === 'booked' && <button className="button button-quiet" onClick={() => onCancel?.(trackingId)}>Cancel</button>}</div>
  </article>
}
