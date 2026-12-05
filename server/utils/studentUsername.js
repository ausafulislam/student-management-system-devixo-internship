export function normalizeStudentId(studentId = '') {
  return String(studentId || '')
    .trim()
    .replace(/@student\.educloud$/i, '')
    .toUpperCase()
}

export function toStudentUsername(studentId = '') {
  const normalized = normalizeStudentId(studentId)
  if (!normalized) return ''
  return `${normalized}@student.educloud`
}
