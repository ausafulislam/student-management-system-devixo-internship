import User from '../models/User.js'
import generateToken from '../utils/generateToken.js'
import ApiError from '../utils/ApiError.js'

const register = async (req, res) => {
  const { name, email, password } = req.validated.body

  const existingUser = await User.findOne({ email })

  if (existingUser) {
    throw new ApiError(409, 'Email already exists')
  }

  const user = await User.create({
    name,
    email,
    password,
  })

  const token = generateToken(user)

  res.status(201).json({ token, user: user.toJSON() })
}

const login = async (req, res) => {
  const { email, password } = req.validated.body

  const user = await User.findOne({ email }).select('+password')

  if (!user) {
    throw new ApiError(401, 'Invalid email or password')
  }

  const isPasswordValid = await user.comparePassword(password)

  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password')
  }

  const token = generateToken(user)

  res.status(200).json({ token, user: user.toJSON() })
}

const me = async (req, res) => {
  res.status(200).json({ user: req.user })
}

export { register, login, me }
