import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  IdCard,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { StatCard } from '@/components/students/StatCard'
import { StatusBadge } from '@/components/students/StatusBadge'
import { useAuth } from '@/hooks/useAuth'
import { getStudentPortalProfile } from '@/services/studentService'
import { formatDate, getFirstName, getInitials } from '@/lib/formatters'

export default function StudentDashboard() {
  const { user, student: sessionStudent } = useAuth()
  const [profile, setProfile] = useState(sessionStudent || null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        setLoading(true)
        setError('')
        const data = await getStudentPortalProfile()
        if (active && data?.student) {
          setProfile(data.student)
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load your student portal.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  if (loading && !profile) {
    return (
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-80" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-36 rounded-[16px]" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-[16px]" />
      </div>
    )
  }

  if (error && !profile) {
    return (
      <Card className="mx-auto max-w-lg rounded-[16px] border border-border bg-card p-6 text-center ring-0">
        <p className="text-[15px] font-medium text-foreground">{error}</p>
        <Button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 h-9 rounded-[10px] bg-primary text-primary-foreground cursor-pointer"
        >
          Retry
        </Button>
      </Card>
    )
  }

  const student = profile || {}
  const displayName = student.name || user?.name || 'Student'
  const classNameLabel = student.class?.name
    ? `${student.class.name}${student.class.section ? ` (${student.class.section})` : ''}`
    : 'Not assigned'

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h1 className="text-[28px] leading-9 font-semibold tracking-[-0.4px] text-foreground">
            Welcome, {getFirstName(displayName)}
          </h1>
          <p className="mt-1 text-[14px] text-muted-foreground">
            Your academic profile, assigned class, schedule, attendance, and ID card overview.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Button
            nativeButton={false}
            variant="outline"
            render={<Link to="/student/profile" />}
            className="h-10 rounded-[10px] border-outline-strong bg-card px-4 text-[14px] font-medium hover:bg-secondary"
          >
            <User className="size-4" aria-hidden="true" />
            <span>My Profile</span>
          </Button>
          <Button
            nativeButton={false}
            render={<Link to="/student/id-card" />}
            className="h-10 rounded-[10px] bg-primary px-4 text-[14px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white"
          >
            <IdCard className="size-4" aria-hidden="true" />
            <span>View ID Card</span>
          </Button>
        </div>
      </section>

      {/* 4 Portal Stat Tiles */}
      <section
        aria-label="Student portal overview"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 lg:gap-5"
      >
        <StatCard
          title="Student ID"
          value={student.studentId || 'N/A'}
          icon={IdCard}
          to="/student/id-card"
          badgeTone="primary"
          badge={student.status === 'inactive' ? 'Inactive' : 'Active'}
          subtitle="Printable institutional ID card"
        />
        <StatCard
          title="Course / Program"
          value={student.course || 'N/A'}
          icon={BookOpen}
          to="/student/profile"
          badgeTone="neutral"
          badge="Enrolled"
          subtitle={`Registered ${formatDate(student.enrollmentDate || student.createdAt)}`}
        />
        <StatCard
          title="Assigned Class"
          value={classNameLabel}
          icon={ShieldCheck}
          to="/student/class"
          badgeTone={student.class ? 'success' : 'neutral'}
          badge={student.class ? 'Assigned' : 'Pending'}
          subtitle={
            student.class?.room
              ? `Room ${student.class.room}`
              : 'Class section assignment'
          }
        />
        <StatCard
          title="Attendance & Schedule"
          value="View Log"
          icon={ClipboardCheck}
          to="/student/attendance"
          badgeTone="neutral"
          badge="Records"
          subtitle="Track attendance and weekly timetable"
        />
      </section>

      {/* Main Content Grid */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-[16px] border border-border bg-card p-6 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)] lg:col-span-7">
          <div className="mb-5 flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <Avatar className="size-14 border-2 border-primary-container shrink-0">
                <AvatarFallback className="bg-background text-foreground text-base font-semibold">
                  {getInitials(displayName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="truncate text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
                    {displayName}
                  </h2>
                  <StatusBadge status={student.status || 'active'} />
                </div>
                <p className="mt-1 truncate text-[13px] text-muted-foreground tabular-nums">
                  {student.studentId || 'Student'} · {student.course || 'Program'}
                </p>
              </div>
            </div>

            <Link
              to="/student/profile"
              className="text-[13px] font-medium text-[#003907] hover:underline shrink-0"
            >
              Full Profile
            </Link>
          </div>

          <dl className="grid grid-cols-1 gap-4 text-[13px] sm:grid-cols-2">
            <div className="rounded-[12px] border border-border bg-background p-3.5">
              <dt className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                <Mail className="size-3.5 text-primary" aria-hidden="true" />
                Email Address
              </dt>
              <dd className="mt-1 truncate font-medium text-foreground">
                {student.email || 'Not provided'}
              </dd>
            </div>
            <div className="rounded-[12px] border border-border bg-background p-3.5">
              <dt className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                <Phone className="size-3.5 text-primary" aria-hidden="true" />
                Phone Number
              </dt>
              <dd className="mt-1 font-medium text-foreground tabular-nums">
                {student.phone || 'Not provided'}
              </dd>
            </div>
            <div className="rounded-[12px] border border-border bg-background p-3.5">
              <dt className="text-[12px] text-muted-foreground">Login Username</dt>
              <dd className="mt-1 truncate font-mono text-[12px] font-medium text-foreground">
                {user?.username || `${student.studentId}@student.educloud`}
              </dd>
            </div>
            <div className="rounded-[12px] border border-border bg-background p-3.5">
              <dt className="text-[12px] text-muted-foreground">Registration Date</dt>
              <dd className="mt-1 font-medium text-foreground tabular-nums">
                {formatDate(student.createdAt)}
              </dd>
            </div>
          </dl>
        </Card>

        <Card className="rounded-[16px] border border-border bg-card p-6 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)] lg:col-span-5">
          <h2 className="mb-4 text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
            Portal Quick Links
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/student/class"
              className="flex flex-col items-center justify-center gap-2 rounded-[12px] border border-border bg-background px-3 py-4 text-center transition-colors hover:border-primary"
            >
              <span className="flex size-10 items-center justify-center rounded-[12px] border border-border bg-card text-primary">
                <BookOpen className="size-5" aria-hidden="true" />
              </span>
              <span className="text-[12px] font-medium text-foreground">My Class</span>
            </Link>

            <Link
              to="/student/timetable"
              className="flex flex-col items-center justify-center gap-2 rounded-[12px] border border-border bg-background px-3 py-4 text-center transition-colors hover:border-primary"
            >
              <span className="flex size-10 items-center justify-center rounded-[12px] border border-border bg-card text-primary">
                <CalendarDays className="size-5" aria-hidden="true" />
              </span>
              <span className="text-[12px] font-medium text-foreground">Timetable</span>
            </Link>

            <Link
              to="/student/attendance"
              className="flex flex-col items-center justify-center gap-2 rounded-[12px] border border-border bg-background px-3 py-4 text-center transition-colors hover:border-primary"
            >
              <span className="flex size-10 items-center justify-center rounded-[12px] border border-border bg-card text-primary">
                <ClipboardCheck className="size-5" aria-hidden="true" />
              </span>
              <span className="text-[12px] font-medium text-foreground">Attendance</span>
            </Link>

            <Link
              to="/student/id-card"
              className="flex flex-col items-center justify-center gap-2 rounded-[12px] border border-border bg-background px-3 py-4 text-center transition-colors hover:border-primary"
            >
              <span className="flex size-10 items-center justify-center rounded-[12px] border border-border bg-card text-primary">
                <IdCard className="size-5" aria-hidden="true" />
              </span>
              <span className="text-[12px] font-medium text-foreground">ID Card</span>
            </Link>
          </div>
          <p className="mt-4 text-[12px] text-muted-foreground">
            Need updates to your record or password? Contact your EduCloud administrator.
          </p>
        </Card>
      </section>
    </div>
  )
}
