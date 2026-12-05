import mongoose from 'mongoose'
import { env } from './env.js'

mongoose.set('bufferCommands', false)

let cached = global.__educloudMongoose

if (!cached) {
  cached = global.__educloudMongoose = { connection: null, promise: null }
}

const connectDB = async () => {
  if (cached.connection) {
    return cached.connection
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(env.MONGODB_URL, {
      serverSelectionTimeoutMS: 2000,
      bufferCommands: false,
    })
  }

  try {
    cached.connection = await cached.promise
    console.log(`MongoDB connected: ${cached.connection.connection.host}`)
    return cached.connection
  } catch (error) {
    cached.promise = null
    console.warn(`MongoDB not connected - some features may not work (${error.message})`)
    return null
  }
}

export default connectDB
