import mongoose from 'mongoose'

export const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/

const timetableSchema = new mongoose.Schema(
  {
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: [true, 'Class is required'],
    },
    dayOfWeek: {
      type: String,
      enum: DAYS_OF_WEEK,
      required: [true, 'Day of week is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      match: [timeRegex, 'Start time must be in HH:MM 24-hour format'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      match: [timeRegex, 'End time must be in HH:MM 24-hour format'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: [100, 'Subject must be at most 100 characters'],
    },
    teacher: {
      type: String,
      required: [true, 'Teacher is required'],
      trim: true,
      maxlength: [60, 'Teacher must be at most 60 characters'],
    },
    room: {
      type: String,
      trim: true,
      maxlength: [40, 'Room must be at most 40 characters'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

timetableSchema.index({ class: 1, dayOfWeek: 1, startTime: 1 })
timetableSchema.index({ room: 1, dayOfWeek: 1, startTime: 1 })

const Timetable = mongoose.model('Timetable', timetableSchema)

export default Timetable
