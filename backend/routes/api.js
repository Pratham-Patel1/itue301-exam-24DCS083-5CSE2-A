import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import Customer from '../models/Customer.js'
import Hub from '../models/Hub.js'
import Parcel from '../models/Parcel.js'
import { authGuard, authorize } from '../middleware/auth.js'
import validateParcel from '../middleware/validateParcel.js'
const router = Router()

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
router.get('/hubs', async (req, res) => res.json({ success: true, hubs: await Hub.find().sort({ city: 1 }) }))
router.patch('/hubs/:id', authGuard, authorize('agent'), async (req, res) => {
  const hub = await Hub.findByIdAndUpdate(req.params.id, { isOperational: Boolean(req.body.isOperational) }, { new: true, runValidators: true })
  if (!hub) return res.status(404).json({ success: false, message: 'Hub not found.' })
  res.json({ success: true, hub })
})
router.post('/parcels', authGuard, authorize('customer'), validateParcel, async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body
  const hub = await Hub.findOne({ _id: originHubId, isOperational: true })
  if (!hub) return res.status(400).json({ success: false, message: 'Choose an operational origin hub.' })
  const charge = Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1))
  const parcel = await Parcel.create({ trackingId: `SP${Date.now()}${Math.floor(100 + Math.random() * 900)}`, customerId: req.user.id, originHubId, destinationCity, weightKg, serviceType, charge })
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
  const parcel = await Parcel.findById(req.params.id)
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found.' })
  if (flow.indexOf(req.body.status) !== flow.indexOf(parcel.status) + 1) return res.status(400).json({ success: false, message: 'Status must advance exactly one step.' })
  parcel.status = req.body.status; await parcel.save(); res.json({ success: true, parcel })
})
export default router
