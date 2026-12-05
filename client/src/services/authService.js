import api, {
  CURRENT_STUDENT_KEY,
  CURRENT_USER_KEY,
  TOKEN_KEY,
} from '@/lib/api'

function persistSession({ token, user, student }) {
  try {
    if (token !== undefined) {
      if (token) localStorage.setItem(TOKEN_KEY, token)
      else localStorage.removeItem(TOKEN_KEY)
    }
    if (user !== undefined) {
      if (user) localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
      else localStorage.removeItem(CURRENT_USER_KEY)
    }
    if (student !== undefined) {
      if (student) localStorage.setItem(CURRENT_STUDENT_KEY, JSON.stringify(student))
      else localStorage.removeItem(CURRENT_STUDENT_KEY)
    }
  } catch {
    // ignore storage quota errors
  }
}

export async function login(credentials) {
  const role = credentials?.role === 'student' ? 'student' : 'admin'
  const payload =
    role === 'student'
      ? {
          role: 'student',
          studentId: String(credentials.studentId || '').trim().toUpperCase(),
          password: credentials.password,
        }
      : {
          role: 'admin',
          email: String(credentials.email || '').trim().toLowerCase(),
          password: credentials.password,
        }

  const response = await api.post('/auth/login', payload)
  const { token, user, student = null } = response.data || {}
  if (!token || !user) {
    throw new Error('Invalid authentication response from server.')
  }
  persistSession({ token, user, student })
  return { token, user, student }
}

export async function getMe() {
  const response = await api.get('/auth/me')
  const { user, student = null } = response.data || {}
  if (!user) {
    throw new Error('Unable to load user profile.')
  }
  persistSession({ user, student })
  return { user, student }
}

export function getStoredSession() {
  try {
    const token = localStorage.getItem(TOKEN_KEY)
    const rawUser = localStorage.getItem(CURRENT_USER_KEY)
    const rawStudent = localStorage.getItem(CURRENT_STUDENT_KEY)
    if (!token || !rawUser) {
      return { token: null, user: null, student: null }
    }
    return {
      token,
      user: JSON.parse(rawUser),
      student: rawStudent ? JSON.parse(rawStudent) : null,
    }
  } catch {
    return { token: null, user: null, student: null }
  }
}

export function logout() {
  try {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(CURRENT_USER_KEY)
    localStorage.removeItem(CURRENT_STUDENT_KEY)
  } catch {
    // ignore storage errors
  }
}
