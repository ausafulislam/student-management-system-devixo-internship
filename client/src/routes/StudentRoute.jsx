import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export default function StudentRoute() {
  const { isAuthenticated, isStudent } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!isStudent) {
    return <Navigate to="/admin/dashboard" replace />
  }

  return <Outlet />
}
