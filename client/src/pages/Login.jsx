import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AlertCircle, Eye, EyeOff, Loader2, ShieldCheck, GraduationCap } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { AuthShell } from '@/components/layout/AuthShell'
import { EduCloudLogo } from '@/components/layout/EduCloudLogo'
import { useAuth } from '@/hooks/useAuth'

const adminLoginSchema = z.object({
  email: z.string().trim().email('Please enter a valid admin email address'),
  password: z.string().min(1, 'Password is required'),
})

const studentLoginSchema = z.object({
  studentId: z
    .string()
    .trim()
    .min(1, 'Student ID is required')
    .transform((val) =>
      val.replace(/@student\.educloud$/i, '').trim().toUpperCase()
    ),
  password: z.string().min(1, 'Password is required'),
})

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, isAdmin, login } = useAuth()
  const [roleTab, setRoleTab] = useState('admin')
  const [showAdminPassword, setShowAdminPassword] = useState(false)
  const [showStudentPassword, setShowStudentPassword] = useState(false)
  const [serverError, setServerError] = useState('')

  const adminForm = useForm({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const studentForm = useForm({
    resolver: zodResolver(studentLoginSchema),
    defaultValues: {
      studentId: '',
      password: '',
    },
  })

  if (isAuthenticated) {
    return (
      <Navigate
        to={isAdmin ? '/admin/dashboard' : '/student/dashboard'}
        replace
      />
    )
  }

  const getPostLoginTarget = (loggedInRole) => {
    const requestedPath = location.state?.from?.pathname
    if (loggedInRole === 'admin') {
      if (requestedPath && requestedPath.startsWith('/admin')) {
        return requestedPath
      }
      return '/admin/dashboard'
    }
    if (requestedPath && requestedPath.startsWith('/student')) {
      return requestedPath
    }
    return '/student/dashboard'
  }

  const onAdminSubmit = async (values) => {
    setServerError('')
    try {
      const data = await login({
        role: 'admin',
        email: values.email,
        password: values.password,
      })
      toast.success(`Welcome back, ${data.user.name}`)
      navigate(getPostLoginTarget(data.user.role), { replace: true })
    } catch (error) {
      setServerError(error.message || 'Unable to sign in.')
    }
  }

  const onStudentSubmit = async (values) => {
    setServerError('')
    try {
      const data = await login({
        role: 'student',
        studentId: values.studentId,
        password: values.password,
      })
      toast.success(`Welcome back, ${data.user.name}`)
      navigate(getPostLoginTarget(data.user.role), { replace: true })
    } catch (error) {
      setServerError(error.message || 'Unable to sign in.')
    }
  }

  return (
    <AuthShell>
      <div className="flex flex-col gap-3 border-b border-border pb-4">
        <EduCloudLogo showText={false} size={30} />
        <div>
          <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground">
            Sign in
          </h1>
          <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
            Welcome to EduCloud. Choose your portal to continue.
          </p>
        </div>
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-[10px] border border-destructive/30 bg-error-container p-3 text-[13px] text-[#690005]"
        >
          <AlertCircle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <Tabs
        value={roleTab}
        onValueChange={(next) => {
          setRoleTab(next)
          setServerError('')
        }}
        className="gap-4"
      >
        <TabsList className="grid w-full grid-cols-2 rounded-[12px] border border-border bg-secondary/75 p-1.5 group-data-horizontal/tabs:h-12">
          <TabsTrigger
            value="admin"
            className="h-full gap-2 rounded-[8px] px-3 py-2 text-[13px] font-medium data-active:border data-active:border-border data-active:bg-card data-active:text-foreground cursor-pointer"
          >
            <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
            <span>Admin</span>
          </TabsTrigger>
          <TabsTrigger
            value="student"
            className="h-full gap-2 rounded-[8px] px-3 py-2 text-[13px] font-medium data-active:border data-active:border-border data-active:bg-card data-active:text-foreground cursor-pointer"
          >
            <GraduationCap className="size-4 text-primary" aria-hidden="true" />
            <span>Student</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="admin">
          <form
            onSubmit={adminForm.handleSubmit(onAdminSubmit)}
            className="flex flex-col gap-4"
            noValidate
          >
            <Field data-invalid={Boolean(adminForm.formState.errors.email)}>
              <FieldLabel
                htmlFor="admin-email"
                className="text-[12px] font-medium text-muted-foreground"
              >
                Your email
              </FieldLabel>
              <Input
                id="admin-email"
                type="email"
                autoComplete="email"
                placeholder="admin@educloud.edu"
                aria-invalid={Boolean(adminForm.formState.errors.email)}
                className="h-10 rounded-[10px] border-outline-strong bg-card px-3 text-[14px]"
                {...adminForm.register('email')}
              />
              <FieldError
                errors={
                  adminForm.formState.errors.email
                    ? [adminForm.formState.errors.email]
                    : undefined
                }
              />
            </Field>

            <Field data-invalid={Boolean(adminForm.formState.errors.password)}>
              <FieldLabel
                htmlFor="admin-password"
                className="text-[12px] font-medium text-muted-foreground"
              >
                Password
              </FieldLabel>
              <div className="relative flex items-center">
                <Input
                  id="admin-password"
                  type={showAdminPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  aria-invalid={Boolean(adminForm.formState.errors.password)}
                  className="h-10 w-full rounded-[10px] border-outline-strong bg-card pl-3 pr-10 text-[14px]"
                  {...adminForm.register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowAdminPassword((prev) => !prev)}
                  aria-label={showAdminPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 inline-flex items-center justify-center rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showAdminPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              <FieldError
                errors={
                  adminForm.formState.errors.password
                    ? [adminForm.formState.errors.password]
                    : undefined
                }
              />
            </Field>

            <Button
              type="submit"
              disabled={adminForm.formState.isSubmitting}
              className="mt-1 h-10 w-full rounded-[10px] bg-primary text-primary-foreground text-[14px] font-medium hover:bg-primary-hover hover:text-white cursor-pointer"
            >
              {adminForm.formState.isSubmitting && (
                <Loader2 className="size-4 animate-spin" />
              )}
              <span>
                {adminForm.formState.isSubmitting ? 'Signing in...' : 'Sign In'}
              </span>
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="student">
          <form
            onSubmit={studentForm.handleSubmit(onStudentSubmit)}
            className="flex flex-col gap-4"
            noValidate
          >
            <Field data-invalid={Boolean(studentForm.formState.errors.studentId)}>
              <FieldLabel
                htmlFor="student-id-login"
                className="text-[12px] font-medium text-muted-foreground"
              >
                Student ID
              </FieldLabel>
              <div className="flex items-stretch overflow-hidden rounded-[10px] border border-outline-strong bg-card focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30">
                <Input
                  id="student-id-login"
                  type="text"
                  autoComplete="username"
                  placeholder="STU-2026-0001"
                  aria-invalid={Boolean(studentForm.formState.errors.studentId)}
                  className="h-10 min-w-0 flex-1 rounded-none border-0 bg-transparent px-3 text-[14px] uppercase tabular-nums shadow-none focus-visible:ring-0"
                  {...studentForm.register('studentId')}
                />
                <span className="inline-flex shrink-0 items-center border-l border-border bg-background px-3 text-[12px] font-medium text-muted-foreground select-none">
                  @student.educloud
                </span>
              </div>
              <FieldError
                errors={
                  studentForm.formState.errors.studentId
                    ? [studentForm.formState.errors.studentId]
                    : undefined
                }
              />
            </Field>

            <Field data-invalid={Boolean(studentForm.formState.errors.password)}>
              <FieldLabel
                htmlFor="student-password"
                className="text-[12px] font-medium text-muted-foreground"
              >
                Password
              </FieldLabel>
              <div className="relative flex items-center">
                <Input
                  id="student-password"
                  type={showStudentPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  aria-invalid={Boolean(studentForm.formState.errors.password)}
                  className="h-10 w-full rounded-[10px] border-outline-strong bg-card pl-3 pr-10 text-[14px]"
                  {...studentForm.register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowStudentPassword((prev) => !prev)}
                  aria-label={showStudentPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 inline-flex items-center justify-center rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showStudentPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              <FieldError
                errors={
                  studentForm.formState.errors.password
                    ? [studentForm.formState.errors.password]
                    : undefined
                }
              />
            </Field>

            <Button
              type="submit"
              disabled={studentForm.formState.isSubmitting}
              className="mt-1 h-10 w-full rounded-[10px] bg-primary text-primary-foreground text-[14px] font-medium hover:bg-primary-hover hover:text-white cursor-pointer"
            >
              {studentForm.formState.isSubmitting && (
                <Loader2 className="size-4 animate-spin" />
              )}
              <span>
                {studentForm.formState.isSubmitting ? 'Signing in...' : 'Sign In'}
              </span>
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </AuthShell>
  )
}
