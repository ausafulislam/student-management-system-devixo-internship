import mongoose from 'mongoose'
import { env } from './config/env.js'
import connectDB from './config/db.js'
import app from './app.js'

const start = async () => {
  try {
    await connectDB()
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`)
    process.exit(1)
  }

  const server = app.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`)
  })

  server.on('error', (error) => {
    console.error(`Server failed to start: ${error.message}`)
    process.exit(1)
  })

  let shuttingDown = false

  const shutdown = (signal) => {
    if (shuttingDown) {
      return
    }

    shuttingDown = true
    console.log(`${signal} received, shutting down`)

    server.close(async () => {
      try {
        await mongoose.connection.close()
        process.exit(0)
      } catch (error) {
        console.error(`Shutdown failed: ${error.message}`)
        process.exit(1)
      }
    })

    setTimeout(() => process.exit(1), 10000).unref()
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT', () => shutdown('SIGINT'))
}

process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error.stack || error.message)
  process.exit(1)
})

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error.stack || error.message)
  process.exit(1)
})

start()
