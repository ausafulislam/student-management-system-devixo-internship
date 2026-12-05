import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import User from '../models/User.js'
import ApiError from '../utils/ApiError.js'

const auth = async (req, res, next) => {
  const header = req.headers.authorization

  if (!header || !header.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required')
  }

  const token = header.slice(7)

  let decoded

  try {
    decoded = jwt.verify(token, env.JWT_SECRET)
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Token expired')
    }

    throw new ApiError(401, 'Invalid token')
  }

  if (!decoded.id || !decoded.role) {
    throw new ApiError(401, 'Invalid token')
  }

  const user = await User.findById(decoded.id).select('-password')

  if (!user) {
    throw new ApiError(401, 'Authentication required')
  }

  if ((decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
    throw new ApiError(401, 'Session expired. Please sign in again.')
  }

  req.user = user
  next()
}

export default auth
