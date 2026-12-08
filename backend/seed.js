import 'dotenv/config'
import mongoose from 'mongoose'
import Hub from './models/Hub.js'
await mongoose.connect(process.env.MONGO_URI)
await Hub.deleteMany({})
await Hub.insertMany([
  { name: 'Surat Central', city: 'Surat', pincode: '395003', isOperational: true },
  { name: 'Ahmedabad Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: false },
])
console.log('Seeded three SwiftParcel hubs.')
await mongoose.disconnect()
