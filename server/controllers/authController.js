import User from '../models/User.js'
import Student from '../models/Student.js'
import generateToken from '../utils/generateToken.js'
import ApiError from '../utils/ApiError.js'
import { toStudentUsername } from '../utils/studentUsername.js'

const login = async (req, res) => {
  const payload = req.validated.body

  if (payload.role === 'admin') {
    const user = await User.findOne({ email: payload.email }).select('+password')

    if (!user || user.role !== 'admin') {
      throw new ApiError(401, 'Invalid email or password')
    }

    const isPasswordValid = await user.comparePassword(payload.password)

    if (!isPasswordValid) {
      throw new ApiError(401, 'Invalid email or password')
    }

    const token = generateToken(user)
    return res.status(200).json({ token, user: user.toJSON(), student: null })
  }

  const username = toStudentUsername(payload.studentId)
  const user = await User.findOne({ username }).select('+password')

  if (!user || user.role !== 'student') {
    throw new ApiError(401, 'Invalid Student ID or password')
  }

  if (!user.passwordSet) {
    throw new ApiError(
      403,
      'Your account password has not been set yet. Please contact an administrator.'
    )
  }

  const isPasswordValid = await user.comparePassword(payload.password)

  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid Student ID or password')
  }

  const student = user.student
    ? await Student.findById(user.student).lean()
    : await Student.findOne({ user: user._id }).lean()

  const token = generateToken(user)

  return res.status(200).json({
    token,
    user: user.toJSON(),
    student: student || null,
  })
}

const me = async (req, res) => {
  let student = null

  if (req.user.role === 'student') {
    student = req.user.student
      ? await Student.findById(req.user.student).lean()
      : await Student.findOne({ user: req.user._id }).lean()
  }

  res.status(200).json({ user: req.user, student })
}

export { login, me }
