import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Clock, MapPin, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { DAYS_OF_WEEK, getStudentPortalTimetable } from '@/services/timetableService'

export default function StudentTimetable() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        setError('')
        const res = await getStudentPortalTimetable()
        if (active) setData(res)
      } catch (err) {
        if (active) setError(err.message || 'Failed to load timetable.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  const grouped = useMemo(() => {
    const entries = data?.entries || []
    return DAYS_OF_WEEK.map((day) => ({
      day,
      items: entries.filter((item) => item.dayOfWeek === day),
    }))
  }, [data])

  if (loading) {
    return (
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6">
        <Skeleton className="h-9 w-56" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-44 rounded-[16px]" />
          ))}
        </div>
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
  const entries = data?.entries || []

  if (!cls) {
    return (
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-6">
        <div>
          <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground">
            Weekly Timetable
          </h1>
          <p className="mt-0.5 text-[14px] text-muted-foreground">
            Your weekly lecture schedule across Monday through Saturday.
          </p>
        </div>

        <Card className="flex flex-col items-center justify-center gap-3 rounded-[16px] border border-border bg-card p-10 text-center ring-0">
          <CalendarDays className="size-8 text-primary" aria-hidden="true" />
          <h2 className="text-[18px] font-semibold text-foreground">
            Class not assigned
          </h2>
          <p className="max-w-md text-[13px] text-muted-foreground">
            Your weekly timetable will appear once an administrator assigns you to a class section.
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
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground">
            Weekly Timetable
          </h1>
          <p className="mt-0.5 text-[14px] text-muted-foreground">
            {cls.name} ({cls.code}) · {entries.length}{' '}
            {entries.length === 1 ? 'scheduled session' : 'scheduled sessions'}
          </p>
        </div>
        <Button
          nativeButton={false}
          variant="outline"
          render={<Link to="/student/class" />}
          className="h-9 rounded-[10px] border-outline-strong bg-card px-4 text-[13px] font-medium self-start sm:self-auto"
        >
          View Class Info
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {grouped.map(({ day, items }) => (
          <Card
            key={day}
            className="flex flex-col rounded-[16px] border border-border bg-card p-5 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]"
          >
            <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-[16px] font-semibold text-foreground">{day}</h2>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
                {items.length} {items.length === 1 ? 'session' : 'sessions'}
              </span>
            </div>

            {items.length === 0 ? (
              <p className="py-6 text-center text-[13px] text-muted-foreground">
                No classes scheduled.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {items.map((item) => (
                  <li
                    key={item._id}
                    className="rounded-[12px] border border-border bg-background p-3.5"
                  >
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary-container px-2 py-0.5 text-[11px] font-semibold text-on-primary-container tabular-nums">
                      <Clock className="size-3" aria-hidden="true" />
                      {item.startTime} - {item.endTime}
                    </span>
                    <p className="mt-1.5 font-medium text-[14px] text-foreground">
                      {item.subject}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <User className="size-3.5 text-primary" aria-hidden="true" />
                        {item.teacher}
                      </span>
                      {(item.room || cls.room) && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3.5 text-primary" aria-hidden="true" />
                          {item.room || cls.room}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        ))}
      </div>
    </div>
  )
}
