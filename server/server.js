import { env } from './config/env.js'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import mongoose from 'mongoose'
import connectDB from './config/db.js'
import notFound from './middleware/notFound.js'
import errorHandler from './middleware/errorHandler.js'
import routes from './routes/index.js'

const app = express()

if (env.NODE_ENV === 'production') {
  app.set('trust proxy', 1)
}

app.use(helmet())
app.use(
  cors({
    origin: env.CLIENT_URL,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)
app.use(express.json({ limit: '10kb' }))

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' })
})

app.use('/api', routes)

app.use(notFound)
app.use(errorHandler)

const start = async () => {
  await connectDB()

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
