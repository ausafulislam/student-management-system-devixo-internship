import { z } from 'zod'

const emptyToUndefined = (value) => (value === '' ? undefined : value)
const objectIdRegex = /^[0-9a-fA-F]{24}$/
const codeRegex = /^[A-Z0-9][A-Z0-9-]{1,29}$/

export const createClassSchema = z.object({
  code: z
    .string()
    .trim()
    .transform((val) => val.toUpperCase())
    .refine((val) => codeRegex.test(val), {
      message: 'Class code must be 2 to 30 uppercase letters, digits, or hyphens',
    }),
  name: z
    .string()
    .trim()
    .min(2, 'Class name must be at least 2 characters')
    .max(80, 'Class name must be at most 80 characters'),
  course: z
    .string()
    .trim()
    .min(1, 'Course is required')
    .max(100, 'Course must be at most 100 characters'),
  section: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(20, 'Section must be at most 20 characters').default('A')
  ),
  semester: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(40, 'Semester must be at most 40 characters').optional()
  ),
  academicYear: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(20, 'Academic year must be at most 20 characters').optional()
  ),
  teacher: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(60, 'Teacher must be at most 60 characters').optional()
  ),
  room: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(40, 'Room must be at most 40 characters').optional()
  ),
  capacity: z.coerce
    .number()
    .int()
    .min(1, 'Capacity must be at least 1')
    .max(500, 'Capacity must be at most 500')
    .default(40),
  status: z.enum(['active', 'inactive']).default('active'),
})

export const updateClassSchema = z
  .object({
    code: z
      .string()
      .trim()
      .transform((val) => val.toUpperCase())
      .refine((val) => codeRegex.test(val), {
        message: 'Class code must be 2 to 30 uppercase letters, digits, or hyphens',
      })
      .optional(),
    name: z
      .string()
      .trim()
      .min(2, 'Class name must be at least 2 characters')
      .max(80, 'Class name must be at most 80 characters')
      .optional(),
    course: z
      .string()
      .trim()
      .min(1, 'Course is required')
      .max(100, 'Course must be at most 100 characters')
      .optional(),
    section: z.string().trim().max(20, 'Section must be at most 20 characters').optional(),
    semester: z.string().trim().max(40, 'Semester must be at most 40 characters').optional(),
    academicYear: z.string().trim().max(20, 'Academic year must be at most 20 characters').optional(),
    teacher: z.string().trim().max(60, 'Teacher must be at most 60 characters').optional(),
    room: z.string().trim().max(40, 'Room must be at most 40 characters').optional(),
    capacity: z.coerce
      .number()
      .int()
      .min(1, 'Capacity must be at least 1')
      .max(500, 'Capacity must be at most 500')
      .optional(),
    status: z.enum(['active', 'inactive']).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  })

export const classIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid class id'),
})

export const classStudentParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid class id'),
  studentId: z.string().regex(objectIdRegex, 'Invalid student id'),
})

export const assignStudentSchema = z.object({
  studentId: z.string().regex(objectIdRegex, 'Invalid student id'),
})

export const listClassesQuerySchema = z.object({
  search: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(100).optional()
  ),
  course: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(100).optional()
  ),
  status: z.preprocess(
    emptyToUndefined,
    z.enum(['active', 'inactive']).optional()
  ),
})
