import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Download,
  GraduationCap,
  MoreHorizontal,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { StatCard } from '@/components/students/StatCard'
import { StatusBadge } from '@/components/students/StatusBadge'
import { EnrollmentChart } from '@/components/students/EnrollmentChart'
import { DistributionChart } from '@/components/students/DistributionChart'
import { useAuth } from '@/hooks/useAuth'
import {
  exportStudentsCsv,
  getStudentStats,
  listStudents,
} from '@/services/studentService'
import {
  formatDate,
  formatNumber,
  getFirstName,
  getInitials,
} from '@/lib/formatters'

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        setLoading(true)
        const data = await getStudentStats()
        if (active) {
          setStats(data)
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load dashboard metrics.')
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

  const handleExportReport = async () => {
    try {
      const res = await listStudents({ page: 1, limit: 100 })
      if (res.students.length === 0) {
        toast.info('No student records available to export.')
        return
      }
      exportStudentsCsv(res.students)
      toast.success(`Exported ${res.students.length} student records to CSV.`)
    } catch (err) {
      toast.error(err.message || 'Failed to export report.')
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-4 w-80" />
          </div>
          <div className="flex gap-3">
            <Skeleton className="h-10 w-32 rounded-[10px]" />
            <Skeleton className="h-10 w-32 rounded-[10px]" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-36 rounded-[16px]" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <Skeleton className="h-80 rounded-[16px] xl:col-span-7" />
          <Skeleton className="h-80 rounded-[16px] xl:col-span-5" />
        </div>
        <Skeleton className="h-72 rounded-[16px]" />
      </div>
    )
  }

  if (error || !stats) {
    return (
      <Card className="rounded-[16px] border border-border bg-card p-6 text-center ring-0">
        <p className="text-[15px] font-medium text-foreground">
          {error || 'Unable to load dashboard metrics.'}
        </p>
        <Button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 h-9 rounded-[10px] bg-primary text-primary-foreground"
        >
          Retry
        </Button>
      </Card>
    )
  }

  const activePct = stats.totalStudents
    ? Math.round((stats.activeStudents / stats.totalStudents) * 100)
    : 0

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h1 className="text-[28px] leading-9 font-semibold tracking-[-0.4px] text-foreground">
            Welcome back, {getFirstName(user?.name)}
          </h1>
          <p className="mt-1 text-[14px] text-muted-foreground">
            Here&apos;s what&apos;s happening at your institution today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Button
            nativeButton={false}
            variant="outline"
            render={<Link to="/admin/students" />}
            className="h-10 rounded-[10px] border-outline-strong bg-card px-4 text-[14px] font-medium hover:bg-secondary"
          >
            View All Students
          </Button>
          <Button
            nativeButton={false}
            render={<Link to="/admin/students/add" />}
            className="h-10 rounded-[10px] bg-primary px-4 text-[14px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white"
          >
            <UserPlus className="size-[18px]" aria-hidden="true" />
            <span>Add Student</span>
          </Button>
        </div>
      </section>

      {/* 4 KPI Stat Cards */}
      <section
        aria-label="Key institutional metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 lg:gap-5"
      >
        <StatCard
          title="Total Students"
          value={formatNumber(stats.totalStudents)}
          icon={GraduationCap}
          to="/admin/students"
          badgeTone="neutral"
          badge="All Records"
          subtitle="Across all enrolled cohorts"
        />
        <StatCard
          title="New This Week"
          value={formatNumber(stats.newThisWeek)}
          icon={UserPlus}
          to="/admin/students"
          badgeTone="primary"
          badge="Last 7 Days"
          subtitle="Recent student registrations"
        />
        <StatCard
          title="Courses"
          value={formatNumber(stats.totalCourses)}
          icon={BookOpen}
          badgeTone="neutral"
          badge="Active Catalog"
          subtitle="Programs with enrolled students"
        />
        <StatCard
          title="Active Students"
          value={formatNumber(stats.activeStudents)}
          icon={UserCheck}
          to="/admin/students?status=active"
          badgeTone="primary"
          badge={`${activePct}% active`}
          subtitle={`${formatNumber(stats.inactiveStudents)} inactive`}
        />
      </section>

      {/* Analytics Row */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-stretch">
        <div className="xl:col-span-7">
          <EnrollmentChart
            students={stats.studentsSample}
            totalStudents={stats.totalStudents}
          />
        </div>
        <div className="xl:col-span-5">
          <DistributionChart
            distribution={stats.distribution}
            totalStudents={stats.totalStudents}
          />
        </div>
      </section>

      {/* Bottom Row: Recent Registrations + Quick Actions & Activity */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        <Card className="overflow-hidden rounded-[16px] border border-border bg-card p-0 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)] xl:col-span-8">
          <div className="flex flex-col justify-between gap-2 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h2 className="text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
                Recent Registrations
              </h2>
              <p className="text-[13px] text-muted-foreground">
                Latest five student enrollments across departments
              </p>
            </div>
            <Link
              to="/admin/students"
              className="inline-flex items-center gap-1 self-start text-[14px] font-medium text-[#003907] hover:underline sm:self-auto"
            >
              <span>View All Students</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          {stats.recent.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
              <p className="text-[14px] font-medium text-foreground">
                No student registrations yet
              </p>
              <p className="text-[13px] text-muted-foreground">
                Add your first student to see recent enrollments here.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-background">
                <TableRow className="border-border hover:bg-background">
                  <TableHead className="px-4 py-3 text-[12px] font-medium text-muted-foreground">
                    Student
                  </TableHead>
                  <TableHead className="px-4 py-3 text-[12px] font-medium text-muted-foreground">
                    Student ID
                  </TableHead>
                  <TableHead className="px-4 py-3 text-[12px] font-medium text-muted-foreground">
                    Course
                  </TableHead>
                  <TableHead className="px-4 py-3 text-[12px] font-medium text-muted-foreground">
                    Registration Date
                  </TableHead>
                  <TableHead className="px-4 py-3 text-[12px] font-medium text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="px-4 py-3 text-right text-[12px] font-medium text-muted-foreground">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recent.map((student) => (
                  <TableRow
                    key={student._id}
                    onClick={() => navigate(`/admin/students/${student._id}`)}
                    className="cursor-pointer border-border hover:bg-background"
                  >
                    <TableCell className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9 border border-border">
                          <AvatarFallback className="bg-background text-foreground text-xs font-semibold">
                            {getInitials(student.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-medium text-foreground">
                            {student.name}
                          </p>
                          <p className="truncate text-[12px] text-muted-foreground">
                            {student.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-[13px] text-foreground tabular-nums">
                      {student.studentId}
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-[13px] text-foreground">
                      {student.course}
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-[13px] text-muted-foreground tabular-nums">
                      {formatDate(student.createdAt)}
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <StatusBadge status={student.status} />
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-right">
                      <Button
                        nativeButton={false}
                        variant="ghost"
                        size="icon-sm"
                        render={<Link to={`/admin/students/${student._id}`} />}
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`View ${student.name}`}
                        className="text-muted-foreground hover:bg-secondary hover:text-foreground"
                      >
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>

        <div className="flex flex-col gap-6 xl:col-span-4">
          <Card className="rounded-[16px] border border-border bg-card p-5 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
            <h2 className="mb-4 text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/admin/students/add"
                className="flex flex-col items-center justify-center gap-2 rounded-[12px] border border-border bg-background px-2 py-3.5 text-center transition-colors hover:border-primary"
              >
                <span className="flex size-10 items-center justify-center rounded-[12px] border border-border bg-card text-primary">
                  <UserPlus className="size-5" aria-hidden="true" />
                </span>
                <span className="text-[12px] font-medium text-foreground">
                  Add Student
                </span>
              </Link>

              <Link
                to="/admin/students"
                className="flex flex-col items-center justify-center gap-2 rounded-[12px] border border-border bg-background px-2 py-3.5 text-center transition-colors hover:border-primary"
              >
                <span className="flex size-10 items-center justify-center rounded-[12px] border border-border bg-card text-primary">
                  <Users className="size-5" aria-hidden="true" />
                </span>
                <span className="text-[12px] font-medium text-foreground">
                  View Students
                </span>
              </Link>

              <Link
                to="/admin/students?status=active"
                className="flex flex-col items-center justify-center gap-2 rounded-[12px] border border-border bg-background px-2 py-3.5 text-center transition-colors hover:border-primary"
              >
                <span className="flex size-10 items-center justify-center rounded-[12px] border border-border bg-card text-primary">
                  <UserCheck className="size-5" aria-hidden="true" />
                </span>
                <span className="text-[12px] font-medium text-foreground">
                  Active Students
                </span>
              </Link>

              <button
                type="button"
                onClick={handleExportReport}
                className="flex flex-col items-center justify-center gap-2 rounded-[12px] border border-border bg-background px-2 py-3.5 text-center transition-colors hover:border-primary cursor-pointer"
              >
                <span className="flex size-10 items-center justify-center rounded-[12px] border border-border bg-card text-primary">
                  <Download className="size-5" aria-hidden="true" />
                </span>
                <span className="text-[12px] font-medium text-foreground">
                  Generate Report
                </span>
              </button>
            </div>
          </Card>

          <Card className="rounded-[16px] border border-border bg-card p-5 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
                Admission Activity
              </h2>
              <span className="text-[12px] font-medium text-muted-foreground">
                Latest
              </span>
            </div>

            {stats.recent.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">
                Recent admission events will appear here.
              </p>
            ) : (
              <ul className="flex flex-col gap-3.5">
                {stats.recent.slice(0, 3).map((item, idx) => (
                  <li key={item._id} className="flex items-start gap-3">
                    <span
                      className={`mt-1.5 size-2 shrink-0 rounded-full ${
                        idx === 0
                          ? 'bg-primary'
                          : idx === 1
                          ? 'bg-brand-secondary'
                          : 'bg-outline-strong'
                      }`}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-[13px] text-foreground">
                        <span className="font-medium">{item.name}</span> enrolled in{' '}
                        {item.course}
                      </p>
                      <p className="mt-0.5 text-[12px] text-muted-foreground tabular-nums">
                        {formatDate(item.createdAt)} · {item.studentId}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </section>
    </div>
  )
}
