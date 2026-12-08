import jwt from 'jsonwebtoken'
export function authGuard(req, res, next) {
  const token = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1]
  if (!token) return res.status(401).json({ success: false, message: 'Authentication required.' })
  try { const payload = jwt.verify(token, process.env.JWT_SECRET); req.user = { id: payload.id, role: payload.role }; next() }
  catch { return res.status(401).json({ success: false, message: 'Invalid or expired token.' }) }
}
export const authorize = (...roles) => (req, res, next) => roles.includes(req.user?.role) ? next() : res.status(403).json({ success: false, message: 'You do not have permission to perform this action.' })
