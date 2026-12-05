import Student from '../models/Student.js'
import generateStudentId from '../utils/generateStudentId.js'
import escapeRegex from '../utils/escapeRegex.js'
import ApiError from '../utils/ApiError.js'

const listStudents = async (req, res) => {
  const { search, page, limit, course, status } = req.validated.query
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

  const skip = (page - 1) * limit

  const [students, total] = await Promise.all([
    Student.find(filter)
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
        .select('studentId name email course status createdAt')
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

  const student = await Student.findById(id).lean()

  if (!student) {
    throw new ApiError(404, 'Student not found')
  }

  res.status(200).json({ student })
}

const createStudent = async (req, res) => {
  const studentId = await generateStudentId()
  const data = req.validated.body

  const student = await Student.create({
    ...data,
    studentId,
    createdBy: req.user._id,
  })

  res.status(201).json({ student })
}

const updateStudent = async (req, res) => {
  const { id } = req.validated.params
  const data = req.validated.body

  const student = await Student.findByIdAndUpdate(id, data, {
    returnDocument: 'after',
    runValidators: true,
  })

  if (!student) {
    throw new ApiError(404, 'Student not found')
  }

  res.status(200).json({ student })
}

const deleteStudent = async (req, res) => {
  const { id } = req.validated.params

  const student = await Student.findByIdAndDelete(id)

  if (!student) {
    throw new ApiError(404, 'Student not found')
  }

  res.status(200).json({ message: 'Student deleted' })
}

export {
  listStudents,
  getStudentStats,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
}
