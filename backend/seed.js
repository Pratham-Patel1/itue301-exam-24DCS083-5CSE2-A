import 'dotenv/config'
import mongoose from 'mongoose'
import Hub from './models/Hub.js'
await mongoose.connect(process.env.MONGO_URI)
const hubs = [
  { name: 'Surat Central', city: 'Surat', pincode: '395003', isOperational: true },
  { name: 'Ahmedabad Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: false },
]

// Upsert only the sample hubs. Keep any custom hubs already in the database.
for (const hub of hubs) {
  await Hub.updateOne({ pincode: hub.pincode }, { $set: hub }, { upsert: true })
}

console.log('Sample hubs are ready. Surat and Ahmedabad are operational; Vadodara is unavailable.')
await mongoose.disconnect()
