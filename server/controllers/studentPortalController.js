import Student from '../models/Student.js'
import Timetable from '../models/Timetable.js'
import Attendance from '../models/Attendance.js'
import { sortEntries } from './timetableController.js'
import ApiError from '../utils/ApiError.js'

const CLASS_SELECT = 'code name course section semester academicYear teacher room capacity status'

const findAuthenticatedStudent = async (user) => {
  const query = user.student
    ? Student.findById(user.student)
    : Student.findOne({ user: user._id })

  const student = await query.populate('class', CLASS_SELECT).lean()

  if (!student) {
    throw new ApiError(404, 'Linked student profile not found')
  }

  return student
}

const getMyProfile = async (req, res) => {
  const student = await findAuthenticatedStudent(req.user)

  res.status(200).json({
    user: req.user,
    student,
  })
}

const getMyClass = async (req, res) => {
  const student = await findAuthenticatedStudent(req.user)

  if (!student.class) {
    return res.status(200).json({
      class: null,
      studentCount: 0,
    })
  }

  const studentCount = await Student.countDocuments({ class: student.class._id })

  res.status(200).json({
    class: student.class,
    studentCount,
  })
}

const getMyTimetable = async (req, res) => {
  const student = await findAuthenticatedStudent(req.user)

  if (!student.class) {
    return res.status(200).json({
      class: null,
      entries: [],
    })
  }

  const entries = await Timetable.find({ class: student.class._id })
    .populate('class', 'code name section room')
    .lean()

  res.status(200).json({
    class: student.class,
    entries: sortEntries(entries),
  })
}

const getMyAttendance = async (req, res) => {
  const student = await findAuthenticatedStudent(req.user)

  const records = await Attendance.find({ student: student._id })
    .populate('class', 'code name section')
    .sort({ date: -1 })
    .lean()

  const summary = {
    total: records.length,
    present: 0,
    absent: 0,
    late: 0,
    leave: 0,
  }

  for (const rec of records) {
    if (summary[rec.status] !== undefined) {
      summary[rec.status] += 1
    }
  }

  const attended = summary.present + summary.late
  const percentage = summary.total
    ? Math.round((attended / summary.total) * 100)
    : 0

  res.status(200).json({
    class: student.class || null,
    summary: {
      ...summary,
      percentage,
    },
    records,
  })
}

export { getMyProfile, getMyClass, getMyTimetable, getMyAttendance }
