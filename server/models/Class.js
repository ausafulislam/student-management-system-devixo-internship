import mongoose from 'mongoose'

const classSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Class code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [30, 'Class code must be at most 30 characters'],
    },
    name: {
      type: String,
      required: [true, 'Class name is required'],
      trim: true,
      minlength: [2, 'Class name must be at least 2 characters'],
      maxlength: [80, 'Class name must be at most 80 characters'],
    },
    course: {
      type: String,
      required: [true, 'Course is required'],
      trim: true,
      maxlength: [100, 'Course must be at most 100 characters'],
    },
    section: {
      type: String,
      trim: true,
      default: 'A',
      maxlength: [20, 'Section must be at most 20 characters'],
    },
    semester: {
      type: String,
      trim: true,
      maxlength: [40, 'Semester must be at most 40 characters'],
    },
    academicYear: {
      type: String,
      trim: true,
      maxlength: [20, 'Academic year must be at most 20 characters'],
    },
    teacher: {
      type: String,
      trim: true,
      maxlength: [60, 'Teacher name must be at most 60 characters'],
    },
    room: {
      type: String,
      trim: true,
      maxlength: [40, 'Room must be at most 40 characters'],
    },
    capacity: {
      type: Number,
      min: [1, 'Capacity must be at least 1'],
      max: [500, 'Capacity must be at most 500'],
      default: 40,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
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

classSchema.index({ course: 1 })
classSchema.index({ status: 1 })
classSchema.index({ name: 1 })

const Class = mongoose.model('Class', classSchema)

export default Class
