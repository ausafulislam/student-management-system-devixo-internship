import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { StudentIdCard } from '@/components/students/StudentIdCard'
import { useAuth } from '@/hooks/useAuth'
import { getStudentPortalProfile } from '@/services/studentService'

export default function StudentIdCardPage() {
  const { student: sessionStudent } = useAuth()
  const [profile, setProfile] = useState(sessionStudent || null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        setError('')
        const res = await getStudentPortalProfile()
        if (active && res?.student) {
          setProfile(res.student)
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load student ID card.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  if (loading && !profile) {
    return (
      <div className="mx-auto flex w-full max-w-[900px] flex-col gap-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="mx-auto h-80 w-full max-w-[460px] rounded-[16px]" />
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

  return (
    <div className="mx-auto flex w-full max-w-[900px] flex-col gap-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center print:hidden">
        <div>
          <Link
            to="/student/dashboard"
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="mt-2 text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground">
            Printable Student ID Card
          </h1>
          <p className="mt-0.5 text-[14px] text-muted-foreground">
            Preview your official EduCloud identification card and print it directly from your browser.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => window.print()}
          className="h-10 rounded-[10px] bg-primary px-4 text-[14px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white self-start sm:self-auto cursor-pointer"
        >
          <Printer className="size-4" aria-hidden="true" />
          <span>Print ID Card</span>
        </Button>
      </div>

      <div className="py-2 print:py-0">
        <StudentIdCard student={profile} />
      </div>

      <p className="mx-auto max-w-[460px] rounded-[12px] border border-border bg-card px-4 py-3 text-center text-[12px] text-muted-foreground print:hidden">
        Tip: In your browser print dialog, enable background graphics for full institutional badge styling.
      </p>
    </div>
  )
}
