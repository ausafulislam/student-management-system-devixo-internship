import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, ClipboardCheck, Clock, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { StatCard } from '@/components/students/StatCard'
import { getStudentPortalAttendance } from '@/services/attendanceService'
import { formatDate } from '@/lib/formatters'
import { cn } from '@/lib/utils'

const BADGE_CLASSES = {
  present: 'bg-success-container text-[#003907]',
  absent: 'bg-error-container text-[#690005]',
  late: 'bg-warning-container text-[#78350F]',
  leave: 'bg-secondary text-foreground',
}

export default function StudentAttendance() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        setError('')
        const res = await getStudentPortalAttendance()
        if (active) setData(res)
      } catch (err) {
        if (active) setError(err.message || 'Failed to load attendance history.')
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
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6">
        <Skeleton className="h-9 w-56" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-[16px]" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-[16px]" />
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

  const summary = data?.summary || { total: 0, present: 0, absent: 0, late: 0, leave: 0, percentage: 0 }
  const records = data?.records || []

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground">
            My Attendance
          </h1>
          <p className="mt-0.5 text-[14px] text-muted-foreground">
            {data?.class
              ? `${data.class.name} (${data.class.code}) attendance summary and daily log.`
              : 'Your daily attendance history and overall percentage.'}
          </p>
        </div>

        <Button
          nativeButton={false}
          variant="outline"
          render={<Link to="/student/dashboard" />}
          className="h-9 rounded-[10px] border-outline-strong bg-card px-4 text-[13px] font-medium self-start sm:self-auto"
        >
          Back to Dashboard
        </Button>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Attendance Rate"
          value={`${summary.percentage}%`}
          icon={ClipboardCheck}
          badgeTone="primary"
          badge={`${summary.total} days`}
          subtitle="Present & late sessions"
        />
        <StatCard
          title="Present"
          value={String(summary.present)}
          icon={CheckCircle2}
          badgeTone="success"
          badge="On Time"
          subtitle="Recorded present days"
        />
        <StatCard
          title="Absent"
          value={String(summary.absent)}
          icon={XCircle}
          badgeTone="neutral"
          badge="Missed"
          subtitle="Recorded absences"
        />
        <StatCard
          title="Late / Leave"
          value={String(summary.late + summary.leave)}
          icon={Clock}
          badgeTone="neutral"
          badge={`${summary.late} late / ${summary.leave} leave`}
          subtitle="Late or approved leave"
        />
      </section>

      <Card className="overflow-hidden rounded-[16px] border border-border bg-card p-0 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
        {records.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
            <ClipboardCheck className="size-8 text-primary" aria-hidden="true" />
            <h2 className="text-[18px] font-semibold text-foreground">
              {data?.class ? 'No attendance recorded yet' : 'Class not assigned'}
            </h2>
            <p className="max-w-md text-[13px] text-muted-foreground">
              {data?.class
                ? 'Daily attendance marks recorded by your administrator will appear here.'
                : 'Attendance records begin once your administrator assigns you to a class section.'}
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-background">
              <TableRow className="border-border">
                <TableHead className="px-4 py-3 text-[12px]">Date</TableHead>
                <TableHead className="px-4 py-3 text-[12px]">Class</TableHead>
                <TableHead className="px-4 py-3 text-[12px]">Status</TableHead>
                <TableHead className="px-4 py-3 text-[12px]">Remarks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((rec) => (
                <TableRow key={rec._id} className="border-border">
                  <TableCell className="px-4 py-3 text-[13px] font-medium text-foreground tabular-nums">
                    {formatDate(rec.date)}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-[13px] text-muted-foreground">
                    {rec.class?.name ? `${rec.class.name} (${rec.class.code})` : 'Assigned Class'}
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <span
                      className={cn(
                        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-medium capitalize',
                        BADGE_CLASSES[rec.status] || 'bg-secondary text-foreground'
                      )}
                    >
                      {rec.status}
                    </span>
                  </TableCell>
                  <TableCell className="px-4 py-3 text-[13px] text-muted-foreground">
                    {rec.remarks || 'None'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  )
}
