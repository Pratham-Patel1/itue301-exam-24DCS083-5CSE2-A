import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import Customer from '../models/Customer.js'
import Hub from '../models/Hub.js'
import Parcel from '../models/Parcel.js'
import NodeCache from 'node-cache'
import { parcelEvents } from '../events/parcelEvents.js'
import { authGuard, authorize } from '../middleware/auth.js'
import validateParcel from '../middleware/validateParcel.js'
const router = Router()
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 })

router.post('/auth/register', async (req, res) => {
  const { name, email, password, phone = '' } = req.body
  if (!name || !email || !password || password.length < 8) return res.status(400).json({ success: false, message: 'Name, valid email, and password (at least 8 characters) are required.' })
  const customer = await Customer.create({ name, email, password: await bcrypt.hash(password, 12), phone, role: 'customer' })
  res.status(201).json({ success: true, customer: { id: customer.id, name: customer.name, email: customer.email, role: customer.role } })
})
router.post('/auth/login', async (req, res) => {
  const customer = await Customer.findOne({ email: String(req.body.email || '').toLowerCase() }).select('+password')
  if (!customer || !await bcrypt.compare(req.body.password || '', customer.password)) return res.status(401).json({ success: false, message: 'Email or password is incorrect.' })
  const token = jwt.sign({ id: customer.id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' })
  res.json({ success: true, token, customer: { id: customer.id, name: customer.name, email: customer.email, role: customer.role } })
})
router.get('/hubs', async (req, res) => {
  const cachedHubs = cache.get('hubs:all')
  if (cachedHubs) { res.set('X-Cache', 'HIT'); return res.json({ success: true, hubs: cachedHubs }) }
  const hubs = await Hub.find().sort({ city: 1 }).lean()
  cache.set('hubs:all', hubs)
  res.set('X-Cache', 'MISS').json({ success: true, hubs })
})
router.get('/parcels/track/:trackingId', async (req, res) => {
  const parcel = await Parcel.findOne({ trackingId: req.params.trackingId })
    .select('trackingId originHubId destinationCity weightKg serviceType charge status updatedAt')
    .populate('originHubId', 'name city')
  if (!parcel) return res.status(404).json({ success: false, message: 'No parcel was found with that tracking ID.' })
  res.json({ success: true, parcel })
})
router.get('/parcels/active', authGuard, authorize('agent'), async (req, res) => {
  const parcels = await Parcel.find({ status: { $in: ['booked', 'in-transit', 'out-for-delivery'] } })
    .populate('originHubId', 'name city').sort({ updatedAt: 1 })
  res.json({ success: true, parcels })
})
router.patch('/hubs/:id', authGuard, authorize('agent'), async (req, res) => {
  if (typeof req.body.isOperational !== 'boolean') return res.status(400).json({ success: false, message: 'isOperational must be a boolean.' })
  const hub = await Hub.findByIdAndUpdate(req.params.id, { isOperational: req.body.isOperational }, { new: true, runValidators: true })
  if (!hub) return res.status(404).json({ success: false, message: 'Hub not found.' })
  cache.del('hubs:all')
  res.json({ success: true, hub })
})
router.post('/parcels', authGuard, authorize('customer'), validateParcel, async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body
  const hub = await Hub.findOne({ _id: originHubId, isOperational: true })
  if (!hub) return res.status(400).json({ success: false, message: 'Choose an operational origin hub.' })
  const charge = Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1))
  const parcel = await Parcel.create({ trackingId: `SP${Date.now()}${Math.floor(100 + Math.random() * 900)}`, customerId: req.user.id, originHubId, destinationCity, weightKg, serviceType, charge })
  const customer = await Customer.findById(req.user.id).select('email').lean()
  parcelEvents.emit('parcel-booked', { trackingId: parcel.trackingId, destinationCity: parcel.destinationCity, customerEmail: customer?.email || 'unknown' })
  res.status(201).json({ success: true, parcel })
})
router.get('/parcels/my', authGuard, authorize('customer'), async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id }).populate('originHubId', 'name city').sort({ createdAt: -1 })
  res.json({ success: true, parcels })
})
router.patch('/parcels/:id/cancel', authGuard, async (req, res) => {
  const parcel = await Parcel.findOne({ _id: req.params.id, customerId: req.user.id })
  if (!parcel) return res.status(403).json({ success: false, message: 'You can only cancel your own parcels.' })
  if (parcel.status !== 'booked') return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled.' })
  parcel.status = 'cancelled'; await parcel.save(); res.json({ success: true, parcel })
})
router.patch('/parcels/:id/status', authGuard, authorize('agent'), async (req, res) => {
  const flow = ['booked', 'in-transit', 'out-for-delivery', 'delivered']
  if (!flow.includes(req.body.status)) return res.status(400).json({ success: false, message: 'Invalid next delivery status.' })
  const current = await Parcel.findById(req.params.id)
  if (!current) return res.status(404).json({ success: false, message: 'Parcel not found.' })
  if (req.body.expectedUpdatedAt) {
    const expectedDate = new Date(req.body.expectedUpdatedAt)
    if (Number.isNaN(expectedDate.getTime())) return res.status(400).json({ success: false, message: 'expectedUpdatedAt must be a valid timestamp.' })
    if (expectedDate.getTime() !== current.updatedAt.getTime()) return res.status(409).json({ success: false, message: 'This parcel was updated by another agent. Refresh to continue.' })
  }
  if (flow.indexOf(req.body.status) !== flow.indexOf(current.status) + 1) return res.status(400).json({ success: false, message: 'Status must advance exactly one step.' })
  const filter = { _id: current._id, status: current.status }
  if (req.body.expectedUpdatedAt) {
    filter.updatedAt = new Date(req.body.expectedUpdatedAt)
  }
  const parcel = await Parcel.findOneAndUpdate(filter, { $set: { status: req.body.status } }, { new: true, runValidators: true })
  if (!parcel) return res.status(409).json({ success: false, message: 'This parcel was updated by another agent. Refresh to continue.' })
  res.json({ success: true, parcel })
})
export default router
