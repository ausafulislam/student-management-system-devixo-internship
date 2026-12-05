import mongoose from 'mongoose'
import { env } from './config/env.js'
import connectDB from './config/db.js'
import app from './app.js'

const start = async () => {
  try {
    await connectDB()
  } catch (error) {
    console.warn(`MongoDB not connected - some features may not work (${error.message})`)
  }

  const server = app.listen(env.PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${env.PORT}`)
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
        if (mongoose.connection.readyState !== 0) {
          await mongoose.connection.close()
        }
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
  console.error('Unhandled rejection:', error?.stack || error?.message || error)
})

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error?.stack || error?.message || error)
})

start()
