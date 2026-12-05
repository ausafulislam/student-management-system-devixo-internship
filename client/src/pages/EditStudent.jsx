import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { StudentForm } from '@/components/students/StudentForm'
import { getStudent, updateStudent } from '@/services/studentService'
import { formatDate } from '@/lib/formatters'

export default function EditStudent() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [student, setStudent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        setLoading(true)
        const res = await getStudent(id)
        if (active) {
          setStudent(res.student)
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Student not found.')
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
  }, [id])

  const handleSubmit = async (values) => {
    try {
      const { student: updated } = await updateStudent(id, values)
      toast.success(`Updated record for ${updated.name}.`)
      navigate(`/admin/students/${updated._id}`)
    } catch (err) {
      toast.error(err.message || 'Unable to update student record.')
    }
  }

  if (loading) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-52" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-64 w-full rounded-[16px]" />
        <Skeleton className="h-48 w-full rounded-[16px]" />
      </div>
    )
  }

  if (error || !student) {
    return (
      <Card className="mx-auto flex w-full max-w-lg flex-col items-center gap-3 rounded-[16px] border border-border bg-card p-8 text-center ring-0">
        <h1 className="text-[18px] font-semibold text-foreground">
          Student Record Not Found
        </h1>
        <p className="text-[13px] text-muted-foreground">
          {error || 'The requested student record could not be loaded.'}
        </p>
        <Button
          nativeButton={false}
          variant="outline"
          render={<Link to="/admin/students" />}
          className="mt-2 h-9 rounded-[10px] border-outline-strong"
        >
          Back to Students
        </Button>
      </Card>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground">
              Edit Student
            </h1>
            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[12px] font-medium text-foreground tabular-nums">
              {student.studentId}
            </span>
          </div>
          <p className="mt-0.5 text-[14px] text-muted-foreground">
            Update student profile, Student ID, contact details, and academic enrollment.
          </p>
        </div>

        <p className="text-[12px] font-medium text-muted-foreground tabular-nums">
          Last updated {formatDate(student.updatedAt || student.createdAt)}
        </p>
      </section>

      <StudentForm
        mode="edit"
        initialStudentId={student.studentId}
        registrationDateLabel={formatDate(student.createdAt)}
        submitLabel="Save Changes"
        cancelTo={`/admin/students/${student._id}`}
        showReview={false}
        defaultValues={{
          studentId: student.studentId,
          name: student.name,
          email: student.email,
          phone: student.phone,
          address: student.address || '',
          course: student.course,
          status: student.status === 'inactive' ? 'inactive' : 'active',
          class: student.class?._id || '',
          guardianName: student.guardianName || '',
          guardianPhone: student.guardianPhone || '',
          dateOfBirth: student.dateOfBirth
            ? new Date(student.dateOfBirth).toISOString().slice(0, 10)
            : '',
          gender: student.gender || '',
          enrollmentDate: student.enrollmentDate
            ? new Date(student.enrollmentDate).toISOString().slice(0, 10)
            : '',
        }}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
