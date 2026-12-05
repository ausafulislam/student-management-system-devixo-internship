import api from '@/lib/api'

export const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]

export async function listTimetable({ classId = '', dayOfWeek = '' } = {}) {
  const params = {}
  if (classId) params.classId = classId
  if (dayOfWeek) params.dayOfWeek = dayOfWeek
  const response = await api.get('/timetable', { params })
  return {
    entries: Array.isArray(response.data?.entries) ? response.data.entries : [],
  }
}

export async function createTimetableEntry(payload) {
  const response = await api.post('/timetable', payload)
  return response.data
}

export async function updateTimetableEntry(id, payload) {
  const response = await api.put(`/timetable/${id}`, payload)
  return response.data
}

export async function deleteTimetableEntry(id) {
  const response = await api.delete(`/timetable/${id}`)
  return response.data
}

export async function getStudentPortalTimetable() {
  const response = await api.get('/student/timetable')
  return response.data
}
