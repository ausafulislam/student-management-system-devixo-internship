import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useForm, useWatch, Controller } from 'react-hook-form'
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
import { cn } from '@/lib/utils'

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(60, 'Name must be at most 60 characters'),
    email: z.string().trim().email('Please enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    terms: z.literal(true, {
      errorMap: () => ({ message: 'Please accept the Terms of Service to continue' }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

export default function Register() {
  const navigate = useNavigate()
  const { isAuthenticated, register: registerAccount } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [serverError, setServerError] = useState('')

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      terms: false,
    },
  })

  const passwordValue = useWatch({ control, name: 'password' }) || ''

  const strength = useMemo(() => {
    if (passwordValue.length >= 8 && /\d/.test(passwordValue)) {
      return { width: 'w-full', color: 'bg-primary', label: 'Strong password' }
    }
    if (passwordValue.length >= 5) {
      return { width: 'w-2/3', color: 'bg-warning', label: 'Moderate: add numbers' }
    }
    return {
      width: 'w-1/3',
      color: passwordValue.length > 0 ? 'bg-destructive' : 'bg-outline-strong',
      label: 'Use 8+ chars with a number',
    }
  }, [passwordValue])

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  const onSubmit = async (values) => {
    setServerError('')
    try {
      const data = await registerAccount({
        name: values.name,
        email: values.email,
        password: values.password,
      })
      toast.success(`Account created. Welcome, ${data.user.name}`)
      navigate('/', { replace: true })
    } catch (error) {
      setServerError(error.message || 'Unable to create account.')
    }
  }

  return (
    <AuthShell variant="register">
      <div>
        <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground">
          Create your account
        </h1>
        <p className="mt-1 text-[14px] leading-5 text-muted-foreground">
          Register a standard staff account to get started with EduCloud.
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
        <Field data-invalid={Boolean(errors.name)}>
          <FieldLabel htmlFor="reg-name" className="text-[12px] font-medium text-foreground">
            Full Name
          </FieldLabel>
          <Input
            id="reg-name"
            type="text"
            autoComplete="name"
            placeholder="e.g., Nadia Farooq"
            aria-invalid={Boolean(errors.name)}
            className="h-10 rounded-[10px] border-outline-strong bg-card px-3 text-[14px]"
            {...register('name')}
          />
          <FieldError errors={errors.name ? [errors.name] : undefined} />
        </Field>

        <Field data-invalid={Boolean(errors.email)}>
          <FieldLabel htmlFor="reg-email" className="text-[12px] font-medium text-foreground">
            Email Address
          </FieldLabel>
          <Input
            id="reg-email"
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
          <FieldLabel htmlFor="reg-pass" className="text-[12px] font-medium text-foreground">
            Password
          </FieldLabel>
          <div className="relative flex items-center">
            <Input
              id="reg-pass"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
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
          <div className="mt-1 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
              <div
                className={cn(
                  'h-full transition-all duration-150',
                  strength.width,
                  strength.color
                )}
              />
            </div>
            <span className="text-[12px] text-muted-foreground">{strength.label}</span>
          </div>
          <FieldError errors={errors.password ? [errors.password] : undefined} />
        </Field>

        <Field data-invalid={Boolean(errors.confirmPassword)}>
          <FieldLabel htmlFor="reg-confirm" className="text-[12px] font-medium text-foreground">
            Confirm Password
          </FieldLabel>
          <div className="relative flex items-center">
            <Input
              id="reg-confirm"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Re-enter password"
              aria-invalid={Boolean(errors.confirmPassword)}
              className="h-10 w-full rounded-[10px] border-outline-strong bg-card pl-3 pr-10 text-[14px]"
              {...register('confirmPassword')}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
              className="absolute right-2.5 inline-flex items-center justify-center rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <FieldError
            errors={errors.confirmPassword ? [errors.confirmPassword] : undefined}
          />
        </Field>

        <Field data-invalid={Boolean(errors.terms)}>
          <Controller
            control={control}
            name="terms"
            render={({ field }) => (
              <label className="inline-flex items-start gap-2.5 text-[13px] cursor-pointer">
                <Checkbox
                  checked={Boolean(field.value)}
                  onCheckedChange={field.onChange}
                  className="mt-0.5"
                />
                <span className="text-muted-foreground">
                  I agree to the EduCloud institutional terms of service and data privacy guidelines.
                </span>
              </label>
            )}
          />
          <FieldError errors={errors.terms ? [errors.terms] : undefined} />
        </Field>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 h-10 w-full rounded-[10px] bg-primary text-primary-foreground text-[14px] font-medium hover:bg-primary-hover hover:text-white cursor-pointer"
        >
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          <span>{isSubmitting ? 'Creating account...' : 'Create Account'}</span>
        </Button>
      </form>

      <p className="text-center text-[13px] text-muted-foreground">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-[#003907] hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  )
}
