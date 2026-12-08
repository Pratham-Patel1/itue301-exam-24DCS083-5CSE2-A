import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export default function NavBar() {
  const { token, role, customer, logout } = useAuth()
  return <header className="topbar"><Link className="brand" to="/"><span className="brand-mark">S</span> SwiftParcel</Link>
    <nav aria-label="Main navigation">{token ? <>
      <NavLink to="/book">Book parcel</NavLink><NavLink to="/my-parcels">My parcels</NavLink>
      {role === 'agent' && <NavLink to="/agent">Agent panel</NavLink>}
      <span className="nav-user">{customer?.name} · {role}</span><button className="link-button" onClick={logout}>Log out</button>
    </> : <NavLink to="/">Log in</NavLink>}</nav>
  </header>
}
