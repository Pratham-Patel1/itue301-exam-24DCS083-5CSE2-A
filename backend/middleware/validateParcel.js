export default function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body
  const errors = []
  if (typeof destinationCity !== 'string' || !destinationCity.trim()) errors.push('Destination city is required.')
  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg)) errors.push('Weight must be a number.')
  if (!['standard', 'express'].includes(serviceType)) errors.push('Service type must be standard or express.')
  if (errors.length) return res.status(400).json({ success: false, message: 'Invalid parcel details.', errors })
  next()
}
