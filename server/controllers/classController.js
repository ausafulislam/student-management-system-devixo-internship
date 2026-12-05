import Class from '../models/Class.js'
import Student from '../models/Student.js'
import escapeRegex from '../utils/escapeRegex.js'
import ApiError from '../utils/ApiError.js'

const listClasses = async (req, res) => {
  const { search, course, status } = req.validated.query
  const filter = {}

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i')
    filter.$or = [
      { code: regex },
      { name: regex },
      { course: regex },
      { teacher: regex },
      { room: regex },
    ]
  }

  if (course) {
    filter.course = new RegExp(`^${escapeRegex(course)}$`, 'i')
  }

  if (status) {
    filter.status = status
  }

  const [classes, counts] = await Promise.all([
    Class.find(filter).sort({ createdAt: -1 }).lean(),
    Student.aggregate([
      { $match: { class: { $ne: null } } },
      { $group: { _id: '$class', count: { $sum: 1 } } },
    ]),
  ])

  const countMap = new Map(counts.map((c) => [String(c._id), c.count]))

  const enriched = classes.map((cls) => ({
    ...cls,
    studentCount: countMap.get(String(cls._id)) || 0,
  }))

  res.status(200).json({ classes: enriched })
}

const getClass = async (req, res) => {
  const { id } = req.validated.params

  const [cls, roster] = await Promise.all([
    Class.findById(id).lean(),
    Student.find({ class: id })
      .sort({ name: 1 })
      .select('studentId name email course phone status enrollmentDate')
      .lean(),
  ])

  if (!cls) {
    throw new ApiError(404, 'Class not found')
  }

  res.status(200).json({
    class: {
      ...cls,
      studentCount: roster.length,
    },
    roster,
  })
}

const createClass = async (req, res) => {
  const created = await Class.create({
    ...req.validated.body,
    createdBy: req.user._id,
  })

  res.status(201).json({
    class: {
      ...created.toObject(),
      studentCount: 0,
    },
  })
}

const updateClass = async (req, res) => {
  const { id } = req.validated.params
  const updated = await Class.findByIdAndUpdate(id, req.validated.body, {
    new: true,
    runValidators: true,
  }).lean()

  if (!updated) {
    throw new ApiError(404, 'Class not found')
  }

  const studentCount = await Student.countDocuments({ class: id })

  res.status(200).json({
    class: {
      ...updated,
      studentCount,
    },
  })
}

const deleteClass = async (req, res) => {
  const { id } = req.validated.params
  const deleted = await Class.findByIdAndDelete(id)

  if (!deleted) {
    throw new ApiError(404, 'Class not found')
  }

  await Student.updateMany({ class: id }, { $set: { class: null } })

  res.status(200).json({ message: 'Class deleted' })
}

const assignStudent = async (req, res) => {
  const { id } = req.validated.params
  const { studentId } = req.validated.body

  const [cls, student] = await Promise.all([
    Class.findById(id).lean(),
    Student.findById(studentId),
  ])

  if (!cls) {
    throw new ApiError(404, 'Class not found')
  }

  if (!student) {
    throw new ApiError(404, 'Student not found')
  }

  if (String(student.class || '') !== String(cls._id)) {
    const currentCount = await Student.countDocuments({ class: cls._id })
    if (cls.capacity && currentCount >= cls.capacity) {
      throw new ApiError(409, 'Class has reached maximum capacity')
    }
    student.class = cls._id
    await student.save()
  }

  const populated = await Student.findById(student._id)
    .populate('class', 'code name course section semester academicYear teacher room')
    .lean()

  res.status(200).json({ student: populated })
}

const unassignStudent = async (req, res) => {
  const { id, studentId } = req.validated.params

  const student = await Student.findOneAndUpdate(
    { _id: studentId, class: id },
    { $set: { class: null } },
    { new: true }
  ).lean()

  if (!student) {
    throw new ApiError(404, 'Student assignment not found in this class')
  }

  res.status(200).json({ message: 'Student removed from class', student })
}

export {
  listClasses,
  getClass,
  createClass,
  updateClass,
  deleteClass,
  assignStudent,
  unassignStudent,
}
