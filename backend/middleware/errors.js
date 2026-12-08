export function notFound(req, res) { res.status(404).json({ success: false, message: `Route ${req.method} ${req.originalUrl} was not found.` }) }
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err)
  if (err.name === 'ValidationError') return res.status(400).json({ success: false, message: 'Validation failed.', errors: Object.values(err.errors).map(item => item.message) })
  if (err.code === 11000) return res.status(409).json({ success: false, message: `${Object.keys(err.keyValue || {})[0] || 'Value'} already exists.` })
  if (err.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid identifier.' })
  console.error(err); return res.status(500).json({ success: false, message: 'An unexpected server error occurred.' })
}
