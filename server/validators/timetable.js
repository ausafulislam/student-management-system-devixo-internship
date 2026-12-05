import { z } from 'zod'
import { DAYS_OF_WEEK } from '../models/Timetable.js'

const emptyToUndefined = (value) => (value === '' ? undefined : value)
const objectIdRegex = /^[0-9a-fA-F]{24}$/
const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/

export const createTimetableSchema = z
  .object({
    class: z.string().regex(objectIdRegex, 'Valid class is required'),
    dayOfWeek: z.enum(DAYS_OF_WEEK),
    startTime: z
      .string()
      .regex(timeRegex, 'Start time must be in HH:MM 24-hour format'),
    endTime: z
      .string()
      .regex(timeRegex, 'End time must be in HH:MM 24-hour format'),
    subject: z
      .string()
      .trim()
      .min(2, 'Subject must be at least 2 characters')
      .max(100, 'Subject must be at most 100 characters'),
    teacher: z
      .string()
      .trim()
      .min(2, 'Teacher must be at least 2 characters')
      .max(60, 'Teacher must be at most 60 characters'),
    room: z.preprocess(
      emptyToUndefined,
      z.string().trim().max(40, 'Room must be at most 40 characters').optional()
    ),
  })
  .refine((data) => data.endTime > data.startTime, {
    message: 'End time must be after start time',
    path: ['endTime'],
  })

export const updateTimetableSchema = z
  .object({
    class: z.string().regex(objectIdRegex, 'Invalid class id').optional(),
    dayOfWeek: z.enum(DAYS_OF_WEEK).optional(),
    startTime: z
      .string()
      .regex(timeRegex, 'Start time must be in HH:MM 24-hour format')
      .optional(),
    endTime: z
      .string()
      .regex(timeRegex, 'End time must be in HH:MM 24-hour format')
      .optional(),
    subject: z
      .string()
      .trim()
      .min(2, 'Subject must be at least 2 characters')
      .max(100, 'Subject must be at most 100 characters')
      .optional(),
    teacher: z
      .string()
      .trim()
      .min(2, 'Teacher must be at least 2 characters')
      .max(60, 'Teacher must be at most 60 characters')
      .optional(),
    room: z.string().trim().max(40, 'Room must be at most 40 characters').optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  })

export const timetableIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid timetable entry id'),
})

export const listTimetableQuerySchema = z.object({
  classId: z.preprocess(
    emptyToUndefined,
    z.string().regex(objectIdRegex, 'Invalid class id').optional()
  ),
  dayOfWeek: z.preprocess(
    emptyToUndefined,
    z.enum(DAYS_OF_WEEK).optional()
  ),
})
