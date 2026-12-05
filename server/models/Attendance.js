import mongoose from 'mongoose'

export const ATTENDANCE_STATUSES = ['present', 'absent', 'late', 'leave']

const attendanceSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: true,
    },
    date: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
    },
    status: {
      type: String,
      enum: ATTENDANCE_STATUSES,
      required: true,
    },
    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: [200, 'Remarks must be at most 200 characters'],
    },
  },
  {
    timestamps: true,
  }
)

attendanceSchema.index({ student: 1, class: 1, date: 1 }, { unique: true })
attendanceSchema.index({ class: 1, date: 1 })
attendanceSchema.index({ student: 1, date: -1 })

const Attendance = mongoose.model('Attendance', attendanceSchema)

export default Attendance
