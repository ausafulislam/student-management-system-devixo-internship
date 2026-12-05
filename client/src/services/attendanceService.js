import api from '@/lib/api'

export const ATTENDANCE_STATUSES = [
  { value: 'present', label: 'Present' },
  { value: 'absent', label: 'Absent' },
  { value: 'late', label: 'Late' },
  { value: 'leave', label: 'Leave' },
]

export async function getAttendanceSheet({ classId, date }) {
  const response = await api.get('/attendance/sheet', {
    params: { classId, date },
  })
  return response.data
}

export async function markClassAttendance({ classId, date, records }) {
  const response = await api.put('/attendance/mark', {
    classId,
    date,
    records,
  })
  return response.data
}

export async function getAttendanceSummary({ classId = '', from = '', to = '' } = {}) {
  const params = {}
  if (classId) params.classId = classId
  if (from) params.from = from
  if (to) params.to = to
  const response = await api.get('/attendance/summary', { params })
  return response.data
}

export async function getStudentPortalAttendance() {
  const response = await api.get('/student/attendance')
  return response.data
}
