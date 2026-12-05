import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, CalendarDays, ClipboardCheck, MapPin, User, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { StatusBadge } from '@/components/students/StatusBadge'
import { getStudentPortalClass } from '@/services/classService'

export default function StudentClass() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        setLoading(true)
        setError('')
        const res = await getStudentPortalClass()
        if (active) setData(res)
      } catch (err) {
        if (active) setError(err.message || 'Failed to load class information.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-56 rounded-[16px]" />
      </div>
    )
  }

  if (error) {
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

  const cls = data?.class

  if (!cls) {
    return (
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-6">
        <div>
          <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground">
            My Class
          </h1>
          <p className="mt-0.5 text-[14px] text-muted-foreground">
            Assigned class section, advisor, and classroom details.
          </p>
        </div>

        <Card className="flex flex-col items-center justify-center gap-3 rounded-[16px] border border-border bg-card p-10 text-center ring-0">
          <div className="flex size-12 items-center justify-center rounded-full border border-border bg-background text-primary">
            <BookOpen className="size-6" aria-hidden="true" />
          </div>
          <h2 className="text-[18px] font-semibold text-foreground">
            Class not assigned
          </h2>
          <p className="max-w-md text-[13px] text-muted-foreground">
            You have not been assigned to a class section yet. Once your administrator assigns your cohort, your room, advisor, timetable, and attendance will appear here.
          </p>
          <Button
            nativeButton={false}
            variant="outline"
            render={<Link to="/student/dashboard" />}
            className="mt-2 h-9 rounded-[10px] border-outline-strong"
          >
            Back to Dashboard
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground">
            My Class
          </h1>
          <p className="mt-0.5 text-[14px] text-muted-foreground">
            Assigned class section, advisor, and classroom details.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button
            nativeButton={false}
            variant="outline"
            render={<Link to="/student/timetable" />}
            className="h-10 rounded-[10px] border-outline-strong bg-card px-4 text-[13px] font-medium"
          >
            <CalendarDays className="size-4" aria-hidden="true" />
            <span>Class Timetable</span>
          </Button>
          <Button
            nativeButton={false}
            render={<Link to="/student/attendance" />}
            className="h-10 rounded-[10px] bg-primary px-4 text-[13px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white"
          >
            <ClipboardCheck className="size-4" aria-hidden="true" />
            <span>Attendance</span>
          </Button>
        </div>
      </div>

      <Card className="rounded-[16px] border border-border bg-card p-6 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[12px] font-semibold text-foreground">
                {cls.code}
              </span>
              <StatusBadge status={cls.status || 'active'} />
            </div>
            <h2 className="mt-2 text-[22px] leading-7 font-semibold tracking-[-0.3px] text-foreground">
              {cls.name}
            </h2>
            <p className="mt-0.5 text-[14px] text-muted-foreground">
              {cls.course} · Section {cls.section || 'A'}
            </p>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-4 text-[13px] sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-[12px] border border-border bg-background p-4">
            <dt className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
              <User className="size-3.5 text-primary" aria-hidden="true" />
              Advisor / Instructor
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {cls.teacher || 'TBA'}
            </dd>
          </div>
          <div className="rounded-[12px] border border-border bg-background p-4">
            <dt className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
              <MapPin className="size-3.5 text-primary" aria-hidden="true" />
              Classroom
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {cls.room || 'TBA'}
            </dd>
          </div>
          <div className="rounded-[12px] border border-border bg-background p-4">
            <dt className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
              <Users className="size-3.5 text-primary" aria-hidden="true" />
              Cohort Size
            </dt>
            <dd className="mt-1 font-medium text-foreground tabular-nums">
              {data.studentCount || 0} / {cls.capacity || 40} enrolled
            </dd>
          </div>
          <div className="rounded-[12px] border border-border bg-background p-4">
            <dt className="text-[12px] text-muted-foreground">Term &amp; Year</dt>
            <dd className="mt-1 font-medium text-foreground tabular-nums">
              {[cls.semester, cls.academicYear].filter(Boolean).join(' · ') || 'Active term'}
            </dd>
          </div>
        </dl>
      </Card>
    </div>
  )
}
