import Attendance from '../models/Attendance.js'
import Class from '../models/Class.js'
import Student from '../models/Student.js'
import ApiError from '../utils/ApiError.js'

const getClassAttendanceSheet = async (req, res) => {
  const { classId, date } = req.validated.query

  const [cls, roster, existing] = await Promise.all([
    Class.findById(classId).lean(),
    Student.find({ class: classId })
      .sort({ name: 1 })
      .select('studentId name email status')
      .lean(),
    Attendance.find({ class: classId, date }).lean(),
  ])

  if (!cls) {
    throw new ApiError(404, 'Class not found')
  }

  const recordMap = new Map(existing.map((rec) => [String(rec.student), rec]))

  const sheet = roster.map((student) => {
    const rec = recordMap.get(String(student._id))
    return {
      student,
      status: rec ? rec.status : null,
      remarks: rec?.remarks || '',
      updatedAt: rec?.updatedAt || null,
    }
  })

  res.status(200).json({
    class: cls,
    date,
    markedCount: existing.length,
    sheet,
  })
}

const markClassAttendance = async (req, res) => {
  const { classId, date, records } = req.validated.body

  const cls = await Class.findById(classId).lean()
  if (!cls) {
    throw new ApiError(404, 'Class not found')
  }

  const studentIds = records.map((r) => r.studentId)
  const validStudents = await Student.find({
    _id: { $in: studentIds },
    class: classId,
  })
    .select('_id')
    .lean()

  const validSet = new Set(validStudents.map((s) => String(s._id)))
  const invalidIds = studentIds.filter((id) => !validSet.has(id))
  if (invalidIds.length > 0) {
    throw new ApiError(
      400,
      'One or more students do not belong to the selected class'
    )
  }

  const ops = records.map((rec) => ({
    updateOne: {
      filter: {
        student: rec.studentId,
        class: classId,
        date,
      },
      update: {
        $set: {
          status: rec.status,
          remarks: rec.remarks || '',
          markedBy: req.user._id,
        },
      },
      upsert: true,
    },
  }))

  await Attendance.bulkWrite(ops, { ordered: false })

  res.status(200).json({
    message: `Attendance saved for ${records.length} students on ${date}`,
    count: records.length,
    date,
  })
}

const getAttendanceSummary = async (req, res) => {
  const { classId, from, to } = req.validated.query
  const filter = {}

  if (classId) filter.class = classId
  if (from || to) {
    filter.date = {}
    if (from) filter.date.$gte = from
    if (to) filter.date.$lte = to
  }

  const records = await Attendance.find(filter)
    .populate('student', 'studentId name status')
    .populate('class', 'code name section')
    .sort({ date: -1 })
    .lean()

  const totals = {
    total: records.length,
    present: 0,
    absent: 0,
    late: 0,
    leave: 0,
  }

  const byStudent = new Map()

  for (const rec of records) {
    if (totals[rec.status] !== undefined) {
      totals[rec.status] += 1
    }

    if (rec.student?._id) {
      const key = String(rec.student._id)
      const current = byStudent.get(key) || {
        student: rec.student,
        total: 0,
        present: 0,
        absent: 0,
        late: 0,
        leave: 0,
      }
      current.total += 1
      if (current[rec.status] !== undefined) {
        current[rec.status] += 1
      }
      byStudent.set(key, current)
    }
  }

  const attended = totals.present + totals.late
  const rate = totals.total ? Math.round((attended / totals.total) * 100) : 0

  const students = Array.from(byStudent.values())
    .map((item) => ({
      ...item,
      rate: item.total
        ? Math.round(((item.present + item.late) / item.total) * 100)
        : 0,
    }))
    .sort((a, b) => (a.student.name || '').localeCompare(b.student.name || ''))

  res.status(200).json({
    summary: {
      ...totals,
      rate,
    },
    students,
  })
}

export { getClassAttendanceSheet, markClassAttendance, getAttendanceSummary }
