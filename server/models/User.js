import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [60, 'Name must be at most 60 characters'],
    },
    email: {
      type: String,
      required: [
        function () {
          return this.role === 'admin'
        },
        'Email is required for admin accounts',
      ],
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email is invalid'],
    },
    username: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    password: {
      type: String,
      required: [
        function () {
          return this.role === 'admin'
        },
        'Password is required for admin accounts',
      ],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['admin', 'student'],
      default: 'student',
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      unique: true,
      sparse: true,
    },
    passwordSet: {
      type: Boolean,
      default: false,
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
)

userSchema.pre('save', async function () {
  if (this.role === 'admin' && this.isNew && this.password) {
    this.passwordSet = true
  }

  if (!this.isModified('password') || !this.password) {
    return
  }

  this.password = await bcrypt.hash(this.password, 10)
})

userSchema.methods.comparePassword = function (candidatePassword) {
  if (!this.password || !candidatePassword) {
    return Promise.resolve(false)
  }
  return bcrypt.compare(candidatePassword, this.password)
}

userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password
    return ret
  },
})

const User = mongoose.model('User', userSchema)

export default User
