import mongoose from 'mongoose'

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [60, 'Name must be at most 60 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email is invalid'],
    },
    course: {
      type: String,
      required: [true, 'Course is required'],
      trim: true,
      maxlength: [100, 'Course must be at most 100 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      trim: true,
      match: [
        /^[+\d][\d\s-]{9,14}$/,
        'Phone must be 10 to 15 characters using digits, spaces, +, or -',
      ],
    },
    address: {
      type: String,
      trim: true,
      maxlength: [200, 'Address must be at most 200 characters'],
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      default: null,
    },
    guardianName: {
      type: String,
      trim: true,
      maxlength: [60, 'Guardian name must be at most 60 characters'],
    },
    guardianPhone: {
      type: String,
      trim: true,
      match: [
        /^[+\d][\d\s-]{9,14}$/,
        'Guardian phone must be 10 to 15 characters using digits, spaces, +, or -',
      ],
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
    },
    enrollmentDate: {
      type: Date,
      default: Date.now,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      unique: true,
      sparse: true,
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

studentSchema.index({ name: 1 })
studentSchema.index({ course: 1 })
studentSchema.index({ status: 1 })
studentSchema.index({ class: 1 })
studentSchema.index({ createdAt: -1 })

const Student = mongoose.model('Student', studentSchema)

export default Student
