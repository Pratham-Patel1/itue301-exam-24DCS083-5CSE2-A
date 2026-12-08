import mongoose from 'mongoose'
const customerSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  password: { type: String, required: true, select: false, minlength: 8 },
  phone: { type: String, trim: true, default: '' },
  role: { type: String, enum: ['customer', 'agent', 'admin'], default: 'customer' },
}, { timestamps: true })
export default mongoose.model('Customer', customerSchema)
