import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm, useWatch, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AlertTriangle, Eye, EyeOff, KeyRound, Loader2, RefreshCw } from 'lucide-react'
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
import { listClasses } from '@/services/classService'
import { COURSES, STUDENT_STATUSES } from '@/lib/formatters'

const phoneRegex = /^[+\d][\d\s-]{9,14}$/
const studentIdRegex = /^[A-Z0-9][A-Z0-9-]{2,29}$/

const studentFormSchema = z.object({
  studentId: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || studentIdRegex.test(val.toUpperCase()),
      'Student ID must be 3 to 30 letters, digits, or hyphens'
    ),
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
  class: z.string().optional(),
  guardianName: z
    .string()
    .trim()
    .max(60, 'Guardian name must be at most 60 characters')
    .optional(),
  guardianPhone: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || phoneRegex.test(val),
      'Guardian phone must be 10 to 15 characters using digits, spaces, +, or -'
    ),
  dateOfBirth: z.string().optional(),
  gender: z.enum(['', 'male', 'female', 'other']).optional(),
  enrollmentDate: z.string().optional(),
  password: z
    .string()
    .optional()
    .refine(
      (val) => !val || val.length >= 8,
      'Initial password must be at least 8 characters'
    ),
})

function generateClientPassword(length = 12) {
  const charset = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%'
  const values = new Uint32Array(length)
  window.crypto.getRandomValues(values)
  return Array.from(values, (v) => charset[v % charset.length]).join('')
}

export function StudentForm({
  mode = 'add',
  defaultValues,
  initialStudentId = '',
  registrationDateLabel,
  submitLabel = 'Save Student',
  cancelTo = '/admin/students',
  showReview = false,
  onSubmit,
}) {
  const [showPassword, setShowPassword] = useState(false)
  const [classes, setClasses] = useState([])

  useEffect(() => {
    let active = true
    listClasses()
      .then((res) => {
        if (active) setClasses(res.classes || [])
      })
      .catch(() => {
        if (active) setClasses([])
      })
    return () => {
      active = false
    }
  }, [])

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
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      studentId: '',
      name: '',
      email: '',
      phone: '',
      address: '',
      course: COURSES[0],
      status: 'active',
      class: '',
      guardianName: '',
      guardianPhone: '',
      dateOfBirth: '',
      gender: '',
      enrollmentDate: '',
      password: '',
      ...defaultValues,
    },
  })

  const watched = useWatch({ control })
  const statusLabel =
    STUDENT_STATUSES.find((s) => s.value === watched.status)?.label || 'Active'

  const normalizedWatchedId = String(watched.studentId || '').trim().toUpperCase()
  const studentIdChanged =
    mode === 'edit' &&
    Boolean(initialStudentId) &&
    Boolean(normalizedWatchedId) &&
    normalizedWatchedId !== initialStudentId.toUpperCase()

  const handleGeneratePassword = () => {
    const generated = generateClientPassword(12)
    setValue('password', generated, { shouldValidate: true, shouldDirty: true })
    setShowPassword(true)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>
      {/* Section A: Personal & Contact Information */}
      <Card className="rounded-[16px] border border-border bg-card p-5 sm:p-6 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
        <div className="mb-5 border-b border-border pb-4">
          <h2 className="text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
            Personal &amp; Contact Information
          </h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            Core student identity, institutional email, phone, demographics, and address.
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

          <Field data-invalid={Boolean(errors.dateOfBirth)}>
            <FieldLabel htmlFor="student-dob" className="text-[12px] font-medium text-foreground">
              Date of Birth
            </FieldLabel>
            <Input
              id="student-dob"
              type="date"
              className="h-10 rounded-[10px] border-outline-strong bg-card px-3 text-[14px] tabular-nums"
              {...register('dateOfBirth')}
            />
            <FieldError errors={errors.dateOfBirth ? [errors.dateOfBirth] : undefined} />
          </Field>

          <Field data-invalid={Boolean(errors.gender)}>
            <FieldLabel className="text-[12px] font-medium text-foreground">
              Gender
            </FieldLabel>
            <Controller
              control={control}
              name="gender"
              render={({ field }) => (
                <Select
                  value={field.value || 'unspecified'}
                  onValueChange={(val) => field.onChange(val === 'unspecified' ? '' : val)}
                >
                  <SelectTrigger className="h-10 w-full rounded-[10px] border-outline-strong bg-card px-3 text-[14px]">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unspecified">Not specified</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={errors.gender ? [errors.gender] : undefined} />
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

          <Field data-invalid={Boolean(errors.guardianName)}>
            <FieldLabel htmlFor="guardian-name" className="text-[12px] font-medium text-foreground">
              Guardian Name
            </FieldLabel>
            <Input
              id="guardian-name"
              placeholder="Parent or guardian full name"
              className="h-10 rounded-[10px] border-outline-strong bg-card px-3 text-[14px]"
              {...register('guardianName')}
            />
            <FieldError errors={errors.guardianName ? [errors.guardianName] : undefined} />
          </Field>

          <Field data-invalid={Boolean(errors.guardianPhone)}>
            <FieldLabel htmlFor="guardian-phone" className="text-[12px] font-medium text-foreground">
              Guardian Phone
            </FieldLabel>
            <Input
              id="guardian-phone"
              type="tel"
              placeholder="+1 555 987-6543"
              className="h-10 rounded-[10px] border-outline-strong bg-card px-3 text-[14px] tabular-nums"
              {...register('guardianPhone')}
            />
            <FieldError errors={errors.guardianPhone ? [errors.guardianPhone] : undefined} />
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
            Course assignment, class section, enrollment status, and Student ID identifier.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Field data-invalid={Boolean(errors.studentId)}>
            <FieldLabel htmlFor="student-id-field" className="text-[12px] font-medium text-foreground">
              Student ID {mode === 'edit' && <span className="text-destructive">*</span>}
            </FieldLabel>
            <Input
              id="student-id-field"
              placeholder={mode === 'add' ? 'Leave blank to auto-generate (STU-YYYY-NNNN)' : 'STU-2026-0001'}
              aria-invalid={Boolean(errors.studentId)}
              className="h-10 rounded-[10px] border-outline-strong bg-card px-3 text-[14px] uppercase tabular-nums"
              {...register('studentId')}
            />
            <FieldError errors={errors.studentId ? [errors.studentId] : undefined} />
            {studentIdChanged && (
              <div className="mt-2 flex items-start gap-2 rounded-[10px] border border-warning/30 bg-warning-container p-2.5 text-[12px] text-[#78350F]">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>
                  Updating Student ID will change this student&apos;s login username to{' '}
                  <strong className="font-mono">{normalizedWatchedId}@student.educloud</strong> and sign out active sessions.
                </span>
              </div>
            )}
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

          <Field data-invalid={Boolean(errors.class)}>
            <FieldLabel className="text-[12px] font-medium text-foreground">
              Assigned Class Section
            </FieldLabel>
            <Controller
              control={control}
              name="class"
              render={({ field }) => (
                <Select
                  value={field.value || 'unassigned'}
                  onValueChange={(val) => field.onChange(val === 'unassigned' ? '' : val)}
                >
                  <SelectTrigger className="h-10 w-full rounded-[10px] border-outline-strong bg-card px-3 text-[14px]">
                    <SelectValue placeholder="Unassigned" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                    {classes.map((cls) => (
                      <SelectItem key={cls._id} value={cls._id}>
                        {cls.name} ({cls.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={errors.class ? [errors.class] : undefined} />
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

          <Field data-invalid={Boolean(errors.enrollmentDate)}>
            <FieldLabel htmlFor="enrollment-date" className="text-[12px] font-medium text-foreground">
              Enrollment Date
            </FieldLabel>
            <Input
              id="enrollment-date"
              type="date"
              className="h-10 rounded-[10px] border-outline-strong bg-card px-3 text-[14px] tabular-nums"
              {...register('enrollmentDate')}
            />
            <FieldError errors={errors.enrollmentDate ? [errors.enrollmentDate] : undefined} />
          </Field>

          {registrationDateLabel && (
            <Field>
              <FieldLabel htmlFor="student-reg-ro" className="text-[12px] font-medium text-foreground">
                Record Created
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

      {/* Section C: Student Portal Login Account (Add Mode) */}
      {mode === 'add' && (
        <Card className="rounded-[16px] border border-border bg-card p-5 sm:p-6 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
          <div className="mb-5 flex flex-col justify-between gap-2 border-b border-border pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="flex items-center gap-2 text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
                <KeyRound className="size-[18px] text-primary" aria-hidden="true" />
                <span>Portal Login Credentials</span>
              </h2>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                A student login account is created automatically using the Student ID. Set an initial password now or leave blank to set it later.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field data-invalid={Boolean(errors.password)}>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel htmlFor="student-initial-password" className="text-[12px] font-medium text-foreground">
                  Initial Password (Optional)
                </FieldLabel>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleGeneratePassword}
                  className="h-7 gap-1 rounded-[8px] px-2 text-[12px] font-medium text-[#003907] hover:bg-secondary cursor-pointer"
                >
                  <RefreshCw className="size-3.5" aria-hidden="true" />
                  <span>Generate</span>
                </Button>
              </div>
              <div className="relative flex items-center">
                <Input
                  id="student-initial-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Min 8 characters (optional)"
                  aria-invalid={Boolean(errors.password)}
                  className="h-10 w-full rounded-[10px] border-outline-strong bg-card pl-3 pr-10 text-[14px]"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 inline-flex items-center justify-center rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              <FieldError errors={errors.password ? [errors.password] : undefined} />
            </Field>

            <div className="flex flex-col justify-center rounded-[12px] border border-border bg-background p-3.5 text-[12px]">
              <p className="font-medium text-foreground">Derived Login Username</p>
              <p className="mt-1 font-mono text-[12px] text-muted-foreground">
                {normalizedWatchedId
                  ? `${normalizedWatchedId}@student.educloud`
                  : 'STU-YYYY-NNNN@student.educloud'}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Section D: Live Review (Add mode) */}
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
                {normalizedWatchedId || 'Auto-generated'}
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
              <dt className="text-[12px] text-muted-foreground">Portal Login</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {statusLabel} · {watched.password ? 'Password ready' : 'Password deferred'}
              </dd>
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
