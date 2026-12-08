import { EventEmitter } from 'node:events'

class ParcelEvents extends EventEmitter {}

export const parcelEvents = new ParcelEvents()
