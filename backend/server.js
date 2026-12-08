import 'dotenv/config'
import 'express-async-errors'
import dns from 'node:dns'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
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
app.listen(port, () => console.log(`SwiftParcel API listening on http://localhost:${port}`))
