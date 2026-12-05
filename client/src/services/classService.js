import api from '@/lib/api'

export async function listClasses({ search = '', course = '', status = '' } = {}) {
  const params = {}
  if (search && String(search).trim()) params.search = String(search).trim()
  if (course) params.course = course
  if (status) params.status = status

  const response = await api.get('/classes', { params })
  return {
    classes: Array.isArray(response.data?.classes) ? response.data.classes : [],
  }
}

export async function getClass(id) {
  const response = await api.get(`/classes/${id}`)
  return response.data
}

export async function createClass(payload) {
  const response = await api.post('/classes', payload)
  return response.data
}

export async function updateClass(id, payload) {
  const response = await api.put(`/classes/${id}`, payload)
  return response.data
}

export async function deleteClass(id) {
  const response = await api.delete(`/classes/${id}`)
  return response.data
}

export async function assignStudentToClass(classId, studentId) {
  const response = await api.put(`/classes/${classId}/assign`, { studentId })
  return response.data
}

export async function unassignStudentFromClass(classId, studentId) {
  const response = await api.delete(`/classes/${classId}/assign/${studentId}`)
  return response.data
}

export async function getStudentPortalClass() {
  const response = await api.get('/student/class')
  return response.data
}
