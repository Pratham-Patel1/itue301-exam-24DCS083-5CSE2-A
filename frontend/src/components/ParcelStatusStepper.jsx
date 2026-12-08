const STEPS = ['booked', 'in-transit', 'out-for-delivery', 'delivered']

export default function ParcelStatusStepper({ status }) {
  if (status === 'cancelled') return <div className="track-cancelled"><span>×</span><div><strong>Shipment cancelled</strong><small>This parcel is no longer moving through the delivery network.</small></div></div>
  const activeIndex = STEPS.indexOf(status)
  return <ol className="track-stepper" aria-label={`Parcel status: ${status}`}>
    {STEPS.map((step, index) => <li className={index <= activeIndex ? 'complete' : ''} key={step}>
      <span className="step-dot">{index < activeIndex ? '✓' : index + 1}</span><span className="step-name">{step.replaceAll('-', ' ')}</span>
    </li>)}
  </ol>
}
