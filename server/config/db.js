import mongoose from 'mongoose'
import { env } from './env.js'

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(env.MONGODB_URL, {
      serverSelectionTimeoutMS: 10000,
    })

    console.log(`MongoDB connected: ${connection.connection.host}`)
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`)
    process.exit(1)
  }
}

export default connectDB
