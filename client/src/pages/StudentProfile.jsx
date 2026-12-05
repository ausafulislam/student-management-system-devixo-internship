import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  IdCard,
  Mail,
  Phone,
  ShieldCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { StatusBadge } from '@/components/students/StatusBadge'
import { useAuth } from '@/hooks/useAuth'
import { getStudentPortalProfile } from '@/services/studentService'
import { formatDate, getInitials } from '@/lib/formatters'

export default function StudentProfile() {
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
          setError(err.message || 'Failed to load profile.')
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
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-6">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-36 rounded-[16px]" />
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
  const classSummary = student.class?.name
    ? `${student.class.name}${student.class.section ? ` (${student.class.section})` : ''}`
    : 'Class not assigned'

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <Link
          to="/student/dashboard"
          className="inline-flex items-center gap-1.5 self-start text-[14px] font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Back to Dashboard</span>
        </Link>

        <Button
          nativeButton={false}
          render={<Link to="/student/id-card" />}
          className="h-10 rounded-[10px] bg-primary px-4 text-[14px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white self-start sm:self-auto"
        >
          <IdCard className="size-4" aria-hidden="true" />
          <span>View Printable ID Card</span>
        </Button>
      </div>

      {/* Header Card */}
      <Card className="flex flex-col justify-between gap-6 rounded-[16px] border border-border bg-card p-6 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)] md:flex-row md:items-center">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Avatar className="size-20 border-2 border-primary-container shrink-0">
            <AvatarFallback className="bg-background text-foreground text-xl font-semibold">
              {getInitials(student.name)}
            </AvatarFallback>
          </Avatar>

          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground">
                {student.name || user?.name}
              </h1>
              <StatusBadge status={student.status || 'active'} />
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <IdCard className="size-4 text-primary" aria-hidden="true" />
                {student.studentId}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="size-4 text-primary" aria-hidden="true" />
                {student.email}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="size-4 text-primary" aria-hidden="true" />
                {student.course}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1 border-t border-border pt-4 md:border-t-0 md:pt-0 sm:items-end">
          <span className="text-[12px] font-medium text-muted-foreground">
            Portal Account
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[13px] font-medium text-foreground">
            <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
            {user?.username || `${student.studentId}@student.educloud`}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground tabular-nums">
            <Calendar className="size-3.5" aria-hidden="true" />
            Registered {formatDate(student.createdAt)}
          </span>
        </div>
      </Card>

      {/* Detailed Record */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-[16px] border border-border bg-card p-6 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)] lg:col-span-7">
          <h2 className="mb-4 text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
            Personal &amp; Contact Details
          </h2>
          <dl className="grid grid-cols-1 gap-5 text-[13px] sm:grid-cols-2">
            <div>
              <dt className="text-[12px] text-muted-foreground">Full Name</dt>
              <dd className="mt-0.5 font-medium text-foreground">{student.name}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-muted-foreground">Student ID</dt>
              <dd className="mt-0.5 font-medium text-foreground tabular-nums">
                {student.studentId}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-muted-foreground">Email Address</dt>
              <dd className="mt-0.5 font-medium text-foreground">{student.email}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-muted-foreground">Phone Number</dt>
              <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-foreground tabular-nums">
                <Phone className="size-3.5 text-primary" aria-hidden="true" />
                {student.phone}
              </dd>
            </div>
            {student.dateOfBirth && (
              <div>
                <dt className="text-[12px] text-muted-foreground">Date of Birth</dt>
                <dd className="mt-0.5 font-medium text-foreground tabular-nums">
                  {formatDate(student.dateOfBirth)}
                </dd>
              </div>
            )}
            {student.gender && (
              <div>
                <dt className="text-[12px] text-muted-foreground">Gender</dt>
                <dd className="mt-0.5 font-medium text-foreground capitalize">
                  {student.gender}
                </dd>
              </div>
            )}
            <div className="sm:col-span-2">
              <dt className="text-[12px] text-muted-foreground">Residential Address</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {student.address || 'Not provided'}
              </dd>
            </div>
            {(student.guardianName || student.guardianPhone) && (
              <>
                <div>
                  <dt className="text-[12px] text-muted-foreground">Guardian Name</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {student.guardianName || 'Not provided'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] text-muted-foreground">Guardian Phone</dt>
                  <dd className="mt-0.5 font-medium text-foreground tabular-nums">
                    {student.guardianPhone || 'Not provided'}
                  </dd>
                </div>
              </>
            )}
          </dl>
        </Card>

        <Card className="rounded-[16px] border border-border bg-card p-6 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)] lg:col-span-5">
          <h2 className="mb-4 text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
            Academic &amp; Enrollment Info
          </h2>
          <dl className="flex flex-col gap-4 text-[13px]">
            <div className="rounded-[12px] border border-border bg-background p-3.5">
              <dt className="text-[12px] text-muted-foreground">Course / Program</dt>
              <dd className="mt-0.5 font-medium text-foreground">{student.course}</dd>
            </div>
            <div className="rounded-[12px] border border-border bg-background p-3.5">
              <dt className="text-[12px] text-muted-foreground">Assigned Class</dt>
              <dd className="mt-0.5 font-medium text-foreground">{classSummary}</dd>
            </div>
            <div className="rounded-[12px] border border-border bg-background p-3.5">
              <dt className="text-[12px] text-muted-foreground">Enrollment Date</dt>
              <dd className="mt-0.5 font-medium text-foreground tabular-nums">
                {formatDate(student.enrollmentDate || student.createdAt)}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-[12px] text-muted-foreground">
            Student profile details are managed by your institution administrator.
          </p>
        </Card>
      </div>
    </div>
  )
}
