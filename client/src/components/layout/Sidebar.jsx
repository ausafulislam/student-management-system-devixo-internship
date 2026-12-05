import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  GraduationCap,
  IdCard,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  User,
  UserPlus,
  Users,
} from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { useAuth } from '@/hooks/useAuth'
import { getInitials } from '@/lib/formatters'
import { EduCloudLogo } from './EduCloudLogo'
import { cn } from '@/lib/utils'

const ADMIN_NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      {
        title: 'Dashboard',
        to: '/admin/dashboard',
        icon: LayoutDashboard,
        match: (path) => path === '/admin/dashboard',
      },
    ],
  },
  {
    label: 'Students',
    items: [
      {
        title: 'Students',
        to: '/admin/students',
        icon: Users,
        match: (path) =>
          path === '/admin/students' ||
          (path.startsWith('/admin/students/') && path !== '/admin/students/add'),
      },
      {
        title: 'Add Student',
        to: '/admin/students/add',
        icon: UserPlus,
        match: (path) => path === '/admin/students/add',
      },
    ],
  },
  {
    label: 'Academics',
    items: [
      {
        title: 'Classes',
        to: '/admin/classes',
        icon: BookOpen,
        match: (path) => path.startsWith('/admin/classes'),
      },
      {
        title: 'Timetable',
        to: '/admin/timetable',
        icon: CalendarDays,
        match: (path) => path.startsWith('/admin/timetable'),
      },
      {
        title: 'Attendance',
        to: '/admin/attendance',
        icon: ClipboardCheck,
        match: (path) => path.startsWith('/admin/attendance'),
      },
    ],
  },
]

const STUDENT_NAV_GROUPS = [
  {
    label: 'Student Portal',
    items: [
      {
        title: 'Dashboard',
        to: '/student/dashboard',
        icon: LayoutDashboard,
        match: (path) => path === '/student/dashboard',
      },
      {
        title: 'My Profile',
        to: '/student/profile',
        icon: User,
        match: (path) => path === '/student/profile',
      },
      {
        title: 'My Class',
        to: '/student/class',
        icon: BookOpen,
        match: (path) => path === '/student/class',
      },
      {
        title: 'Timetable',
        to: '/student/timetable',
        icon: CalendarDays,
        match: (path) => path === '/student/timetable',
      },
      {
        title: 'Attendance',
        to: '/student/attendance',
        icon: ClipboardCheck,
        match: (path) => path === '/student/attendance',
      },
      {
        title: 'ID Card',
        to: '/student/id-card',
        icon: IdCard,
        match: (path) => path === '/student/id-card',
      },
    ],
  },
]

export function SidebarNav({ onNavigate }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, student, isAdmin, logout } = useAuth()

  const navGroups = isAdmin ? ADMIN_NAV_GROUPS : STUDENT_NAV_GROUPS
  const homeTo = isAdmin ? '/admin/dashboard' : '/student/dashboard'

  const handleLogout = () => {
    logout()
    onNavigate?.()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex h-full flex-col justify-between bg-card">
      <div>
        <div className="flex h-[68px] items-center justify-between border-b border-border px-5">
          <Link
            to={homeTo}
            onClick={onNavigate}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
          >
            <EduCloudLogo />
          </Link>
        </div>

        <nav aria-label="Main navigation" className="flex flex-col gap-5 p-4">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.4px] uppercase text-muted-foreground">
                {group.label}
              </p>
              <ul className="flex flex-col gap-1">
                {group.items.map((item) => {
                  const active = item.match(location.pathname)
                  const Icon = item.icon
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        onClick={onNavigate}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex items-center gap-3 rounded-[10px] px-3 py-2 text-[14px] font-medium whitespace-nowrap transition-colors duration-150',
                          active
                            ? 'border border-border bg-background text-foreground'
                            : 'border border-transparent text-muted-foreground hover:bg-background hover:text-foreground'
                        )}
                      >
                        {active && (
                          <span
                            className="-ml-1 h-4 w-1 rounded-full bg-primary"
                            aria-hidden="true"
                          />
                        )}
                        <Icon
                          className={cn(
                            'size-[18px] shrink-0',
                            active ? 'text-primary' : 'text-muted-foreground'
                          )}
                          aria-hidden="true"
                        />
                        <span>{item.title}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}

          <div>
            <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.4px] uppercase text-muted-foreground">
              Account
            </p>
            <ul className="flex flex-col gap-1">
              <li>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left text-[14px] font-medium text-muted-foreground transition-colors duration-150 hover:bg-error-container hover:text-destructive cursor-pointer"
                >
                  <LogOut className="size-[18px] shrink-0" aria-hidden="true" />
                  <span>Logout</span>
                </button>
              </li>
            </ul>
          </div>
        </nav>
      </div>

      <div className="border-t border-border p-4">
        <div className="flex items-center gap-3 rounded-[12px] border border-border bg-background p-2.5">
          <Avatar className="size-9 border border-border bg-card">
            <AvatarFallback className="bg-primary-container text-on-primary-container text-xs font-semibold">
              {getInitials(user?.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-medium text-foreground">
              {user?.name || 'User'}
            </p>
            <p className="flex items-center gap-1 truncate text-[12px] text-muted-foreground tabular-nums">
              {isAdmin ? (
                <ShieldCheck className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
              ) : (
                <GraduationCap className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
              )}
              <span>
                {isAdmin
                  ? 'Administrator'
                  : student?.studentId || 'Student'}
              </span>
            </p>
          </div>
        </div>
        <Separator className="sr-only" />
      </div>
    </div>
  )
}

export function Sidebar() {
  return (
    <aside className="hidden lg:flex lg:w-[245px] lg:shrink-0 lg:flex-col lg:border-r lg:border-border lg:bg-card lg:min-h-screen sticky top-0 h-screen print:hidden">
      <SidebarNav />
    </aside>
  )
}
