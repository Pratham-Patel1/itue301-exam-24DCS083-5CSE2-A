import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'
import PublicTracking from '../components/PublicTracking.jsx'

function ParcelIllustration() {
  return <svg className="hero-illustration" viewBox="0 0 620 440" role="img" aria-label="SwiftParcel delivery route connecting hubs">
    <defs><linearGradient id="parcelGlow" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#82d5ff"/><stop offset="1" stopColor="#4b8df8"/></linearGradient><filter id="softShadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="18" stdDeviation="15" floodColor="#0b2450" floodOpacity=".22"/></filter></defs>
    <circle cx="316" cy="218" r="174" fill="#173b73" opacity=".48"/><circle cx="316" cy="218" r="130" fill="#fff" opacity=".035"/>
    <path d="M102 291C180 291 181 149 279 149s95 157 194 157 77-113 110-113" fill="none" stroke="#82d5ff" strokeWidth="3" strokeDasharray="7 10" opacity=".8"/>
    <g filter="url(#softShadow)" transform="translate(198 109)"><path d="m118 0 110 58v127l-110 61L8 185V58z" fill="url(#parcelGlow)"/><path d="m8 58 110 61 110-61M118 119v127" fill="none" stroke="#eaf8ff" strokeWidth="5" opacity=".8"/><path d="m69 32 111 60" stroke="#fff" strokeWidth="13" opacity=".88"/><path d="M151 78v49" stroke="#fff" strokeWidth="13" opacity=".88"/></g>
    <g transform="translate(62 258)"><circle r="34" fill="#fff" opacity=".1"/><circle r="19" fill="#75d6bd"/><circle r="7" fill="#0d294f"/></g>
    <g transform="translate(538 193)"><circle r="34" fill="#fff" opacity=".1"/><circle r="19" fill="#75d6bd"/><path d="M-7 0h14M0-7v14" stroke="#0d294f" strokeWidth="3" strokeLinecap="round"/></g>
    <g transform="translate(427 345)"><rect x="-100" y="-26" width="200" height="52" rx="15" fill="#fff"/><circle cx="-75" r="6" fill="#30ad84"/><text x="-60" y="5" fill="#18365f" fontSize="13" fontFamily="sans-serif" fontWeight="700">Every miles matter</text></g>
    <g transform="translate(95 81)"><rect x="-17" y="-17" width="34" height="34" rx="11" fill="#fff"/><path d="M-7 0h14M0-7v14" stroke="#347ddd" strokeWidth="3" strokeLinecap="round"/></g>
  </svg>
}

export default function LandingPage() {
  const { token, role } = useAuth()
  if (token) return <Navigate to={role === 'agent' ? '/agent' : '/book'} replace />
  return <div className="landing-page">
    <section className="hero-section"><div className="hero-copy"><div className="hero-kicker"><span className="live-dot"/> DELIVERING ACROSS GUJARAT</div><h1>Send with care.<br/><span>Track with confidence.</span></h1><p>From the first scan to the front door, SwiftParcel keeps every delivery clear, reliable, and right on schedule.</p><div className="hero-actions"><Link className="button button-mint" to="/signup">Book your first parcel <span>↗</span></Link><Link className="hero-secondary" to="/login">Already have an account? <strong>Sign in</strong></Link></div><div className="hero-proof"><span className="proof-avatars"><i>SP</i><i>✓</i><i>↗</i></span><span>Local hubs. Real updates.<br/><b>One less thing to worry about.</b></span></div></div><div className="hero-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><ParcelIllustration/><div className="floating-note note-pickup"><span>↗</span><div><b>Pickup booked</b><small>Ready for its journey</small></div></div><div className="floating-note note-delivery"><span>✓</span><div><b>Every stop, visible</b><small>Follow each status update</small></div></div></div><div className="hero-bottom-line"><span>BUILT FOR THE WAY YOUR CITY MOVES</span><span>01 / 03</span></div></section>
    <section className="landing-track-section"><PublicTracking compact/></section>
    <section className="benefits-section"><div className="benefits-heading"><div><span className="eyebrow">THE SWIFTPARCEL DIFFERENCE</span><h2>Delivery that feels<br/>a little more certain.</h2></div><p>Simple booking, transparent pricing, and a clear view of what happens next.</p></div><div className="benefit-grid"><article className="benefit-card"><span className="benefit-number">01</span><div className="benefit-icon">⌖</div><h3>Close to home</h3><p>Choose an operational local hub to get your parcel moving with the people who know your city.</p></article><article className="benefit-card"><span className="benefit-number">02</span><div className="benefit-icon">◎</div><h3>Know where it is</h3><p>See delivery status updates in one place, from booking through the final delivery.</p></article><article className="benefit-card"><span className="benefit-number">03</span><div className="benefit-icon">₹</div><h3>Clear before you send</h3><p>See your estimated charge as you enter parcel weight and choose standard or express.</p></article></div></section>
    <section className="landing-cta"><div><span className="eyebrow">YOUR NEXT DELIVERY STARTS HERE</span><h2>Ready when you are.</h2><p>Create an account to book and follow your SwiftParcel deliveries.</p></div><Link className="button button-primary" to="/signup">Get started <span>→</span></Link></section>
    <footer className="landing-footer"><span>© SwiftParcel</span><span>Thoughtful delivery, from hub to home.</span><Link to="/login">Sign in</Link></footer>
  </div>
}
