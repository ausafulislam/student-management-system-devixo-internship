import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { StudentForm } from '@/components/students/StudentForm'
import { createStudent } from '@/services/studentService'

export default function AddStudent() {
  const navigate = useNavigate()

  const handleSubmit = async (values) => {
    try {
      const { student } = await createStudent(values)
      toast.success(`Created student record ${student.studentId} for ${student.name}.`)
      navigate(`/students/${student._id}`)
    } catch (error) {
      toast.error(error.message || 'Unable to create student record.')
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <section>
        <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground">
          Add New Student
        </h1>
        <p className="mt-0.5 text-[14px] text-muted-foreground">
          Enter the student&apos;s information to create a new record.
        </p>
      </section>

      <StudentForm
        submitLabel="Save Student"
        cancelTo="/students"
        showReview={true}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
