import api from '@/lib/api'

export async function listStudents({
  search = '',
  page = 1,
  limit = 10,
  course = '',
  status = '',
} = {}) {
  const params = { page, limit }
  if (search && String(search).trim()) params.search = String(search).trim()
  if (course) params.course = course
  if (status) params.status = status

  const response = await api.get('/students', { params })
  const data = response.data || {}
  const students = Array.isArray(data.students) ? data.students : []
  const total = typeof data.total === 'number' ? data.total : students.length
  const pages = Math.max(
    1,
    typeof data.pages === 'number' ? data.pages : Math.ceil(total / limit)
  )

  return {
    students,
    total,
    page: typeof data.page === 'number' ? data.page : Number(page) || 1,
    pages,
    limit,
  }
}

export async function getStudentStats() {
  const [statsRes, listRes] = await Promise.all([
    api.get('/students/stats'),
    api.get('/students', { params: { page: 1, limit: 100 } }),
  ])

  const stats = statsRes.data || {}
  const list = listRes.data || {}
  const studentsSample = Array.isArray(list.students) ? list.students : []

  const totalStudents = Number(stats.totalStudents) || 0
  const activeStudents = Number(stats.activeStudents) || 0
  const inactiveStudents = Math.max(0, totalStudents - activeStudents)
  const newThisWeek = Number(stats.newThisWeek) || 0
  const totalCourses = Number(stats.totalCourses) || 0
  const recent = Array.isArray(stats.recent) ? stats.recent : []

  const courseCounts = studentsSample.reduce((acc, student) => {
    if (student.course) {
      acc[student.course] = (acc[student.course] || 0) + 1
    }
    return acc
  }, {})

  const distributionBase = studentsSample.length || totalStudents
  const distribution = Object.entries(courseCounts)
    .map(([course, count]) => ({
      course,
      count,
      percentage: distributionBase
        ? Math.round((count / distributionBase) * 100)
        : 0,
    }))
    .sort((a, b) => b.count - a.count)

  return {
    totalStudents,
    newThisWeek,
    totalCourses,
    activeStudents,
    inactiveStudents,
    recent,
    distribution,
    studentsSample,
  }
}

export async function getStudent(id) {
  const response = await api.get(`/students/${id}`)
  const student = response.data?.student
  if (!student) {
    throw new Error('Student not found')
  }
  return { student }
}

export async function createStudent(payload) {
  const body = {
    name: String(payload.name || '').trim(),
    email: String(payload.email || '').trim().toLowerCase(),
    course: String(payload.course || '').trim(),
    phone: String(payload.phone || '').trim(),
    status: payload.status || 'active',
  }

  if (payload.studentId && String(payload.studentId).trim()) {
    body.studentId = String(payload.studentId).trim().toUpperCase()
  }
  if (payload.address && String(payload.address).trim()) {
    body.address = String(payload.address).trim()
  }
  if (payload.class) {
    body.class = payload.class
  }
  if (payload.guardianName && String(payload.guardianName).trim()) {
    body.guardianName = String(payload.guardianName).trim()
  }
  if (payload.guardianPhone && String(payload.guardianPhone).trim()) {
    body.guardianPhone = String(payload.guardianPhone).trim()
  }
  if (payload.dateOfBirth) {
    body.dateOfBirth = payload.dateOfBirth
  }
  if (payload.gender) {
    body.gender = payload.gender
  }
  if (payload.enrollmentDate) {
    body.enrollmentDate = payload.enrollmentDate
  }
  if (payload.password && String(payload.password).length >= 8) {
    body.password = payload.password
  }

  const response = await api.post('/students', body)
  return response.data
}

export async function updateStudent(id, payload) {
  const body = {}
  if (payload.studentId !== undefined && String(payload.studentId).trim()) {
    body.studentId = String(payload.studentId).trim().toUpperCase()
  }
  if (payload.name !== undefined) body.name = String(payload.name).trim()
  if (payload.email !== undefined) {
    body.email = String(payload.email).trim().toLowerCase()
  }
  if (payload.course !== undefined) body.course = String(payload.course).trim()
  if (payload.phone !== undefined) body.phone = String(payload.phone).trim()
  if (payload.address !== undefined) {
    body.address = String(payload.address).trim()
  }
  if (payload.status !== undefined) body.status = payload.status
  if (payload.class !== undefined) {
    body.class = payload.class ? payload.class : null
  }
  if (payload.guardianName !== undefined) {
    body.guardianName = String(payload.guardianName).trim()
  }
  if (payload.guardianPhone !== undefined) {
    body.guardianPhone = String(payload.guardianPhone).trim()
  }
  if (payload.dateOfBirth !== undefined) {
    body.dateOfBirth = payload.dateOfBirth || null
  }
  if (payload.gender !== undefined && payload.gender !== '') {
    body.gender = payload.gender
  }
  if (payload.enrollmentDate !== undefined && payload.enrollmentDate !== '') {
    body.enrollmentDate = payload.enrollmentDate
  }

  const response = await api.put(`/students/${id}`, body)
  return response.data
}

export async function resetStudentCredentials(id, password) {
  const body =
    password && String(password).length >= 8 ? { password } : {}
  const response = await api.put(`/students/${id}/credentials`, body)
  return response.data
}

export async function deleteStudent(id) {
  const response = await api.delete(`/students/${id}`)
  return response.data
}

export async function getStudentPortalProfile() {
  const response = await api.get('/student/me')
  return response.data
}

export function exportStudentsCsv(students) {
  const headers = [
    'Student ID',
    'Name',
    'Email',
    'Course',
    'Phone',
    'Status',
    'Address',
    'Registration Date',
  ]
  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`
  const rows = students.map((s) =>
    [
      s.studentId,
      s.name,
      s.email,
      s.course,
      s.phone,
      s.status,
      s.address,
      s.createdAt,
    ]
      .map(escape)
      .join(',')
  )
  const csv = [headers.join(','), ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `educloud-students-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
