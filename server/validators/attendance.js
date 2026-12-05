import { z } from 'zod'
import { ATTENDANCE_STATUSES } from '../models/Attendance.js'

const emptyToUndefined = (value) => (value === '' ? undefined : value)
const objectIdRegex = /^[0-9a-fA-F]{24}$/
const dateRegex = /^\d{4}-\d{2}-\d{2}$/

export const sheetQuerySchema = z.object({
  classId: z.string().regex(objectIdRegex, 'Valid class is required'),
  date: z
    .string()
    .regex(dateRegex, 'Date must be in YYYY-MM-DD format')
    .default(() => new Date().toISOString().slice(0, 10)),
})

export const markAttendanceSchema = z.object({
  classId: z.string().regex(objectIdRegex, 'Valid class is required'),
  date: z.string().regex(dateRegex, 'Date must be in YYYY-MM-DD format'),
  records: z
    .array(
      z.object({
        studentId: z.string().regex(objectIdRegex, 'Valid student id is required'),
        status: z.enum(ATTENDANCE_STATUSES),
        remarks: z.preprocess(
          emptyToUndefined,
          z.string().trim().max(200, 'Remarks must be at most 200 characters').optional()
        ),
      })
    )
    .min(1, 'At least one student attendance record is required'),
})

export const summaryQuerySchema = z.object({
  classId: z.preprocess(
    emptyToUndefined,
    z.string().regex(objectIdRegex, 'Invalid class id').optional()
  ),
  from: z.preprocess(
    emptyToUndefined,
    z.string().regex(dateRegex, 'From date must be YYYY-MM-DD').optional()
  ),
  to: z.preprocess(
    emptyToUndefined,
    z.string().regex(dateRegex, 'To date must be YYYY-MM-DD').optional()
  ),
})
