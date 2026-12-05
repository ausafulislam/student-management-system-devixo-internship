import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authService from '@/services/authService'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => authService.getStoredSession())

  const logout = useCallback(() => {
    authService.logout()
    setSession({ token: null, user: null })
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => {
      setSession({ token: null, user: null })
    }
    window.addEventListener('educloud:unauthorized', handleUnauthorized)
    return () => {
      window.removeEventListener('educloud:unauthorized', handleUnauthorized)
    }
  }, [])

  useEffect(() => {
    if (!session.token) return
    let active = true
    const verify = async () => {
      try {
        const { user } = await authService.getMe()
        if (active && user) {
          setSession((prev) => ({ ...prev, user }))
        }
      } catch {
        // 401 is handled by interceptor; keep transient offline errors silent
      }
    }
    verify()
    return () => {
      active = false
    }
  }, [session.token])

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials)
    setSession({ token: data.token, user: data.user })
    return data
  }, [])

  const register = useCallback(async (payload) => {
    const data = await authService.register(payload)
    setSession({ token: data.token, user: data.user })
    return data
  }, [])

  const value = useMemo(
    () => ({
      user: session.user,
      token: session.token,
      isAuthenticated: Boolean(session.token && session.user),
      isAdmin: session.user?.role === 'admin',
      login,
      register,
      logout,
    }),
    [session, login, register, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
