import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  GraduationCap,
  LogOut,
  Menu,
  Search,
  ChevronDown,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/hooks/useAuth'
import { getInitials } from '@/lib/formatters'

function getBreadcrumbs(pathname, isAdmin) {
  const home = isAdmin ? '/admin/dashboard' : '/student/dashboard'

  if (pathname === '/admin/dashboard') {
    return [{ label: 'Admin', to: null }, { label: 'Dashboard', to: null }]
  }
  if (pathname === '/admin/students') {
    return [{ label: 'Dashboard', to: home }, { label: 'Students', to: null }]
  }
  if (pathname === '/admin/students/add') {
    return [
      { label: 'Dashboard', to: home },
      { label: 'Students', to: '/admin/students' },
      { label: 'Add Student', to: null },
    ]
  }
  if (pathname.startsWith('/admin/students/') && pathname.endsWith('/edit')) {
    return [
      { label: 'Dashboard', to: home },
      { label: 'Students', to: '/admin/students' },
      { label: 'Edit Student', to: null },
    ]
  }
  if (pathname.startsWith('/admin/students/')) {
    return [
      { label: 'Dashboard', to: home },
      { label: 'Students', to: '/admin/students' },
      { label: 'Student Details', to: null },
    ]
  }
  if (pathname === '/admin/classes') {
    return [{ label: 'Dashboard', to: home }, { label: 'Classes', to: null }]
  }
  if (pathname === '/admin/timetable') {
    return [{ label: 'Dashboard', to: home }, { label: 'Timetable', to: null }]
  }
  if (pathname === '/admin/attendance') {
    return [{ label: 'Dashboard', to: home }, { label: 'Attendance', to: null }]
  }

  if (pathname === '/student/dashboard') {
    return [{ label: 'Student Portal', to: null }, { label: 'Dashboard', to: null }]
  }
  if (pathname === '/student/profile') {
    return [{ label: 'Dashboard', to: home }, { label: 'My Profile', to: null }]
  }
  if (pathname === '/student/class') {
    return [{ label: 'Dashboard', to: home }, { label: 'My Class', to: null }]
  }
  if (pathname === '/student/timetable') {
    return [{ label: 'Dashboard', to: home }, { label: 'Timetable', to: null }]
  }
  if (pathname === '/student/attendance') {
    return [{ label: 'Dashboard', to: home }, { label: 'Attendance', to: null }]
  }
  if (pathname === '/student/id-card') {
    return [{ label: 'Dashboard', to: home }, { label: 'ID Card', to: null }]
  }

  return [{ label: 'EduCloud', to: home }]
}

export function Navbar({ onOpenMobileNav }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, student, isAdmin, logout } = useAuth()
  const [quickSearch, setQuickSearch] = useState('')

  const breadcrumbs = getBreadcrumbs(location.pathname, isAdmin)

  const handleQuickSearch = (e) => {
    e.preventDefault()
    if (!isAdmin) return
    const query = quickSearch.trim()
    navigate(
      query
        ? `/admin/students?search=${encodeURIComponent(query)}`
        : '/admin/students'
    )
  }

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-4 border-b border-border bg-card px-4 sm:px-6 print:hidden">
      <div className="flex items-center gap-3 min-w-0">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="lg:hidden h-9 w-9 rounded-[10px] border-border shrink-0"
        >
          <Menu className="size-5" />
        </Button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] min-w-0">
          {breadcrumbs.map((crumb, idx) => (
            <span key={crumb.label} className="flex items-center gap-2 min-w-0">
              {idx > 0 && (
                <span className="text-muted-text" aria-hidden="true">
                  /
                </span>
              )}
              {crumb.to ? (
                <Link
                  to={crumb.to}
                  className="text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span
                  className={
                    idx === breadcrumbs.length - 1
                      ? 'font-medium text-foreground truncate'
                      : 'text-muted-foreground whitespace-nowrap'
                  }
                >
                  {crumb.label}
                </span>
              )}
            </span>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {isAdmin && (
          <form
            onSubmit={handleQuickSearch}
            className="hidden md:flex relative items-center w-64 lg:w-72"
          >
            <Search
              className="pointer-events-none absolute left-3 size-4 text-muted-text"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Search students, courses, IDs..."
              aria-label="Search students"
              className="h-9 w-full rounded-[10px] border-border bg-background pl-9 pr-3 text-[13px] focus-visible:bg-card"
            />
          </form>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="outline"
                className="h-9 rounded-full border-border bg-card pl-1.5 pr-2.5 gap-2 hover:bg-background"
              />
            }
          >
            <Avatar className="size-7">
              <AvatarFallback className="bg-primary-container text-on-primary-container text-[11px] font-semibold">
                {getInitials(user?.name)}
              </AvatarFallback>
            </Avatar>
            <span className="hidden sm:inline text-[13px] font-medium text-foreground max-w-[140px] truncate">
              {user?.name || 'User'}
            </span>
            <ChevronDown className="size-4 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60 rounded-[12px] p-1.5">
            <DropdownMenuLabel className="px-2.5 py-2">
              <div className="flex flex-col gap-0.5">
                <span className="text-[13px] font-medium text-foreground">
                  {user?.name || 'User'}
                </span>
                {(user?.email || user?.username) && (
                  <span className="text-[12px] font-normal text-muted-foreground truncate">
                    {isAdmin ? user?.email : user?.username}
                  </span>
                )}
                <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-primary">
                  {isAdmin ? (
                    <ShieldCheck className="size-3.5" aria-hidden="true" />
                  ) : (
                    <GraduationCap className="size-3.5" aria-hidden="true" />
                  )}
                  {isAdmin
                    ? 'Administrator'
                    : `Student${student?.studentId ? ` (${student.studentId})` : ''}`}
                </span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() =>
                navigate(isAdmin ? '/admin/students' : '/student/profile')
              }
              className="rounded-[8px] px-2.5 py-2 text-[13px] cursor-pointer"
            >
              {isAdmin ? (
                <Users className="size-4 text-muted-foreground" />
              ) : (
                <User className="size-4 text-muted-foreground" />
              )}
              <span>{isAdmin ? 'Student Directory' : 'My Profile'}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={handleLogout}
              className="rounded-[8px] px-2.5 py-2 text-[13px] cursor-pointer"
            >
              <LogOut className="size-4" />
              <span>Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
