import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Download,
  Eye,
  EyeOff,
  IdCard,
  KeyRound,
  Loader2,
  Mail,
  MoreHorizontal,
  Pencil,
  Phone,
  Printer,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { StatusBadge } from '@/components/students/StatusBadge'
import { DeleteDialog } from '@/components/students/DeleteDialog'
import { CredentialsDialog } from '@/components/students/CredentialsDialog'
import { StudentIdCard } from '@/components/students/StudentIdCard'
import { useAuth } from '@/hooks/useAuth'
import {
  deleteStudent,
  exportStudentsCsv,
  getStudent,
  resetStudentCredentials,
} from '@/services/studentService'
import { formatDate, getInitials } from '@/lib/formatters'

export default function StudentDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAdmin } = useAuth()

  const [student, setStudent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const [resetOpen, setResetOpen] = useState(false)
  const [customPassword, setCustomPassword] = useState('')
  const [showCustomPw, setShowCustomPw] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [issuedCredentials, setIssuedCredentials] = useState(null)
  const [idCardOpen, setIdCardOpen] = useState(false)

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

  const handleConfirmDelete = async () => {
    if (!student) return
    setDeleting(true)
    try {
      await deleteStudent(student._id)
      toast.success(`Deleted ${student.name} from directory.`)
      navigate('/admin/students', { replace: true })
    } catch (err) {
      toast.error(err.message || 'Failed to delete student.')
      setDeleting(false)
    }
  }

  const handleResetCredentials = async (e) => {
    e.preventDefault()
    if (!student) return
    if (customPassword && customPassword.length < 8) {
      toast.error('Password must be at least 8 characters, or leave blank to auto-generate.')
      return
    }
    setResetting(true)
    try {
      const res = await resetStudentCredentials(student._id, customPassword || undefined)
      setResetOpen(false)
      setCustomPassword('')
      setIssuedCredentials(res.credentials)
      setStudent((prev) =>
        prev
          ? {
              ...prev,
              user: {
                ...(prev.user || {}),
                username: res.credentials.username,
                passwordSet: true,
              },
            }
          : prev
      )
      toast.success('Student password updated.')
    } catch (err) {
      toast.error(err.message || 'Failed to update student credentials.')
    } finally {
      setResetting(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6">
        <Skeleton className="h-10 w-full rounded-[10px]" />
        <Skeleton className="h-36 w-full rounded-[16px]" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-[16px]" />
          ))}
        </div>
        <Skeleton className="h-64 w-full rounded-[16px]" />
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
          {error || 'This student record may have been removed.'}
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

  const passwordSet = Boolean(student.user?.passwordSet)
  const username = student.user?.username || `${student.studentId}@student.educloud`

  return (
    <>
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 print:hidden">
      {/* Action Bar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <Link
          to="/admin/students"
          className="inline-flex items-center gap-1.5 self-start text-[14px] font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Back to Students</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={() => setIdCardOpen(true)}
            className="h-10 rounded-[10px] border-outline-strong bg-card px-3.5 text-[13px] font-medium hover:bg-secondary cursor-pointer"
          >
            <IdCard className="size-4 text-primary" aria-hidden="true" />
            <span>ID Card</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => setResetOpen(true)}
            className="h-10 rounded-[10px] border-outline-strong bg-card px-3.5 text-[13px] font-medium hover:bg-secondary cursor-pointer"
          >
            <KeyRound className="size-4" aria-hidden="true" />
            <span>{passwordSet ? 'Reset Password' : 'Set Password'}</span>
          </Button>

          <Button
            nativeButton={false}
            render={<Link to={`/admin/students/${student._id}/edit`} />}
            className="h-10 rounded-[10px] bg-primary px-4 text-[14px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white"
          >
            <Pencil className="size-4" aria-hidden="true" />
            <span>Edit Student</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="More actions"
                  className="size-10 rounded-[10px] border-outline-strong bg-card hover:bg-secondary cursor-pointer"
                />
              }
            >
              <MoreHorizontal className="size-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-[12px] p-1.5">
              <DropdownMenuItem
                onClick={() => {
                  exportStudentsCsv([student])
                  toast.success(`Exported ${student.name} profile to CSV.`)
                }}
                className="rounded-[8px] px-2.5 py-2 text-[13px] cursor-pointer"
              >
                <Download className="size-4 text-muted-foreground" />
                <span>Export CSV</span>
              </DropdownMenuItem>
              {isAdmin && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => setDeleteOpen(true)}
                    className="rounded-[8px] px-2.5 py-2 text-[13px] cursor-pointer"
                  >
                    <Trash2 className="size-4" />
                    <span>Delete Student</span>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Profile Header Card */}
      <Card className="flex flex-col justify-between gap-6 rounded-[16px] border border-border bg-card p-6 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)] md:flex-row md:items-center">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar className="size-20 border-2 border-primary-container shrink-0">
            <AvatarFallback className="bg-background text-foreground text-xl font-semibold">
              {getInitials(student.name)}
            </AvatarFallback>
          </Avatar>

          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground">
                {student.name}
              </h1>
              <StatusBadge status={student.status} />
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <IdCard className="size-4 text-primary" aria-hidden="true" />
                {student.studentId}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="size-4 text-primary" aria-hidden="true" />
                {student.email}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="size-4 text-primary" aria-hidden="true" />
                {student.course}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1 border-t border-border pt-4 md:border-t-0 md:pt-0 sm:items-end">
          <span className="text-[12px] font-medium text-muted-foreground">
            Phone Number
          </span>
          <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-foreground tabular-nums">
            <Phone className="size-3.5 text-primary" aria-hidden="true" />
            {student.phone}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground tabular-nums">
            <Calendar className="size-3.5" aria-hidden="true" />
            Registered {formatDate(student.createdAt)}
          </span>
        </div>
      </Card>

      {/* 4 Summary Tiles */}
      <section
        aria-label="Student record summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Card className="rounded-[16px] border border-border bg-card p-5 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
          <p className="text-[12px] font-medium text-muted-foreground">Student ID</p>
          <p className="mt-1 text-[20px] leading-7 font-semibold tracking-[-0.2px] text-foreground tabular-nums">
            {student.studentId}
          </p>
          <p className="mt-1 text-[12px] text-muted-foreground">Editable portal login ID</p>
        </Card>

        <Card className="rounded-[16px] border border-border bg-card p-5 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
          <p className="text-[12px] font-medium text-muted-foreground">Course / Program</p>
          <p className="mt-1 text-[20px] leading-7 font-semibold tracking-[-0.2px] text-foreground truncate">
            {student.course}
          </p>
          <p className="mt-1 text-[12px] text-muted-foreground">Assigned academic track</p>
        </Card>

        <Card className="rounded-[16px] border border-border bg-card p-5 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
          <p className="text-[12px] font-medium text-muted-foreground">Portal Login</p>
          <div className="mt-2">
            <span
              className={
                passwordSet
                  ? 'inline-flex items-center rounded-full bg-success-container px-2.5 py-0.5 text-[12px] font-medium text-[#003907]'
                  : 'inline-flex items-center rounded-full bg-warning-container px-2.5 py-0.5 text-[12px] font-medium text-[#78350F]'
              }
            >
              {passwordSet ? 'Password Set' : 'Password Not Set'}
            </span>
          </div>
          <p className="mt-2 truncate font-mono text-[11px] text-muted-foreground">
            {username}
          </p>
        </Card>

        <Card className="rounded-[16px] border border-border bg-card p-5 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
          <p className="text-[12px] font-medium text-muted-foreground">
            Registration Date
          </p>
          <p className="mt-1 text-[20px] leading-7 font-semibold tracking-[-0.2px] text-foreground tabular-nums">
            {formatDate(student.createdAt)}
          </p>
          <p className="mt-1 text-[12px] text-muted-foreground tabular-nums">
            Updated {formatDate(student.updatedAt || student.createdAt)}
          </p>
        </Card>
      </section>

      {/* Profile Tabs */}
      <Tabs defaultValue="overview" className="gap-5">
        <TabsList
          variant="line"
          className="w-full justify-start gap-6 border-b border-border bg-transparent p-0 overflow-x-auto"
        >
          <TabsTrigger
            value="overview"
            className="flex-none rounded-none border-b-2 border-transparent px-1 py-3 text-[14px] font-medium text-muted-foreground data-active:border-primary data-active:text-foreground after:hidden cursor-pointer"
          >
            Overview
          </TabsTrigger>
          <TabsTrigger
            value="account"
            className="flex-none rounded-none border-b-2 border-transparent px-1 py-3 text-[14px] font-medium text-muted-foreground data-active:border-primary data-active:text-foreground after:hidden cursor-pointer"
          >
            Login Account
          </TabsTrigger>
          <TabsTrigger
            value="activity"
            className="flex-none rounded-none border-b-2 border-transparent px-1 py-3 text-[14px] font-medium text-muted-foreground data-active:border-primary data-active:text-foreground after:hidden cursor-pointer"
          >
            Record Metadata
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="rounded-[16px] border border-border bg-card p-6 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)] lg:col-span-7">
            <h2 className="mb-4 text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
              Student Profile Summary
            </h2>
            <dl className="grid grid-cols-1 gap-5 text-[13px] sm:grid-cols-2">
              <div>
                <dt className="text-[12px] text-muted-foreground">Full Name</dt>
                <dd className="mt-0.5 font-medium text-foreground">{student.name}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted-foreground">Student ID</dt>
                <dd className="mt-0.5 font-medium text-foreground tabular-nums">
                  {student.studentId}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted-foreground">Course</dt>
                <dd className="mt-0.5 font-medium text-foreground">{student.course}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted-foreground">Assigned Class</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {student.class?.name
                    ? `${student.class.name} (${student.class.code})`
                    : 'Not assigned'}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted-foreground">Status</dt>
                <dd className="mt-1">
                  <StatusBadge status={student.status} />
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted-foreground">Email Address</dt>
                <dd className="mt-0.5 font-medium text-foreground">{student.email}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted-foreground">Phone Number</dt>
                <dd className="mt-0.5 font-medium text-foreground tabular-nums">
                  {student.phone}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted-foreground">Date of Birth</dt>
                <dd className="mt-0.5 font-medium text-foreground tabular-nums">
                  {student.dateOfBirth ? formatDate(student.dateOfBirth) : 'Not provided'}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted-foreground">Gender</dt>
                <dd className="mt-0.5 font-medium text-foreground capitalize">
                  {student.gender || 'Not specified'}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted-foreground">Guardian Name</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {student.guardianName || 'Not provided'}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted-foreground">Guardian Phone</dt>
                <dd className="mt-0.5 font-medium text-foreground tabular-nums">
                  {student.guardianPhone || 'Not provided'}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted-foreground">Enrollment Date</dt>
                <dd className="mt-0.5 font-medium text-foreground tabular-nums">
                  {formatDate(student.enrollmentDate || student.createdAt)}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[12px] text-muted-foreground">Residential Address</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {student.address || 'Not provided'}
                </dd>
              </div>
            </dl>
          </Card>

          <Card className="rounded-[16px] border border-border bg-card p-6 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)] lg:col-span-5">
            <h2 className="mb-4 text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
              Portal Access Summary
            </h2>
            <div className="flex flex-col gap-4 text-[13px]">
              <div className="rounded-[12px] border border-border bg-background p-4">
                <p className="text-[12px] text-muted-foreground">Login Username</p>
                <p className="mt-1 font-mono text-[13px] font-medium text-foreground break-all">
                  {username}
                </p>
              </div>
              <div className="rounded-[12px] border border-border bg-background p-4">
                <p className="text-[12px] text-muted-foreground">Password Status</p>
                <p className="mt-1 font-medium text-foreground">
                  {passwordSet
                    ? 'Active password configured (hidden for security)'
                    : 'Not set yet. Student cannot log in until an admin sets a password.'}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => setResetOpen(true)}
                className="h-10 rounded-[10px] border-outline-strong bg-card text-[13px] font-medium hover:bg-secondary cursor-pointer"
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                <span>{passwordSet ? 'Reset Student Password' : 'Set Initial Password'}</span>
              </Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="account">
          <Card className="rounded-[16px] border border-border bg-card p-6 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
                  Student Login Credentials
                </h2>
                <p className="mt-1 text-[13px] text-muted-foreground">
                  Usernames are derived automatically from the Student ID. Passwords are stored encrypted and can only be reset.
                </p>
              </div>
              <Button
                type="button"
                onClick={() => setResetOpen(true)}
                className="h-10 rounded-[10px] bg-primary px-4 text-[13px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white cursor-pointer"
              >
                <KeyRound className="size-4" aria-hidden="true" />
                <span>{passwordSet ? 'Reset Password' : 'Set Password'}</span>
              </Button>
            </div>
            <dl className="mt-5 grid grid-cols-1 gap-4 rounded-[12px] border border-border bg-background p-4 text-[13px] sm:grid-cols-2">
              <div>
                <dt className="text-[12px] text-muted-foreground">Username</dt>
                <dd className="mt-1 font-mono font-medium text-foreground">{username}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted-foreground">Password Status</dt>
                <dd className="mt-1 font-medium text-foreground">
                  {passwordSet ? 'Set' : 'Not set'}
                </dd>
              </div>
            </dl>
          </Card>
        </TabsContent>

        <TabsContent value="activity">
          <Card className="rounded-[16px] border border-border bg-card p-6 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
            <h2 className="mb-4 text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
              Record Metadata
            </h2>
            <dl className="grid grid-cols-1 gap-5 text-[13px] sm:grid-cols-2">
              <div>
                <dt className="text-[12px] text-muted-foreground">Record ID</dt>
                <dd className="mt-1 font-mono text-[12px] text-foreground">
                  {student._id}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted-foreground">Student ID</dt>
                <dd className="mt-1 font-medium text-foreground tabular-nums">
                  {student.studentId}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted-foreground">Created At</dt>
                <dd className="mt-1 font-medium text-foreground tabular-nums">
                  {formatDate(student.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted-foreground">Last Updated</dt>
                <dd className="mt-1 font-medium text-foreground tabular-nums">
                  {formatDate(student.updatedAt || student.createdAt)}
                </dd>
              </div>
            </dl>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Reset / Set Password Modal */}
      <Dialog
        open={resetOpen}
        onOpenChange={(open) => {
          if (!resetting) {
            setResetOpen(open)
            if (!open) setCustomPassword('')
          }
        }}
      >
        <DialogContent className="sm:max-w-md rounded-[16px] border border-border bg-card p-6">
          <DialogHeader>
            <DialogTitle className="text-[18px] font-semibold text-foreground">
              {passwordSet ? 'Reset Student Password' : 'Set Student Password'}
            </DialogTitle>
            <DialogDescription className="text-[13px] text-muted-foreground">
              Leave blank to auto-generate a secure 12-character password, or enter a custom password (min 8 characters). This invalidates any active sessions for {student.name}.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleResetCredentials} className="flex flex-col gap-4">
            <div className="relative flex items-center">
              <Input
                type={showCustomPw ? 'text' : 'password'}
                value={customPassword}
                onChange={(e) => setCustomPassword(e.target.value)}
                placeholder="Leave blank to auto-generate"
                autoComplete="new-password"
                className="h-10 w-full rounded-[10px] border-outline-strong bg-card pl-3 pr-10 text-[14px]"
              />
              <button
                type="button"
                onClick={() => setShowCustomPw((prev) => !prev)}
                aria-label={showCustomPw ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 inline-flex items-center justify-center rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {showCustomPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={resetting}
                onClick={() => setResetOpen(false)}
                className="h-9 rounded-[10px] border-outline-strong bg-card px-4 text-[13px] cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={resetting}
                className="h-9 rounded-[10px] bg-primary px-4 text-[13px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white cursor-pointer"
              >
                {resetting && <Loader2 className="size-4 animate-spin" />}
                <span>{customPassword ? 'Save Password' : 'Generate & Save'}</span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <CredentialsDialog
        open={Boolean(issuedCredentials)}
        onOpenChange={(open) => {
          if (!open) setIssuedCredentials(null)
        }}
        studentName={student.name}
        credentials={issuedCredentials}
      />

      <DeleteDialog
        open={deleteOpen}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteOpen(false)
        }}
        studentName={student.name}
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
      </div>

      {/* Printable ID Card Preview Modal (hidden in print) */}
      <Dialog open={idCardOpen} onOpenChange={setIdCardOpen}>
        <DialogContent className="sm:max-w-lg rounded-[16px] border border-border bg-card p-6 print:hidden">
          <DialogHeader>
            <DialogTitle className="text-[18px] font-semibold text-foreground">
              Student ID Card Preview
            </DialogTitle>
            <DialogDescription className="text-[13px] text-muted-foreground">
              Preview and print the institutional ID card for {student.name}.
            </DialogDescription>
          </DialogHeader>

          <div className="py-2">
            <StudentIdCard student={student} />
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIdCardOpen(false)}
              className="h-9 rounded-[10px] border-outline-strong bg-card px-4 text-[13px] cursor-pointer"
            >
              Close
            </Button>
            <Button
              type="button"
              onClick={() => window.print()}
              className="h-9 rounded-[10px] bg-primary px-4 text-[13px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white cursor-pointer"
            >
              <Printer className="size-4" aria-hidden="true" />
              <span>Print ID Card</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Print-only ID card mount */}
      <div className="hidden print:block print:py-4">
        <StudentIdCard student={student} />
      </div>
    </>
  )
}
