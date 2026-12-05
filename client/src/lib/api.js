import axios from 'axios'

export const TOKEN_KEY = 'educloud_token'
export const CURRENT_USER_KEY = 'educloud_user'
export const CURRENT_STUDENT_KEY = 'educloud_student'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem(TOKEN_KEY)
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch {
      // ignore storage read issues
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const requestUrl = error.config?.url || ''
    const isAuthAttempt = requestUrl.includes('/auth/login')

    if (status === 401 && !isAuthAttempt) {
      try {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(CURRENT_USER_KEY)
        localStorage.removeItem(CURRENT_STUDENT_KEY)
      } catch {
        // ignore storage cleanup issues
      }
      window.dispatchEvent(new Event('educloud:unauthorized'))
    }

    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'An unexpected network error occurred.'

    const normalizedError = new Error(message)
    normalizedError.status = status
    return Promise.reject(normalizedError)
  }
)

export default api
