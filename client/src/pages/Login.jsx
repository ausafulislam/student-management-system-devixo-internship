import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { AuthShell } from '@/components/layout/AuthShell'
import { useAuth } from '@/hooks/useAuth'

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean().optional(),
})

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, login } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState('')

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      remember: true,
    },
  })

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  const onSubmit = async (values) => {
    setServerError('')
    try {
      const data = await login({ email: values.email, password: values.password })
      toast.success(`Welcome back, ${data.user.name}`)
      const target = location.state?.from?.pathname || '/'
      navigate(target, { replace: true })
    } catch (error) {
      setServerError(error.message || 'Unable to sign in.')
    }
  }

  return (
    <AuthShell variant="login">
      <div>
        <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground">
          Welcome back
        </h1>
        <p className="mt-1 text-[14px] leading-5 text-muted-foreground">
          Sign in to your EduCloud institutional account.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-[12px] border border-destructive/30 bg-error-container p-3.5 text-[13px] text-[#690005]"
        >
          <AlertCircle className="size-[18px] shrink-0 text-destructive" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <Field data-invalid={Boolean(errors.email)}>
          <FieldLabel htmlFor="login-email" className="text-[12px] font-medium text-foreground">
            Email Address
          </FieldLabel>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@institution.edu"
            aria-invalid={Boolean(errors.email)}
            className="h-10 rounded-[10px] border-outline-strong bg-card px-3 text-[14px]"
            {...register('email')}
          />
          <FieldError errors={errors.email ? [errors.email] : undefined} />
        </Field>

        <Field data-invalid={Boolean(errors.password)}>
          <FieldLabel htmlFor="login-password" className="text-[12px] font-medium text-foreground">
            Password
          </FieldLabel>
          <div className="relative flex items-center">
            <Input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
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

        <div className="flex items-center justify-between text-[13px]">
          <Controller
            control={control}
            name="remember"
            render={({ field }) => (
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={Boolean(field.value)}
                  onCheckedChange={field.onChange}
                />
                <span className="text-muted-foreground">Remember me</span>
              </label>
            )}
          />
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 h-10 w-full rounded-[10px] bg-primary text-primary-foreground text-[14px] font-medium hover:bg-primary-hover hover:text-white cursor-pointer"
        >
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          <span>{isSubmitting ? 'Signing in...' : 'Sign In'}</span>
        </Button>
      </form>

      <p className="text-center text-[13px] text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link
          to="/register"
          className="font-medium text-[#003907] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  )
}
