import 'dotenv/config'

const nodeEnv = ['development', 'production', 'test'].includes(process.env.NODE_ENV)
  ? process.env.NODE_ENV
  : 'development'

const rawPort = Number(process.env.PORT || 3000)
const port = Number.isInteger(rawPort) && rawPort >= 1 && rawPort <= 65535 ? rawPort : 3000

const mongoUrl =
  process.env.MONGODB_URL &&
  (process.env.MONGODB_URL.startsWith('mongodb://') ||
    process.env.MONGODB_URL.startsWith('mongodb+srv://'))
    ? process.env.MONGODB_URL
    : 'mongodb://127.0.0.1:27017/educloud'

const jwtSecret =
  process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 32
    ? process.env.JWT_SECRET
    : 'ai-studio-dev-fallback-jwt-secret-key-32-chars'

const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d'

let clientUrl = `http://localhost:${port}`
if (process.env.CLIENT_URL) {
  try {
    new URL(process.env.CLIENT_URL)
    clientUrl = process.env.CLIENT_URL
  } catch {
    console.warn('Invalid CLIENT_URL provided - falling back to localhost')
  }
}

export const env = Object.freeze({
  NODE_ENV: nodeEnv,
  PORT: port,
  MONGODB_URL: mongoUrl,
  JWT_SECRET: jwtSecret,
  JWT_EXPIRES_IN: jwtExpiresIn,
  CLIENT_URL: clientUrl,
})
