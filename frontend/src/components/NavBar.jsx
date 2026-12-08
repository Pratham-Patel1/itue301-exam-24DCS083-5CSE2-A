import { Link, NavLink } from 'react-router-dom'
import { ChevronDown, LogOut, PackageCheck } from 'lucide-react'
import { useAuth } from '../state/AuthContext.jsx'

export default function NavBar() {
  const { token, role, customer, logout } = useAuth()
  const initials = customer?.name?.split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase() || 'SP'
  return <header className="topbar"><div className="topbar-inner">
    <Link className="brand" to="/"><span className="brand-mark"><PackageCheck size={19}/></span><span className="brand-copy">SwiftParcel<small>DELIVERY, IN MOTION</small></span></Link>
    <nav aria-label="Main navigation">{token ? <>
      <div className="member-nav"><NavLink to="/book">Book parcel</NavLink><NavLink to="/my-parcels">My parcels</NavLink>{role === 'agent' && <NavLink to="/agent">Agent panel</NavLink>}</div>
      <div className="account-cluster"><div className="account-avatar">{initials}</div><div className="account-copy"><strong>{customer?.name || 'SwiftParcel user'}</strong><span>{role}</span></div><ChevronDown size={14} className="account-chevron"/><span className="account-divider"/><button className="link-button" onClick={logout}><LogOut size={15}/><span>Log out</span></button></div>
    </> : <div className="guest-nav"><NavLink to="/workspace">Live demo</NavLink><NavLink to="/login">Sign in</NavLink><NavLink className="nav-signup" to="/signup">Create account <span>↗</span></NavLink></div>}</nav>
  </div>
  </header>
}
