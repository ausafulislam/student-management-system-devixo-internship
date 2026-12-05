import api, { CURRENT_USER_KEY, TOKEN_KEY } from '@/lib/api'

function persistSession(token, user) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    if (user) localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
  } catch {
    // ignore storage quota errors
  }
}

export async function login({ email, password }) {
  const response = await api.post('/auth/login', {
    email: String(email || '').trim().toLowerCase(),
    password,
  })
  const { token, user } = response.data || {}
  if (!token || !user) {
    throw new Error('Invalid authentication response from server.')
  }
  persistSession(token, user)
  return { token, user }
}

export async function register({ name, email, password }) {
  const response = await api.post('/auth/register', {
    name: String(name || '').trim(),
    email: String(email || '').trim().toLowerCase(),
    password,
  })
  const { token, user } = response.data || {}
  if (!token || !user) {
    throw new Error('Invalid registration response from server.')
  }
  persistSession(token, user)
  return { token, user }
}

export async function getMe() {
  const response = await api.get('/auth/me')
  const { user } = response.data || {}
  if (!user) {
    throw new Error('Unable to load user profile.')
  }
  persistSession(null, user)
  return { user }
}

export function getStoredSession() {
  try {
    const token = localStorage.getItem(TOKEN_KEY)
    const rawUser = localStorage.getItem(CURRENT_USER_KEY)
    if (!token || !rawUser) return { token: null, user: null }
    return { token, user: JSON.parse(rawUser) }
  } catch {
    return { token: null, user: null }
  }
}

export function logout() {
  try {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(CURRENT_USER_KEY)
  } catch {
    // ignore storage errors
  }
}
