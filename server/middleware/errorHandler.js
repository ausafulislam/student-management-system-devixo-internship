import { env } from '../config/env.js'

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err)
  }

  let statusCode = err.statusCode || 500
  let message = err.message || 'Server error'

  if (err.name === 'ValidationError') {
    statusCode = 400
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(', ')
  } else if (err.name === 'CastError') {
    statusCode = 400
    message = 'Invalid identifier'
  } else if (err.code === 11000) {
    statusCode = 409
    const field = Object.keys(err.keyValue || {})[0]
    message = field ? `${field} already exists` : 'Duplicate value'
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401
    message = 'Invalid token'
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401
    message = 'Token expired'
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400
    message = 'Invalid JSON'
  } else if (err.type === 'entity.too.large') {
    statusCode = 413
    message = 'Payload too large'
  }

  if (statusCode >= 500) {
    console.error(err.stack)
  }

  const responseMessage =
    statusCode >= 500 && env.NODE_ENV === 'production' ? 'Server error' : message

  res.status(statusCode).json({ message: responseMessage })
}

export default errorHandler
