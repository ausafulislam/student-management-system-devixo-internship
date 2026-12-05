import { z } from 'zod'
import { normalizeStudentId } from '../utils/studentUsername.js'

const phoneRegex = /^[+\d][\d\s-]{9,14}$/
const studentIdRegex = /^[A-Z0-9][A-Z0-9-]{2,29}$/
const objectIdRegex = /^[0-9a-fA-F]{24}$/
const emptyToUndefined = (value) => (value === '' ? undefined : value)
const emptyToNull = (value) => (value === '' || value === null ? null : value)

const optionalDate = z.preprocess(
  emptyToNull,
  z.coerce.date({ message: 'Invalid date value' }).nullable().optional()
)

export const createStudentSchema = z.object({
  studentId: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .transform((val) => normalizeStudentId(val))
      .refine((val) => studentIdRegex.test(val), {
        message: 'Student ID must be 3 to 30 uppercase letters, digits, or hyphens',
      })
      .optional()
  ),
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(60, 'Name must be at most 60 characters'),
  email: z.string().trim().toLowerCase().email('Email is invalid'),
  course: z
    .string()
    .trim()
    .min(1, 'Course is required')
    .max(100, 'Course must be at most 100 characters'),
  phone: z
    .string()
    .trim()
    .regex(
      phoneRegex,
      'Phone must be 10 to 15 characters using digits, spaces, +, or -'
    ),
  address: z
    .string()
    .trim()
    .max(200, 'Address must be at most 200 characters')
    .optional(),
  status: z.enum(['active', 'inactive']).optional(),
  class: z.preprocess(
    emptyToNull,
    z.string().regex(objectIdRegex, 'Invalid class id').nullable().optional()
  ),
  guardianName: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(60, 'Guardian name must be at most 60 characters').optional()
  ),
  guardianPhone: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .regex(
        phoneRegex,
        'Guardian phone must be 10 to 15 characters using digits, spaces, +, or -'
      )
      .optional()
  ),
  dateOfBirth: optionalDate,
  gender: z.preprocess(
    emptyToUndefined,
    z.enum(['male', 'female', 'other']).optional()
  ),
  enrollmentDate: optionalDate,
  password: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be at most 128 characters')
      .optional()
  ),
})

export const updateStudentSchema = z
  .object({
    studentId: z.preprocess(
      emptyToUndefined,
      z
        .string()
        .trim()
        .transform((val) => normalizeStudentId(val))
        .refine((val) => studentIdRegex.test(val), {
          message:
            'Student ID must be 3 to 30 uppercase letters, digits, or hyphens',
        })
        .optional()
    ),
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(60, 'Name must be at most 60 characters')
      .optional(),
    email: z.string().trim().toLowerCase().email('Email is invalid').optional(),
    course: z
      .string()
      .trim()
      .min(1, 'Course is required')
      .max(100, 'Course must be at most 100 characters')
      .optional(),
    phone: z
      .string()
      .trim()
      .regex(
        phoneRegex,
        'Phone must be 10 to 15 characters using digits, spaces, +, or -'
      )
      .optional(),
    address: z
      .string()
      .trim()
      .max(200, 'Address must be at most 200 characters')
      .optional(),
    status: z.enum(['active', 'inactive']).optional(),
    class: z.preprocess(
      emptyToNull,
      z.string().regex(objectIdRegex, 'Invalid class id').nullable().optional()
    ),
    guardianName: z.preprocess(
      emptyToUndefined,
      z.string().trim().max(60, 'Guardian name must be at most 60 characters').optional()
    ),
    guardianPhone: z.preprocess(
      emptyToUndefined,
      z
        .string()
        .trim()
        .regex(
          phoneRegex,
          'Guardian phone must be 10 to 15 characters using digits, spaces, +, or -'
        )
        .optional()
    ),
    dateOfBirth: optionalDate,
    gender: z.preprocess(
      emptyToUndefined,
      z.enum(['male', 'female', 'other']).optional()
    ),
    enrollmentDate: optionalDate,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  })

export const resetCredentialsSchema = z.object({
  password: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be at most 128 characters')
      .optional()
  ),
})

export const studentIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid student id'),
})

export const listStudentsQuerySchema = z.object({
  search: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .max(100, 'Search must be at most 100 characters')
      .optional()
  ),
  page: z.coerce.number().int().min(1, 'Page must be at least 1').default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, 'Limit must be at least 1')
    .max(100, 'Limit must be at most 100')
    .default(10),
  course: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .max(100, 'Course must be at most 100 characters')
      .optional()
  ),
  status: z.preprocess(
    emptyToUndefined,
    z.enum(['active', 'inactive']).optional()
  ),
  classId: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(40).optional()
  ),
})
