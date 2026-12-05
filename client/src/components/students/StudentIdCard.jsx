import { BookOpen, Calendar, IdCard, Mail, Phone, ShieldCheck } from 'lucide-react'
import { EduCloudLogo } from '@/components/layout/EduCloudLogo'
import { StatusBadge } from '@/components/students/StatusBadge'
import { formatDate, getInitials } from '@/lib/formatters'

export function StudentIdCard({ student }) {
  if (!student) return null

  const issuedDate = student.enrollmentDate || student.createdAt
  const baseYear = issuedDate
    ? new Date(issuedDate).getFullYear()
    : new Date().getFullYear()
  const validThroughYear = Number.isNaN(baseYear)
    ? new Date().getFullYear() + 1
    : baseYear + 1

  const classLabel = student.class?.name
    ? `${student.class.name}${student.class.section ? ` (${student.class.section})` : ''}`
    : 'Unassigned'

  return (
    <article
      aria-label={`Student ID Card for ${student.name}`}
      className="mx-auto w-full max-w-[460px] overflow-hidden rounded-[16px] border border-outline-strong bg-card text-foreground shadow-[0_1px_2px_rgba(13,23,15,0.06)] print:shadow-none"
    >
      {/* Top Institutional Banner */}
      <div className="flex items-center justify-between gap-3 border-b border-border bg-background px-5 py-4">
        <EduCloudLogo size={28} />
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold tracking-[0.4px] uppercase text-muted-foreground">
            Student ID Card
          </span>
          <StatusBadge status={student.status || 'active'} />
        </div>
      </div>

      {/* Main Card Body */}
      <div className="flex flex-col gap-5 p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-primary-container bg-background text-[20px] font-semibold text-foreground">
            {getInitials(student.name)}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[20px] leading-7 font-semibold tracking-[-0.2px] text-foreground">
              {student.name}
            </h2>
            <p className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-[13px] font-semibold text-[#003907] tabular-nums">
              <IdCard className="size-4 text-primary" aria-hidden="true" />
              <span>{student.studentId}</span>
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-3 rounded-[12px] border border-border bg-background p-4 text-[13px] sm:grid-cols-2">
          <div>
            <dt className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.3px] text-muted-foreground">
              <BookOpen className="size-3.5 text-primary" aria-hidden="true" />
              Course / Program
            </dt>
            <dd className="mt-0.5 font-medium text-foreground">{student.course}</dd>
          </div>

          <div>
            <dt className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.3px] text-muted-foreground">
              <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
              Class / Section
            </dt>
            <dd className="mt-0.5 font-medium text-foreground">{classLabel}</dd>
          </div>

          <div>
            <dt className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.3px] text-muted-foreground">
              <Mail className="size-3.5 text-primary" aria-hidden="true" />
              Email
            </dt>
            <dd className="mt-0.5 truncate font-medium text-foreground">
              {student.email}
            </dd>
          </div>

          <div>
            <dt className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.3px] text-muted-foreground">
              <Phone className="size-3.5 text-primary" aria-hidden="true" />
              Phone
            </dt>
            <dd className="mt-0.5 font-medium text-foreground tabular-nums">
              {student.phone}
            </dd>
          </div>

          <div>
            <dt className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.3px] text-muted-foreground">
              <Calendar className="size-3.5 text-primary" aria-hidden="true" />
              Enrolled
            </dt>
            <dd className="mt-0.5 font-medium text-foreground tabular-nums">
              {formatDate(issuedDate)}
            </dd>
          </div>

          <div>
            <dt className="text-[11px] font-medium uppercase tracking-[0.3px] text-muted-foreground">
              Validity
            </dt>
            <dd className="mt-0.5 font-medium text-foreground tabular-nums">
              Valid through Dec {validThroughYear}
            </dd>
          </div>
        </dl>
      </div>

      {/* Institutional Footer */}
      <div className="flex items-center justify-between gap-2 border-t border-border bg-background px-5 py-3 text-[11px] text-muted-foreground">
        <span className="font-medium text-foreground">EduCloud Academic Portal</span>
        <span>Property of Institution</span>
      </div>
    </article>
  )
}
