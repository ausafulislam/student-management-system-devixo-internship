import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { StudentForm } from '@/components/students/StudentForm'
import { CredentialsDialog } from '@/components/students/CredentialsDialog'
import { createStudent } from '@/services/studentService'

export default function AddStudent() {
  const navigate = useNavigate()
  const [createdInfo, setCreatedInfo] = useState(null)

  const handleSubmit = async (values) => {
    try {
      const { student, credentials } = await createStudent(values)
      toast.success(`Created student record ${student.studentId} for ${student.name}.`)

      if (credentials?.password) {
        setCreatedInfo({
          student,
          credentials,
        })
      } else {
        navigate(`/admin/students/${student._id}`)
      }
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
          Enter the student&apos;s information and optional portal login password.
        </p>
      </section>

      <StudentForm
        mode="add"
        submitLabel="Save Student"
        cancelTo="/admin/students"
        showReview={true}
        onSubmit={handleSubmit}
      />

      <CredentialsDialog
        open={Boolean(createdInfo)}
        onOpenChange={(open) => {
          if (!open && createdInfo?.student?._id) {
            const targetId = createdInfo.student._id
            setCreatedInfo(null)
            navigate(`/admin/students/${targetId}`)
          }
        }}
        studentName={createdInfo?.student?.name}
        credentials={createdInfo?.credentials}
      />
    </div>
  )
}
