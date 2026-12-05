import connectDB from '../config/db.js'
import app from '../app.js'

export default async function handler(req, res) {
  const path = req.url.split('?')[0]

  if (path === '/api/health') {
    return app(req, res)
  }

  try {
    await connectDB()
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`)
    res.statusCode = 500
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ message: 'Internal server error' }))
    return
  }

  return app(req, res)
}
