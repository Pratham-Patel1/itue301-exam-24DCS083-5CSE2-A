import { createContext, useContext, useMemo, useState } from 'react'

const AuthContext = createContext(null)
const STORAGE_KEY = 'swiftparcel-session'

function readSession() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {} } catch { return {} }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)
  // Task 1 uses a local demo sign-in. Task 2 will connect this to the JWT API.
  function login({ name, email, role = 'customer' }) {
    const next = { customer: { name: name || email.split('@')[0], email }, role, token: `demo-${Date.now()}` }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setSession(next)
  }
  function logout() { localStorage.removeItem(STORAGE_KEY); setSession({}) }
  const value = useMemo(() => ({ ...session, login, logout }), [session])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
