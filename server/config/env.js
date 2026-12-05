import 'dotenv/config'

const required = [
  'NODE_ENV',
  'PORT',
  'MONGODB_URL',
  'JWT_SECRET',
  'JWT_EXPIRES_IN',
  'CLIENT_URL',
]

const missing = required.filter((key) => !process.env[key])

if (missing.length > 0) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`)
  process.exit(1)
}

if (!['development', 'production', 'test'].includes(process.env.NODE_ENV)) {
  console.error('NODE_ENV must be development, production, or test')
  process.exit(1)
}

const port = Number(process.env.PORT)

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('PORT must be a valid port number')
  process.exit(1)
}

if (
  !process.env.MONGODB_URL.startsWith('mongodb://') &&
  !process.env.MONGODB_URL.startsWith('mongodb+srv://')
) {
  console.error('MONGODB_URL must start with mongodb:// or mongodb+srv://')
  process.exit(1)
}

if (process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET must be at least 32 characters')
  process.exit(1)
}

try {
  new URL(process.env.CLIENT_URL)
} catch {
  console.error('CLIENT_URL must be a valid URL')
  process.exit(1)
}

export const env = Object.freeze({
  NODE_ENV: process.env.NODE_ENV,
  PORT: port,
  MONGODB_URL: process.env.MONGODB_URL,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,
  CLIENT_URL: process.env.CLIENT_URL,
})
