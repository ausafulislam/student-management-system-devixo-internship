import crypto from 'node:crypto'
import User from '../models/User.js'
import { toStudentUsername } from './studentUsername.js'

const PASSWORD_ALPHABET =
  'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%'

export function generateRandomPassword(length = 12) {
  const bytes = crypto.randomBytes(length)
  let result = ''
  for (let i = 0; i < length; i++) {
    result += PASSWORD_ALPHABET[bytes[i] % PASSWORD_ALPHABET.length]
  }
  return result
}

export function generateUnusablePassword() {
  return `locked-${crypto.randomBytes(24).toString('hex')}`
}

export async function createLinkedStudentAccount({ student, password }) {
  const username = toStudentUsername(student.studentId)
  const hasPassword = typeof password === 'string' && password.length >= 8

  const user = await User.create({
    name: student.name,
    username,
    role: 'student',
    student: student._id,
    password: hasPassword ? password : generateUnusablePassword(),
    passwordSet: hasPassword,
    tokenVersion: 0,
  })

  student.user = user._id
  await student.save()

  return {
    user,
    plainPassword: hasPassword ? password : null,
  }
}

export async function setStudentAccountCredentials({ student, password }) {
  const username = toStudentUsername(student.studentId)
  const plainPassword =
    typeof password === 'string' && password.length >= 8
      ? password
      : generateRandomPassword(12)

  let user = student.user
    ? await User.findById(student.user)
    : await User.findOne({ student: student._id })

  if (!user) {
    user = new User({
      name: student.name,
      username,
      role: 'student',
      student: student._id,
      password: plainPassword,
      passwordSet: true,
      tokenVersion: 0,
    })
  } else {
    user.name = student.name
    user.username = username
    user.role = 'student'
    user.student = student._id
    user.password = plainPassword
    user.passwordSet = true
    user.tokenVersion = (user.tokenVersion || 0) + 1
  }

  await user.save()

  if (!student.user || student.user.toString() !== user._id.toString()) {
    student.user = user._id
    await student.save()
  }

  return {
    user,
    plainPassword,
  }
}
