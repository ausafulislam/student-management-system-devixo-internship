import { z } from 'zod'
import { normalizeStudentId } from '../utils/studentUsername.js'

const adminLoginSchema = z.object({
  role: z.literal('admin'),
  email: z.string().trim().toLowerCase().email('Email is invalid'),
  password: z.string().min(1, 'Password is required'),
})

const studentLoginSchema = z.object({
  role: z.literal('student'),
  studentId: z
    .string()
    .trim()
    .min(1, 'Student ID is required')
    .transform((val) => normalizeStudentId(val)),
  password: z.string().min(1, 'Password is required'),
})

const discriminatedLoginSchema = z.discriminatedUnion('role', [
  adminLoginSchema,
  studentLoginSchema,
])

export const loginSchema = z.preprocess((value) => {
  if (value && typeof value === 'object' && !value.role) {
    return {
      ...value,
      role: value.studentId ? 'student' : 'admin',
    }
  }
  return value
}, discriminatedLoginSchema)
