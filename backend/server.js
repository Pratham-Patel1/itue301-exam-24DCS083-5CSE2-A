import 'dotenv/config'
import 'express-async-errors'
import dns from 'node:dns'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import Hub from './models/Hub.js'
import './listeners/notificationListener.js'
import api from './routes/api.js'
import requestLogger from './middleware/requestLogger.js'
import { notFound, errorHandler } from './middleware/errors.js'
const app = express()
app.use(requestLogger)
app.use(cors({ exposedHeaders: ['X-Cache'] }))
app.use(express.json())
app.get('/health', (req, res) => res.json({ success: true, message: 'SwiftParcel API is healthy.' }))
app.use('/api/v1', api)
app.use(notFound)
app.use(errorHandler)
const port = process.env.PORT || 5000
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in backend/.env')
// Some Windows DNS resolvers refuse SRV queries used by mongodb+srv URIs.
dns.setServers(['1.1.1.1', '8.8.8.8'])
await mongoose.connect(process.env.MONGO_URI)

// Make a fresh database immediately usable while preserving any existing hubs.
if (await Hub.countDocuments() === 0) {
  await Hub.insertMany([
    { name: 'Surat Central', city: 'Surat', pincode: '395003', isOperational: true },
    { name: 'Ahmedabad Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: false },
  ])
  console.log('Added sample hubs: Surat Central, Ahmedabad Hub, and Vadodara Hub.')
}

app.listen(port, () => console.log(`SwiftParcel API listening on http://localhost:${port}`))
