import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { env } from './config/env.js'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import notFound from './middleware/notFound.js'
import errorHandler from './middleware/errorHandler.js'
import routes from './routes/index.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const clientDistPath = path.resolve(__dirname, '../client/dist')

const app = express()

if (env.NODE_ENV === 'production') {
  app.set('trust proxy', 1)
}

app.use(
  helmet({
    contentSecurityPolicy: false,
    frameguard: false,
    crossOriginResourcePolicy: false,
    crossOriginOpenerPolicy: false,
  })
)
app.use(
  cors({
    origin: env.CLIENT_URL || true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)
app.use(express.json({ limit: '10kb' }))

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' })
})

app.use('/api', routes)

if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath))
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(clientDistPath, 'index.html'))
    }
    return next()
  })
}

app.use(notFound)

app.use((err, req, res, next) => {
  const msg = err?.message || ''
  if (
    err?.name === 'MongooseError' ||
    err?.name === 'MongoNetworkError' ||
    err?.name === 'MongoServerSelectionError' ||
    msg.includes('buffering timed out') ||
    msg.includes('Client must be connected')
  ) {
    console.warn('[AI Studio] Database offline — returning mock empty response')
    if (req.method === 'GET') {
      return res.json(req.path.endsWith('s') || req.path.endsWith('s/') ? [] : {})
    }
    return res.status(503).json({
      error: 'Service temporarily unavailable (database offline)',
      message: 'Service temporarily unavailable (database offline)',
    })
  }
  return next(err)
})

app.use(errorHandler)

export default app
