import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  BookOpen,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { StatusBadge } from '@/components/students/StatusBadge'
import { useDebounce } from '@/hooks/useDebounce'
import {
  assignStudentToClass,
  createClass,
  deleteClass,
  getClass,
  listClasses,
  unassignStudentFromClass,
  updateClass,
} from '@/services/classService'
import { listStudents } from '@/services/studentService'
import { COURSES } from '@/lib/formatters'

const classSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9][A-Z0-9-]{1,29}$/, 'Code must be 2 to 30 letters, digits, or hyphens'),
  name: z
    .string()
    .trim()
    .min(2, 'Class name must be at least 2 characters')
    .max(80, 'Class name must be at most 80 characters'),
  course: z.string().trim().min(1, 'Course is required').max(100),
  section: z.string().trim().max(20).default('A'),
  semester: z.string().trim().max(40).optional(),
  academicYear: z.string().trim().max(20).optional(),
  teacher: z.string().trim().max(60).optional(),
  room: z.string().trim().max(40).optional(),
  capacity: z.coerce.number().int().min(1).max(500).default(40),
  status: z.enum(['active', 'inactive']).default('active'),
})

export default function AdminClasses() {
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const debouncedSearch = useDebounce(search, 300)

  const [formOpen, setFormOpen] = useState(false)
  const [editingClass, setEditingClass] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [rosterOpen, setRosterOpen] = useState(false)
  const [rosterLoading, setRosterLoading] = useState(false)
  const [activeClass, setActiveClass] = useState(null)
  const [roster, setRoster] = useState([])
  const [allStudents, setAllStudents] = useState([])
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [assigning, setAssigning] = useState(false)

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(classSchema),
    defaultValues: {
      code: '',
      name: '',
      course: COURSES[0],
      section: 'A',
      semester: '',
      academicYear: String(new Date().getFullYear()),
      teacher: '',
      room: '',
      capacity: 40,
      status: 'active',
    },
  })

  const [refreshTick, setRefreshTick] = useState(0)
  const triggerRefresh = () => setRefreshTick((prev) => prev + 1)

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        const res = await listClasses({
          search: debouncedSearch,
          status: statusFilter,
        })
        if (active) {
          setClasses(res.classes || [])
        }
      } catch (err) {
        if (active) {
          toast.error(err.message || 'Failed to load classes.')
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
  }, [debouncedSearch, statusFilter, refreshTick])

  const openCreateModal = () => {
    setEditingClass(null)
    reset({
      code: '',
      name: '',
      course: COURSES[0],
      section: 'A',
      semester: '',
      academicYear: String(new Date().getFullYear()),
      teacher: '',
      room: '',
      capacity: 40,
      status: 'active',
    })
    setFormOpen(true)
  }

  const openEditModal = (cls) => {
    setEditingClass(cls)
    reset({
      code: cls.code || '',
      name: cls.name || '',
      course: cls.course || COURSES[0],
      section: cls.section || 'A',
      semester: cls.semester || '',
      academicYear: cls.academicYear || '',
      teacher: cls.teacher || '',
      room: cls.room || '',
      capacity: cls.capacity || 40,
      status: cls.status === 'inactive' ? 'inactive' : 'active',
    })
    setFormOpen(true)
  }

  const onSaveClass = async (values) => {
    try {
      if (editingClass) {
        await updateClass(editingClass._id, values)
        toast.success(`Updated class ${values.name}.`)
      } else {
        await createClass(values)
        toast.success(`Created class ${values.name}.`)
      }
      setFormOpen(false)
      triggerRefresh()
    } catch (err) {
      toast.error(err.message || 'Failed to save class.')
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteClass(deleteTarget._id)
      toast.success(`Deleted class ${deleteTarget.name}.`)
      setDeleteTarget(null)
      triggerRefresh()
    } catch (err) {
      toast.error(err.message || 'Failed to delete class.')
    } finally {
      setDeleting(false)
    }
  }

  const openRosterModal = async (cls) => {
    setActiveClass(cls)
    setRosterOpen(true)
    setRosterLoading(true)
    setSelectedStudentId('')
    try {
      const [classRes, studentsRes] = await Promise.all([
        getClass(cls._id),
        listStudents({ page: 1, limit: 100 }),
      ])
      setActiveClass(classRes.class)
      setRoster(classRes.roster || [])
      setAllStudents(studentsRes.students || [])
    } catch (err) {
      toast.error(err.message || 'Failed to load class roster.')
    } finally {
      setRosterLoading(false)
    }
  }

  const handleAssignStudent = async () => {
    if (!activeClass || !selectedStudentId) return
    setAssigning(true)
    try {
      await assignStudentToClass(activeClass._id, selectedStudentId)
      toast.success('Student assigned to class.')
      setSelectedStudentId('')
      await openRosterModal(activeClass)
      triggerRefresh()
    } catch (err) {
      toast.error(err.message || 'Failed to assign student.')
    } finally {
      setAssigning(false)
    }
  }

  const handleUnassignStudent = async (studentId) => {
    if (!activeClass) return
    try {
      await unassignStudentFromClass(activeClass._id, studentId)
      toast.success('Removed student from class.')
      await openRosterModal(activeClass)
      triggerRefresh()
    } catch (err) {
      toast.error(err.message || 'Failed to remove student.')
    }
  }

  const rosterIds = new Set(roster.map((s) => s._id))
  const assignableStudents = allStudents.filter((s) => !rosterIds.has(s._id))

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground">
            Classes &amp; Sections
          </h1>
          <p className="mt-0.5 text-[14px] text-muted-foreground">
            Create academic batches, manage room capacity, and assign student rosters.
          </p>
        </div>

        <Button
          type="button"
          onClick={openCreateModal}
          className="h-10 rounded-[10px] bg-primary px-4 text-[14px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white self-start sm:self-auto cursor-pointer"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Create Class</span>
        </Button>
      </section>

      {/* Filter Toolbar */}
      <Card className="rounded-[16px] border border-border bg-card p-4 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex flex-1 items-center">
            <Search className="pointer-events-none absolute left-3 size-4 text-muted-text" aria-hidden="true" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by code, class name, course, teacher, or room..."
              className="h-10 rounded-[10px] border-outline-strong bg-background pl-9 pr-3 text-[13px] focus-visible:bg-card"
            />
          </div>

          <Select
            value={statusFilter || 'all'}
            onValueChange={(val) => setStatusFilter(val === 'all' ? '' : val)}
          >
            <SelectTrigger className="h-10 w-full sm:w-44 rounded-[10px] border-outline-strong bg-card text-[13px]">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Classes List */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-52 rounded-[16px]" />
          ))}
        </div>
      ) : classes.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 rounded-[16px] border border-border bg-card p-10 text-center ring-0">
          <div className="flex size-12 items-center justify-center rounded-full border border-border bg-background text-primary">
            <BookOpen className="size-6" aria-hidden="true" />
          </div>
          <h2 className="text-[18px] font-semibold text-foreground">
            No classes found
          </h2>
          <p className="max-w-md text-[13px] text-muted-foreground">
            Create your first class section to organize student rosters, timetables, and attendance.
          </p>
          <Button
            type="button"
            onClick={openCreateModal}
            className="mt-1 h-10 rounded-[10px] bg-primary px-4 text-[13px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white cursor-pointer"
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>Create Class</span>
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {classes.map((cls) => (
            <Card
              key={cls._id}
              className="flex flex-col justify-between gap-4 rounded-[16px] border border-border bg-card p-5 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="inline-flex rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[11px] font-semibold text-foreground">
                      {cls.code}
                    </span>
                    <h2 className="mt-2 truncate text-[18px] leading-6 font-semibold tracking-[-0.2px] text-foreground">
                      {cls.name}
                    </h2>
                    <p className="mt-0.5 truncate text-[13px] text-muted-foreground">
                      {cls.course} · Section {cls.section || 'A'}
                    </p>
                  </div>
                  <StatusBadge status={cls.status} />
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 rounded-[12px] border border-border bg-background p-3.5 text-[12px]">
                  <div>
                    <dt className="text-muted-foreground">Instructor</dt>
                    <dd className="mt-0.5 truncate font-medium text-foreground">
                      {cls.teacher || 'TBA'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Room</dt>
                    <dd className="mt-0.5 inline-flex items-center gap-1 truncate font-medium text-foreground">
                      <MapPin className="size-3 text-primary shrink-0" aria-hidden="true" />
                      {cls.room || 'TBA'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Enrolled</dt>
                    <dd className="mt-0.5 font-medium text-foreground tabular-nums">
                      {cls.studentCount || 0} / {cls.capacity || 40} students
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Term</dt>
                    <dd className="mt-0.5 truncate font-medium text-foreground tabular-nums">
                      {[cls.semester, cls.academicYear].filter(Boolean).join(' · ') || 'Active term'}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => openRosterModal(cls)}
                  className="h-9 rounded-[10px] border-outline-strong bg-card px-3 text-[13px] font-medium hover:bg-secondary cursor-pointer"
                >
                  <Users className="size-4 text-primary" aria-hidden="true" />
                  <span>Roster ({cls.studentCount || 0})</span>
                </Button>

                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => openEditModal(cls)}
                    aria-label={`Edit ${cls.name}`}
                    className="text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setDeleteTarget(cls)}
                    aria-label={`Delete ${cls.name}`}
                    className="text-muted-foreground hover:bg-error-container hover:text-destructive cursor-pointer"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Class Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-lg rounded-[16px] border border-border bg-card p-6">
          <DialogHeader>
            <DialogTitle className="text-[18px] font-semibold text-foreground">
              {editingClass ? 'Edit Class Section' : 'Create New Class'}
            </DialogTitle>
            <DialogDescription className="text-[13px] text-muted-foreground">
              Define the class code, course track, instructor, room, and seat capacity.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSaveClass)} className="flex flex-col gap-4" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.code)}>
                <FieldLabel htmlFor="cls-code" className="text-[12px] font-medium">
                  Class Code <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  id="cls-code"
                  placeholder="CS-2026-A"
                  className="h-10 rounded-[10px] border-outline-strong uppercase"
                  {...register('code')}
                />
                <FieldError errors={errors.code ? [errors.code] : undefined} />
              </Field>

              <Field data-invalid={Boolean(errors.name)}>
                <FieldLabel htmlFor="cls-name" className="text-[12px] font-medium">
                  Class Name <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  id="cls-name"
                  placeholder="CS Batch A"
                  className="h-10 rounded-[10px] border-outline-strong"
                  {...register('name')}
                />
                <FieldError errors={errors.name ? [errors.name] : undefined} />
              </Field>

              <Field data-invalid={Boolean(errors.course)}>
                <FieldLabel className="text-[12px] font-medium">
                  Course <span className="text-destructive">*</span>
                </FieldLabel>
                <Controller
                  control={control}
                  name="course"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-10 w-full rounded-[10px] border-outline-strong">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {COURSES.map((c) => (
                          <SelectItem key={c} value={c}>
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={errors.course ? [errors.course] : undefined} />
              </Field>

              <Field data-invalid={Boolean(errors.section)}>
                <FieldLabel htmlFor="cls-section" className="text-[12px] font-medium">
                  Section
                </FieldLabel>
                <Input
                  id="cls-section"
                  placeholder="A"
                  className="h-10 rounded-[10px] border-outline-strong"
                  {...register('section')}
                />
                <FieldError errors={errors.section ? [errors.section] : undefined} />
              </Field>

              <Field>
                <FieldLabel htmlFor="cls-teacher" className="text-[12px] font-medium">
                  Instructor / Advisor
                </FieldLabel>
                <Input
                  id="cls-teacher"
                  placeholder="Dr. Sarah Malik"
                  className="h-10 rounded-[10px] border-outline-strong"
                  {...register('teacher')}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="cls-room" className="text-[12px] font-medium">
                  Room
                </FieldLabel>
                <Input
                  id="cls-room"
                  placeholder="Lab 204"
                  className="h-10 rounded-[10px] border-outline-strong"
                  {...register('room')}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="cls-semester" className="text-[12px] font-medium">
                  Semester
                </FieldLabel>
                <Input
                  id="cls-semester"
                  placeholder="Fall"
                  className="h-10 rounded-[10px] border-outline-strong"
                  {...register('semester')}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="cls-year" className="text-[12px] font-medium">
                  Academic Year
                </FieldLabel>
                <Input
                  id="cls-year"
                  placeholder="2026"
                  className="h-10 rounded-[10px] border-outline-strong tabular-nums"
                  {...register('academicYear')}
                />
              </Field>

              <Field data-invalid={Boolean(errors.capacity)}>
                <FieldLabel htmlFor="cls-capacity" className="text-[12px] font-medium">
                  Capacity
                </FieldLabel>
                <Input
                  id="cls-capacity"
                  type="number"
                  min={1}
                  max={500}
                  className="h-10 rounded-[10px] border-outline-strong tabular-nums"
                  {...register('capacity')}
                />
                <FieldError errors={errors.capacity ? [errors.capacity] : undefined} />
              </Field>

              <Field>
                <FieldLabel className="text-[12px] font-medium">Status</FieldLabel>
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-10 w-full rounded-[10px] border-outline-strong">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
            </div>

            <DialogFooter className="mt-2 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
                className="h-9 rounded-[10px] border-outline-strong bg-card px-4 text-[13px] cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-9 rounded-[10px] bg-primary px-4 text-[13px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white cursor-pointer"
              >
                {isSubmitting && <Loader2 className="size-4 animate-spin" />}
                <span>{editingClass ? 'Save Changes' : 'Create Class'}</span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Roster Modal */}
      <Dialog open={rosterOpen} onOpenChange={setRosterOpen}>
        <DialogContent className="sm:max-w-2xl rounded-[16px] border border-border bg-card p-6">
          <DialogHeader>
            <DialogTitle className="text-[18px] font-semibold text-foreground">
              {activeClass?.name || 'Class'} Roster
            </DialogTitle>
            <DialogDescription className="text-[13px] text-muted-foreground">
              {activeClass?.code} · {roster.length} / {activeClass?.capacity || 40} seats filled
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2 rounded-[12px] border border-border bg-background p-3 sm:flex-row sm:items-center">
              <Select
                value={selectedStudentId || 'none'}
                onValueChange={(v) => setSelectedStudentId(v === 'none' ? '' : v)}
              >
                <SelectTrigger className="h-9 flex-1 rounded-[10px] border-outline-strong bg-card text-[13px]">
                  <SelectValue placeholder="Select student to assign..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Select student to assign...</SelectItem>
                  {assignableStudents.map((st) => (
                    <SelectItem key={st._id} value={st._id}>
                      {st.name} ({st.studentId})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                type="button"
                disabled={!selectedStudentId || assigning}
                onClick={handleAssignStudent}
                className="h-9 rounded-[10px] bg-primary px-4 text-[13px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white cursor-pointer"
              >
                {assigning ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <UserPlus className="size-4" aria-hidden="true" />
                )}
                <span>Assign Student</span>
              </Button>
            </div>

            {rosterLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-11 w-full rounded-[10px]" />
                ))}
              </div>
            ) : roster.length === 0 ? (
              <p className="rounded-[12px] border border-border bg-background py-8 text-center text-[13px] text-muted-foreground">
                No students assigned to this class yet.
              </p>
            ) : (
              <div className="max-h-72 overflow-auto rounded-[12px] border border-border">
                <Table>
                  <TableHeader className="bg-background">
                    <TableRow className="border-border">
                      <TableHead className="px-3 py-2 text-[12px]">Student</TableHead>
                      <TableHead className="px-3 py-2 text-[12px]">Student ID</TableHead>
                      <TableHead className="px-3 py-2 text-[12px]">Status</TableHead>
                      <TableHead className="px-3 py-2 text-right text-[12px]">Remove</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {roster.map((st) => (
                      <TableRow key={st._id} className="border-border">
                        <TableCell className="px-3 py-2.5 text-[13px] font-medium">
                          <Link
                            to={`/admin/students/${st._id}`}
                            className="hover:underline"
                          >
                            {st.name}
                          </Link>
                        </TableCell>
                        <TableCell className="px-3 py-2.5 text-[12px] text-muted-foreground tabular-nums">
                          {st.studentId}
                        </TableCell>
                        <TableCell className="px-3 py-2.5">
                          <StatusBadge status={st.status} />
                        </TableCell>
                        <TableCell className="px-3 py-2.5 text-right">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleUnassignStudent(st._id)}
                            aria-label={`Remove ${st.name}`}
                            className="text-muted-foreground hover:bg-error-container hover:text-destructive cursor-pointer"
                          >
                            <UserMinus className="size-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Class Confirmation */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null)
        }}
      >
        <AlertDialogContent className="rounded-[16px] border border-border bg-card p-6">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[18px] font-semibold">
              Delete {deleteTarget?.name}?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[13px] text-muted-foreground">
              This will delete the class section and mark currently assigned students as unassigned. Student records will remain intact.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting} className="rounded-[10px]">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              onClick={handleConfirmDelete}
              className="rounded-[10px] bg-destructive text-white hover:bg-destructive/90 cursor-pointer"
            >
              {deleting ? 'Deleting...' : 'Delete Class'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
