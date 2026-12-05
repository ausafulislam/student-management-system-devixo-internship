import { Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export default function RoleRedirect() {
  const { isAuthenticated, isAdmin } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return (
    <Navigate
      to={isAdmin ? '/admin/dashboard' : '/student/dashboard'}
      replace
    />
  )
}
