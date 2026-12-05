import Class from '../models/Class.js'
import Timetable, { DAYS_OF_WEEK } from '../models/Timetable.js'
import escapeRegex from '../utils/escapeRegex.js'
import ApiError from '../utils/ApiError.js'

const DAY_ORDER = new Map(DAYS_OF_WEEK.map((day, idx) => [day, idx]))

const sortEntries = (entries) =>
  entries.sort((a, b) => {
    const dayDiff = (DAY_ORDER.get(a.dayOfWeek) ?? 99) - (DAY_ORDER.get(b.dayOfWeek) ?? 99)
    if (dayDiff !== 0) return dayDiff
    return String(a.startTime).localeCompare(String(b.startTime))
  })

const checkConflicts = async ({
  classId,
  dayOfWeek,
  startTime,
  endTime,
  room,
  excludeId = null,
}) => {
  if (endTime <= startTime) {
    throw new ApiError(400, 'End time must be after start time')
  }

  const baseExclude = excludeId ? { _id: { $ne: excludeId } } : {}

  const classOverlap = await Timetable.findOne({
    ...baseExclude,
    class: classId,
    dayOfWeek,
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  }).lean()

  if (classOverlap) {
    throw new ApiError(
      409,
      `Class already has "${classOverlap.subject}" scheduled from ${classOverlap.startTime} to ${classOverlap.endTime} on ${dayOfWeek}`
    )
  }

  if (room && room.trim()) {
    const roomRegex = new RegExp(`^${escapeRegex(room.trim())}$`, 'i')
    const roomOverlap = await Timetable.findOne({
      ...baseExclude,
      dayOfWeek,
      room: roomRegex,
      startTime: { $lt: endTime },
      endTime: { $gt: startTime },
    })
      .populate('class', 'name code')
      .lean()

    if (roomOverlap) {
      throw new ApiError(
        409,
        `Room ${room.trim()} is already booked by ${roomOverlap.class?.name || 'another class'} (${roomOverlap.startTime} - ${roomOverlap.endTime}) on ${dayOfWeek}`
      )
    }
  }
}

const listTimetable = async (req, res) => {
  const { classId, dayOfWeek } = req.validated.query
  const filter = {}

  if (classId) filter.class = classId
  if (dayOfWeek) filter.dayOfWeek = dayOfWeek

  const entries = await Timetable.find(filter)
    .populate('class', 'code name course section room')
    .lean()

  res.status(200).json({ entries: sortEntries(entries) })
}

const createTimetableEntry = async (req, res) => {
  const payload = req.validated.body

  const cls = await Class.findById(payload.class).lean()
  if (!cls) {
    throw new ApiError(404, 'Class not found')
  }

  const resolvedRoom = payload.room || cls.room || ''

  await checkConflicts({
    classId: payload.class,
    dayOfWeek: payload.dayOfWeek,
    startTime: payload.startTime,
    endTime: payload.endTime,
    room: resolvedRoom,
  })

  const created = await Timetable.create({
    ...payload,
    room: resolvedRoom || undefined,
    createdBy: req.user._id,
  })

  const populated = await Timetable.findById(created._id)
    .populate('class', 'code name course section room')
    .lean()

  res.status(201).json({ entry: populated })
}

const updateTimetableEntry = async (req, res) => {
  const { id } = req.validated.params
  const data = req.validated.body

  const existing = await Timetable.findById(id)
  if (!existing) {
    throw new ApiError(404, 'Timetable entry not found')
  }

  const nextClassId = data.class || existing.class
  const nextDay = data.dayOfWeek || existing.dayOfWeek
  const nextStart = data.startTime || existing.startTime
  const nextEnd = data.endTime || existing.endTime
  const nextRoom = data.room !== undefined ? data.room : existing.room

  if (data.class) {
    const classExists = await Class.exists({ _id: data.class })
    if (!classExists) {
      throw new ApiError(404, 'Class not found')
    }
  }

  await checkConflicts({
    classId: nextClassId,
    dayOfWeek: nextDay,
    startTime: nextStart,
    endTime: nextEnd,
    room: nextRoom,
    excludeId: existing._id,
  })

  existing.class = nextClassId
  existing.dayOfWeek = nextDay
  existing.startTime = nextStart
  existing.endTime = nextEnd
  if (data.subject !== undefined) existing.subject = data.subject
  if (data.teacher !== undefined) existing.teacher = data.teacher
  if (data.room !== undefined) existing.room = data.room

  await existing.save()

  const populated = await Timetable.findById(existing._id)
    .populate('class', 'code name course section room')
    .lean()

  res.status(200).json({ entry: populated })
}

const deleteTimetableEntry = async (req, res) => {
  const { id } = req.validated.params
  const deleted = await Timetable.findByIdAndDelete(id)

  if (!deleted) {
    throw new ApiError(404, 'Timetable entry not found')
  }

  res.status(200).json({ message: 'Timetable entry deleted' })
}

export {
  listTimetable,
  createTimetableEntry,
  updateTimetableEntry,
  deleteTimetableEntry,
  sortEntries,
}
