import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authService from '@/services/authService'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => authService.getStoredSession())

  const logout = useCallback(() => {
    authService.logout()
    setSession({ token: null, user: null, student: null })
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => {
      setSession({ token: null, user: null, student: null })
    }
    window.addEventListener('educloud:unauthorized', handleUnauthorized)
    return () => {
      window.removeEventListener('educloud:unauthorized', handleUnauthorized)
    }
  }, [])

  const refreshMe = useCallback(async () => {
    const { user, student } = await authService.getMe()
    setSession((prev) => ({ ...prev, user, student }))
    return { user, student }
  }, [])

  useEffect(() => {
    if (!session.token) return
    let active = true
    const verify = async () => {
      try {
        const { user, student } = await authService.getMe()
        if (active && user) {
          setSession((prev) => ({ ...prev, user, student }))
        }
      } catch {
        // 401 is handled by interceptor
      }
    }
    verify()
    return () => {
      active = false
    }
  }, [session.token])

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials)
    setSession({
      token: data.token,
      user: data.user,
      student: data.student || null,
    })
    return data
  }, [])

  const value = useMemo(
    () => ({
      user: session.user,
      student: session.student,
      token: session.token,
      isAuthenticated: Boolean(session.token && session.user),
      isAdmin: session.user?.role === 'admin',
      isStudent: session.user?.role === 'student',
      login,
      logout,
      refreshMe,
    }),
    [session, login, logout, refreshMe]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
