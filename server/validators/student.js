import { z } from 'zod'

const phoneRegex = /^[+\d][\d\s-]{9,14}$/

export const createStudentSchema = z.object({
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
})

export const updateStudentSchema = createStudentSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  })

export const studentIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid student id'),
})

const emptyToUndefined = (value) => (value === '' ? undefined : value)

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
})
