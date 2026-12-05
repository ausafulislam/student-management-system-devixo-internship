import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useForm, useWatch, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { COURSES, STUDENT_STATUSES } from '@/lib/formatters'

const phoneRegex = /^[+\d][\d\s-]{9,14}$/

const studentFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(60, 'Name must be at most 60 characters'),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z
    .string()
    .trim()
    .regex(
      phoneRegex,
      'Phone must be 10 to 15 characters using digits, spaces, +, or -'
    ),
  address: z
    .string()
    .trim()
    .max(200, 'Address must be at most 200 characters')
    .optional(),
  course: z
    .string()
    .trim()
    .min(1, 'Course is required')
    .max(100, 'Course must be at most 100 characters'),
  status: z.enum(['active', 'inactive']),
})

export function StudentForm({
  defaultValues,
  studentIdLabel,
  registrationDateLabel,
  submitLabel = 'Save Student',
  cancelTo = '/students',
  showReview = false,
  onSubmit,
}) {
  const courseOptions = useMemo(() => {
    const initialCourse = defaultValues?.course
    if (initialCourse && !COURSES.includes(initialCourse)) {
      return [initialCourse, ...COURSES]
    }
    return COURSES
  }, [defaultValues?.course])

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      address: '',
      course: COURSES[0],
      status: 'active',
      ...defaultValues,
    },
  })

  const watched = useWatch({ control })
  const statusLabel =
    STUDENT_STATUSES.find((s) => s.value === watched.status)?.label || 'Active'

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>
      {/* Section A: Personal & Contact Information */}
      <Card className="rounded-[16px] border border-border bg-card p-5 sm:p-6 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
        <div className="mb-5 border-b border-border pb-4">
          <h2 className="text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
            Personal &amp; Contact Information
          </h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            Core student identity, institutional email, phone, and address.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel htmlFor="student-name" className="text-[12px] font-medium text-foreground">
              Full Name <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="student-name"
              placeholder="e.g., Aisha Khan"
              aria-invalid={Boolean(errors.name)}
              className="h-10 rounded-[10px] border-outline-strong bg-card px-3 text-[14px]"
              {...register('name')}
            />
            <FieldError errors={errors.name ? [errors.name] : undefined} />
          </Field>

          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor="student-email" className="text-[12px] font-medium text-foreground">
              Email Address <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="student-email"
              type="email"
              placeholder="student@educloud.edu"
              aria-invalid={Boolean(errors.email)}
              className="h-10 rounded-[10px] border-outline-strong bg-card px-3 text-[14px]"
              {...register('email')}
            />
            <FieldError errors={errors.email ? [errors.email] : undefined} />
          </Field>

          <Field data-invalid={Boolean(errors.phone)}>
            <FieldLabel htmlFor="student-phone" className="text-[12px] font-medium text-foreground">
              Phone Number <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="student-phone"
              type="tel"
              placeholder="+1 555 234-8910"
              aria-invalid={Boolean(errors.phone)}
              className="h-10 rounded-[10px] border-outline-strong bg-card px-3 text-[14px] tabular-nums"
              {...register('phone')}
            />
            <FieldError errors={errors.phone ? [errors.phone] : undefined} />
          </Field>

          <Field data-invalid={Boolean(errors.address)}>
            <FieldLabel htmlFor="student-address" className="text-[12px] font-medium text-foreground">
              Residential Address
            </FieldLabel>
            <Input
              id="student-address"
              placeholder="Street address, city, postal code"
              aria-invalid={Boolean(errors.address)}
              className="h-10 rounded-[10px] border-outline-strong bg-card px-3 text-[14px]"
              {...register('address')}
            />
            <FieldError errors={errors.address ? [errors.address] : undefined} />
          </Field>
        </div>
      </Card>

      {/* Section B: Academic Enrollment */}
      <Card className="rounded-[16px] border border-border bg-card p-5 sm:p-6 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
        <div className="mb-5 border-b border-border pb-4">
          <h2 className="text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
            Academic Information
          </h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            Course assignment, enrollment status, and server-issued student ID.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="student-id-ro" className="text-[12px] font-medium text-foreground">
              Student ID
            </FieldLabel>
            <Input
              id="student-id-ro"
              value={studentIdLabel || 'Auto-generated by server'}
              readOnly
              disabled
              className="h-10 rounded-[10px] border-outline-strong bg-background px-3 text-[14px] tabular-nums"
            />
          </Field>

          <Field data-invalid={Boolean(errors.course)}>
            <FieldLabel className="text-[12px] font-medium text-foreground">
              Course / Program <span className="text-destructive">*</span>
            </FieldLabel>
            <Controller
              control={control}
              name="course"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    aria-invalid={Boolean(errors.course)}
                    className="h-10 w-full rounded-[10px] border-outline-strong bg-card px-3 text-[14px]"
                  >
                    <SelectValue placeholder="Select course" />
                  </SelectTrigger>
                  <SelectContent>
                    {courseOptions.map((courseName) => (
                      <SelectItem key={courseName} value={courseName}>
                        {courseName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={errors.course ? [errors.course] : undefined} />
          </Field>

          <Field data-invalid={Boolean(errors.status)}>
            <FieldLabel className="text-[12px] font-medium text-foreground">
              Student Status <span className="text-destructive">*</span>
            </FieldLabel>
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="h-10 w-full rounded-[10px] border-outline-strong bg-card px-3 text-[14px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STUDENT_STATUSES.map((st) => (
                      <SelectItem key={st.value} value={st.value}>
                        {st.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={errors.status ? [errors.status] : undefined} />
          </Field>

          {registrationDateLabel && (
            <Field>
              <FieldLabel htmlFor="student-reg-ro" className="text-[12px] font-medium text-foreground">
                Registration Date
              </FieldLabel>
              <Input
                id="student-reg-ro"
                value={registrationDateLabel}
                readOnly
                disabled
                className="h-10 rounded-[10px] border-outline-strong bg-background px-3 text-[14px] tabular-nums"
              />
            </Field>
          )}
        </div>
      </Card>

      {/* Section C: Live Review (Add mode) */}
      {showReview && (
        <Card className="rounded-[16px] border border-border bg-card p-5 sm:p-6 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
          <div className="mb-4 flex flex-col justify-between gap-2 border-b border-border pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
                Review Summary
              </h2>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                Confirm entered details before creating the student record.
              </p>
            </div>
            <span className="text-[12px] font-medium text-muted-foreground">
              <span className="text-destructive">*</span> Required fields
            </span>
          </div>

          <dl className="grid grid-cols-1 gap-4 rounded-[12px] border border-border bg-background p-4 text-[13px] sm:grid-cols-3">
            <div>
              <dt className="text-[12px] text-muted-foreground">Student Name</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {watched.name || 'Not entered'}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-muted-foreground">Student ID</dt>
              <dd className="mt-0.5 font-medium text-foreground tabular-nums">
                Auto-generated
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-muted-foreground">Course</dt>
              <dd className="mt-0.5 font-medium text-foreground">{watched.course}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-muted-foreground">Email</dt>
              <dd className="mt-0.5 font-medium text-foreground truncate">
                {watched.email || 'Not entered'}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-muted-foreground">Phone</dt>
              <dd className="mt-0.5 font-medium text-foreground tabular-nums">
                {watched.phone || 'Not entered'}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-muted-foreground">Status</dt>
              <dd className="mt-0.5 font-medium text-foreground">{statusLabel}</dd>
            </div>
          </dl>
        </Card>
      )}

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pb-6">
        <Button
          nativeButton={false}
          variant="outline"
          render={<Link to={cancelTo} />}
          className="h-10 rounded-[10px] border-outline-strong bg-card px-5 text-[14px] font-medium"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-10 rounded-[10px] bg-primary px-5 text-[14px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white cursor-pointer"
        >
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          <span>{isSubmitting ? 'Saving...' : submitLabel}</span>
        </Button>
      </div>
    </form>
  )
}
