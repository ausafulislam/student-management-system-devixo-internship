import Student from '../models/Student.js'
import Class from '../models/Class.js'
import User from '../models/User.js'
import generateStudentId from '../utils/generateStudentId.js'
import escapeRegex from '../utils/escapeRegex.js'
import ApiError from '../utils/ApiError.js'
import {
  createLinkedStudentAccount,
  setStudentAccountCredentials,
} from '../utils/studentAccount.js'
import {
  normalizeStudentId,
  toStudentUsername,
} from '../utils/studentUsername.js'

const CLASS_SELECT = 'code name course section semester academicYear teacher room'

const ensureClassExistsIfProvided = async (classId) => {
  if (!classId) return
  const exists = await Class.exists({ _id: classId })
  if (!exists) {
    throw new ApiError(404, 'Assigned class not found')
  }
}

const listStudents = async (req, res) => {
  const { search, page, limit, course, status, classId } = req.validated.query
  const filter = {}

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i')
    filter.$or = [
      { name: regex },
      { email: regex },
      { studentId: regex },
      { course: regex },
    ]
  }

  if (course) {
    filter.course = new RegExp(`^${escapeRegex(course)}$`, 'i')
  }

  if (status) {
    filter.status = status
  }

  if (classId === 'unassigned') {
    filter.class = null
  } else if (classId && /^[0-9a-fA-F]{24}$/.test(classId)) {
    filter.class = classId
  }

  const skip = (page - 1) * limit

  const [students, total] = await Promise.all([
    Student.find(filter)
      .populate('user', 'username passwordSet')
      .populate('class', CLASS_SELECT)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Student.countDocuments(filter),
  ])

  res.status(200).json({
    students,
    total,
    page,
    pages: Math.ceil(total / limit),
  })
}

const getStudentStats = async (req, res) => {
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

  const [totalStudents, newThisWeek, courses, activeStudents, recent] =
    await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ createdAt: { $gte: oneWeekAgo } }),
      Student.distinct('course'),
      Student.countDocuments({ status: 'active' }),
      Student.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('studentId name email course status class createdAt')
        .populate('class', 'code name section')
        .lean(),
    ])

  res.status(200).json({
    totalStudents,
    newThisWeek,
    totalCourses: courses.length,
    activeStudents,
    recent,
  })
}

const getStudent = async (req, res) => {
  const { id } = req.validated.params

  const student = await Student.findById(id)
    .populate('user', 'username passwordSet')
    .populate('class', CLASS_SELECT)
    .lean()

  if (!student) {
    throw new ApiError(404, 'Student not found')
  }

  res.status(200).json({ student })
}

const createStudent = async (req, res) => {
  const { password, studentId: providedStudentId, ...studentFields } =
    req.validated.body

  if (studentFields.class) {
    await ensureClassExistsIfProvided(studentFields.class)
  }

  const studentId = providedStudentId
    ? normalizeStudentId(providedStudentId)
    : await generateStudentId()

  const student = await Student.create({
    ...studentFields,
    studentId,
    createdBy: req.user._id,
  })

  try {
    const { user, plainPassword } = await createLinkedStudentAccount({
      student,
      password,
    })

    const populated = await Student.findById(student._id)
      .populate('user', 'username passwordSet')
      .populate('class', CLASS_SELECT)
      .lean()

    return res.status(201).json({
      student: populated,
      credentials: {
        username: user.username,
        passwordSet: user.passwordSet,
        ...(plainPassword ? { password: plainPassword } : {}),
      },
    })
  } catch (error) {
    await Student.findByIdAndDelete(student._id)
    throw error
  }
}

const updateStudent = async (req, res) => {
  const { id } = req.validated.params
  const data = req.validated.body

  const existing = await Student.findById(id)

  if (!existing) {
    throw new ApiError(404, 'Student not found')
  }

  if (data.class) {
    await ensureClassExistsIfProvided(data.class)
  }

  const prevStudentId = existing.studentId
  const prevName = existing.name

  if (data.studentId !== undefined) {
    existing.studentId = normalizeStudentId(data.studentId)
  }
  if (data.name !== undefined) existing.name = data.name
  if (data.email !== undefined) existing.email = data.email
  if (data.course !== undefined) existing.course = data.course
  if (data.phone !== undefined) existing.phone = data.phone
  if (data.address !== undefined) existing.address = data.address
  if (data.status !== undefined) existing.status = data.status
  if (data.class !== undefined) existing.class = data.class
  if (data.guardianName !== undefined) existing.guardianName = data.guardianName
  if (data.guardianPhone !== undefined) existing.guardianPhone = data.guardianPhone
  if (data.dateOfBirth !== undefined) existing.dateOfBirth = data.dateOfBirth
  if (data.gender !== undefined) existing.gender = data.gender
  if (data.enrollmentDate !== undefined) {
    existing.enrollmentDate = data.enrollmentDate || existing.enrollmentDate
  }

  await existing.save()

  const studentIdChanged = existing.studentId !== prevStudentId
  const nameChanged = existing.name !== prevName

  if (studentIdChanged || nameChanged) {
    const linkedUser = existing.user
      ? await User.findById(existing.user)
      : await User.findOne({ student: existing._id })

    if (linkedUser) {
      if (nameChanged) {
        linkedUser.name = existing.name
      }
      if (studentIdChanged) {
        linkedUser.username = toStudentUsername(existing.studentId)
        linkedUser.tokenVersion = (linkedUser.tokenVersion || 0) + 1
      }
      await linkedUser.save()
    }
  }

  const populated = await Student.findById(existing._id)
    .populate('user', 'username passwordSet')
    .populate('class', CLASS_SELECT)
    .lean()

  res.status(200).json({ student: populated })
}

const resetStudentCredentials = async (req, res) => {
  const { id } = req.validated.params
  const { password } = req.validated.body

  const student = await Student.findById(id)

  if (!student) {
    throw new ApiError(404, 'Student not found')
  }

  const { user, plainPassword } = await setStudentAccountCredentials({
    student,
    password,
  })

  res.status(200).json({
    message: 'Student credentials updated',
    credentials: {
      username: user.username,
      password: plainPassword,
      passwordSet: true,
    },
  })
}

const deleteStudent = async (req, res) => {
  const { id } = req.validated.params

  const student = await Student.findByIdAndDelete(id)

  if (!student) {
    throw new ApiError(404, 'Student not found')
  }

  if (student.user) {
    await User.findByIdAndDelete(student.user)
  } else {
    await User.deleteOne({ student: student._id })
  }

  res.status(200).json({ message: 'Student deleted' })
}

export {
  listStudents,
  getStudentStats,
  getStudent,
  createStudent,
  updateStudent,
  resetStudentCredentials,
  deleteStudent,
}
