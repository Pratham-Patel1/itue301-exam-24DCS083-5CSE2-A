import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

const statusColors = { booked: 'blue', 'in-transit': 'orange', 'out-for-delivery': 'purple', delivered: 'green', cancelled: 'grey' }
const progressStatuses = ['booked', 'in-transit', 'out-for-delivery', 'delivered']

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, updatedAt, cancelling = false, onCancel }) {
  const [copied, setCopied] = useState(false)
  const progress = progressStatuses.indexOf(status)
  async function copyTrackingId() { try { await navigator.clipboard.writeText(trackingId); setCopied(true); setTimeout(() => setCopied(false), 1600) } catch { setCopied(false) } }
  return <article className="parcel-card"><div className="parcel-card-top"><span className="tracking parcel-card-tracking">{trackingId}<button type="button" className="copy-id-button" title="Copy tracking ID" aria-label={`Copy ${trackingId}`} onClick={copyTrackingId}>{copied?<Check size={13}/>:<Copy size={13}/>}</button></span><span className={`status-pill ${statusColors[status] || 'grey'}`}>{status}</span></div>
    <h3>{destinationCity}</h3><p>{weightKg} kg · {serviceType}{serviceType === 'express' && <span className="express-tag">EXPRESS</span>}</p>
    {progress >= 0 && <div className="parcel-progress" aria-label={`Delivery progress ${progress + 1} of 4`}><div className="parcel-progress-track"><span style={{ width: `${((progress + 1) / progressStatuses.length) * 100}%` }}/></div><small>{status === 'delivered' ? 'Delivered' : `${progress + 1} of 4 delivery steps`}</small></div>}
    {copied&&<small className="copied-feedback">Tracking ID copied</small>}
    <div className="parcel-card-bottom"><div><strong>₹{charge}</strong>{updatedAt && <small className="parcel-updated">Updated {new Date(updatedAt).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})}</small>}</div>{status === 'booked' && <button className="button button-quiet" disabled={cancelling} onClick={() => onCancel?.(trackingId)}>{cancelling?'Cancelling…':'Cancel'}</button>}</div>
  </article>
}
