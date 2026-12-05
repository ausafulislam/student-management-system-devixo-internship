import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, UserPlus, LogOut, ShieldCheck } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { useAuth } from '@/hooks/useAuth'
import { getInitials } from '@/lib/formatters'
import { EduCloudLogo } from './EduCloudLogo'
import { cn } from '@/lib/utils'

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      {
        title: 'Dashboard',
        to: '/',
        icon: LayoutDashboard,
        match: (path) => path === '/',
      },
    ],
  },
  {
    label: 'Management',
    items: [
      {
        title: 'Students',
        to: '/students',
        icon: Users,
        match: (path) =>
          path === '/students' ||
          (path.startsWith('/students/') && path !== '/students/add'),
      },
      {
        title: 'Add Student',
        to: '/students/add',
        icon: UserPlus,
        match: (path) => path === '/students/add',
      },
    ],
  },
]

export function SidebarNav({ onNavigate }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, isAdmin, logout } = useAuth()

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
            to="/"
            onClick={onNavigate}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
          >
            <EduCloudLogo />
          </Link>
        </div>

        <nav aria-label="Main navigation" className="flex flex-col gap-6 p-4">
          {NAV_GROUPS.map((group) => (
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
                          'flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-medium whitespace-nowrap transition-colors duration-150',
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
                  className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-[14px] font-medium text-muted-foreground transition-colors duration-150 hover:bg-error-container hover:text-destructive cursor-pointer"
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
            <p className="flex items-center gap-1 truncate text-[12px] text-muted-foreground">
              {isAdmin && (
                <ShieldCheck className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
              )}
              <span>{isAdmin ? 'Academic Admin' : 'Staff User'}</span>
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
    <aside className="hidden lg:flex lg:w-[245px] lg:shrink-0 lg:flex-col lg:border-r lg:border-border lg:bg-card lg:min-h-screen sticky top-0 h-screen">
      <SidebarNav />
    </aside>
  )
}
