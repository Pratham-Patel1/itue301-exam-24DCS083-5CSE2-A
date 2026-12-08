import { parcelEvents } from '../events/parcelEvents.js'

// Simulates an external SMS provider. Failures are contained so they never
// affect the booking response or crash the API process.
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
  const started = new Date().toISOString()
  console.log(`[NOTIFY] start ${started} trackingId=${trackingId} destination=${destinationCity} email=${customerEmail}`)
  try {
    await new Promise(resolve => setTimeout(resolve, 2000))
    console.log(`[NOTIFY] done ${new Date().toISOString()} trackingId=${trackingId}`)
  } catch (error) {
    console.error(`[NOTIFY] failed ${new Date().toISOString()} trackingId=${trackingId}`, error)
  }
})
