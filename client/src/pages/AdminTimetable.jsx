import { useEffect, useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  CalendarDays,
  Clock,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  User,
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
import { listClasses } from '@/services/classService'
import {
  DAYS_OF_WEEK,
  createTimetableEntry,
  deleteTimetableEntry,
  listTimetable,
  updateTimetableEntry,
} from '@/services/timetableService'

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/

const timetableSchema = z
  .object({
    class: z.string().min(1, 'Class is required'),
    dayOfWeek: z.enum(DAYS_OF_WEEK),
    startTime: z.string().regex(timeRegex, 'Start time must be HH:MM'),
    endTime: z.string().regex(timeRegex, 'End time must be HH:MM'),
    subject: z.string().trim().min(2, 'Subject is required').max(100),
    teacher: z.string().trim().min(2, 'Teacher is required').max(60),
    room: z.string().trim().max(40).optional(),
  })
  .refine((data) => data.endTime > data.startTime, {
    message: 'End time must be after start time',
    path: ['endTime'],
  })

export default function AdminTimetable() {
  const [classes, setClasses] = useState([])
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [classFilter, setClassFilter] = useState('')
  const [dayFilter, setDayFilter] = useState('')
  const [refreshTick, setRefreshTick] = useState(0)

  const [formOpen, setFormOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const triggerRefresh = () => setRefreshTick((prev) => prev + 1)

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(timetableSchema),
    defaultValues: {
      class: '',
      dayOfWeek: 'Monday',
      startTime: '09:00',
      endTime: '10:00',
      subject: '',
      teacher: '',
      room: '',
    },
  })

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

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        const res = await listTimetable({
          classId: classFilter,
          dayOfWeek: dayFilter,
        })
        if (active) {
          setEntries(res.entries || [])
        }
      } catch (err) {
        if (active) {
          toast.error(err.message || 'Failed to load timetable.')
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
  }, [classFilter, dayFilter, refreshTick])

  const groupedByDay = useMemo(() => {
    const days = dayFilter ? [dayFilter] : DAYS_OF_WEEK
    return days.map((day) => ({
      day,
      items: entries.filter((item) => item.dayOfWeek === day),
    }))
  }, [entries, dayFilter])

  const openCreateModal = () => {
    setEditingEntry(null)
    const defaultClass = classes.find((c) => c._id === classFilter) || classes[0]
    reset({
      class: defaultClass?._id || '',
      dayOfWeek: dayFilter || 'Monday',
      startTime: '09:00',
      endTime: '10:00',
      subject: '',
      teacher: defaultClass?.teacher || '',
      room: defaultClass?.room || '',
    })
    setFormOpen(true)
  }

  const openEditModal = (entry) => {
    setEditingEntry(entry)
    reset({
      class: entry.class?._id || entry.class || '',
      dayOfWeek: entry.dayOfWeek,
      startTime: entry.startTime,
      endTime: entry.endTime,
      subject: entry.subject,
      teacher: entry.teacher,
      room: entry.room || '',
    })
    setFormOpen(true)
  }

  const onSaveEntry = async (values) => {
    try {
      if (editingEntry) {
        await updateTimetableEntry(editingEntry._id, values)
        toast.success(`Updated ${values.subject} session.`)
      } else {
        await createTimetableEntry(values)
        toast.success(`Scheduled ${values.subject} on ${values.dayOfWeek}.`)
      }
      setFormOpen(false)
      triggerRefresh()
    } catch (err) {
      toast.error(err.message || 'Schedule conflict or invalid entry.')
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteTimetableEntry(deleteTarget._id)
      toast.success(`Removed ${deleteTarget.subject} from timetable.`)
      setDeleteTarget(null)
      triggerRefresh()
    } catch (err) {
      toast.error(err.message || 'Failed to delete timetable entry.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground">
            Class Timetable
          </h1>
          <p className="mt-0.5 text-[14px] text-muted-foreground">
            Manage weekly lecture schedules with automatic class and room conflict detection.
          </p>
        </div>

        <Button
          type="button"
          onClick={openCreateModal}
          disabled={classes.length === 0}
          className="h-10 rounded-[10px] bg-primary px-4 text-[14px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white self-start sm:self-auto cursor-pointer"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Add Schedule Slot</span>
        </Button>
      </section>

      {/* Filters */}
      <Card className="rounded-[16px] border border-border bg-card p-4 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Select
            value={classFilter || 'all'}
            onValueChange={(val) => setClassFilter(val === 'all' ? '' : val)}
          >
            <SelectTrigger className="h-10 w-full sm:w-64 rounded-[10px] border-outline-strong bg-card text-[13px]">
              <SelectValue placeholder="All classes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Classes</SelectItem>
              {classes.map((cls) => (
                <SelectItem key={cls._id} value={cls._id}>
                  {cls.name} ({cls.code})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={dayFilter || 'all'}
            onValueChange={(val) => setDayFilter(val === 'all' ? '' : val)}
          >
            <SelectTrigger className="h-10 w-full sm:w-48 rounded-[10px] border-outline-strong bg-card text-[13px]">
              <SelectValue placeholder="All days" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Monday to Saturday</SelectItem>
              {DAYS_OF_WEEK.map((day) => (
                <SelectItem key={day} value={day}>
                  {day}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-52 rounded-[16px]" />
          ))}
        </div>
      ) : classes.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 rounded-[16px] border border-border bg-card p-10 text-center ring-0">
          <CalendarDays className="size-8 text-primary" aria-hidden="true" />
          <h2 className="text-[18px] font-semibold text-foreground">
            Create a class first
          </h2>
          <p className="max-w-md text-[13px] text-muted-foreground">
            Timetable slots are linked to classes. Add at least one class under Academics before scheduling sessions.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {groupedByDay.map(({ day, items }) => (
            <Card
              key={day}
              className="flex flex-col rounded-[16px] border border-border bg-card p-5 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]"
            >
              <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
                <h2 className="text-[16px] font-semibold text-foreground">{day}</h2>
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
                  {items.length} {items.length === 1 ? 'session' : 'sessions'}
                </span>
              </div>

              {items.length === 0 ? (
                <p className="py-6 text-center text-[13px] text-muted-foreground">
                  No sessions scheduled.
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {items.map((item) => (
                    <li
                      key={item._id}
                      className="rounded-[12px] border border-border bg-background p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary-container px-2 py-0.5 text-[11px] font-semibold text-on-primary-container tabular-nums">
                            <Clock className="size-3" aria-hidden="true" />
                            {item.startTime} - {item.endTime}
                          </span>
                          <p className="mt-1.5 font-medium text-[14px] text-foreground">
                            {item.subject}
                          </p>
                          <p className="text-[12px] text-muted-foreground">
                            {item.class?.name || 'Class'} ({item.class?.code || ''})
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => openEditModal(item)}
                            aria-label={`Edit ${item.subject}`}
                            className="text-muted-foreground hover:bg-card hover:text-foreground cursor-pointer"
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setDeleteTarget(item)}
                            aria-label={`Delete ${item.subject}`}
                            className="text-muted-foreground hover:bg-error-container hover:text-destructive cursor-pointer"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <User className="size-3.5 text-primary" aria-hidden="true" />
                          {item.teacher}
                        </span>
                        {item.room && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3.5 text-primary" aria-hidden="true" />
                            {item.room}
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Slot Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-lg rounded-[16px] border border-border bg-card p-6">
          <DialogHeader>
            <DialogTitle className="text-[18px] font-semibold text-foreground">
              {editingEntry ? 'Edit Timetable Slot' : 'Add Timetable Slot'}
            </DialogTitle>
            <DialogDescription className="text-[13px] text-muted-foreground">
              Assign a subject session to a class, day, room, and time interval. Overlapping class or room slots are blocked automatically.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSaveEntry)} className="flex flex-col gap-4" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.class)}>
                <FieldLabel className="text-[12px] font-medium">
                  Class <span className="text-destructive">*</span>
                </FieldLabel>
                <Controller
                  control={control}
                  name="class"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-10 w-full rounded-[10px] border-outline-strong">
                        <SelectValue placeholder="Select class" />
                      </SelectTrigger>
                      <SelectContent>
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

              <Field data-invalid={Boolean(errors.dayOfWeek)}>
                <FieldLabel className="text-[12px] font-medium">
                  Day of Week <span className="text-destructive">*</span>
                </FieldLabel>
                <Controller
                  control={control}
                  name="dayOfWeek"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-10 w-full rounded-[10px] border-outline-strong">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DAYS_OF_WEEK.map((day) => (
                          <SelectItem key={day} value={day}>
                            {day}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={errors.dayOfWeek ? [errors.dayOfWeek] : undefined} />
              </Field>

              <Field data-invalid={Boolean(errors.startTime)}>
                <FieldLabel htmlFor="tt-start" className="text-[12px] font-medium">
                  Start Time <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  id="tt-start"
                  type="time"
                  className="h-10 rounded-[10px] border-outline-strong tabular-nums"
                  {...register('startTime')}
                />
                <FieldError errors={errors.startTime ? [errors.startTime] : undefined} />
              </Field>

              <Field data-invalid={Boolean(errors.endTime)}>
                <FieldLabel htmlFor="tt-end" className="text-[12px] font-medium">
                  End Time <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  id="tt-end"
                  type="time"
                  className="h-10 rounded-[10px] border-outline-strong tabular-nums"
                  {...register('endTime')}
                />
                <FieldError errors={errors.endTime ? [errors.endTime] : undefined} />
              </Field>

              <Field data-invalid={Boolean(errors.subject)} className="sm:col-span-2">
                <FieldLabel htmlFor="tt-subject" className="text-[12px] font-medium">
                  Subject <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  id="tt-subject"
                  placeholder="Data Structures & Algorithms"
                  className="h-10 rounded-[10px] border-outline-strong"
                  {...register('subject')}
                />
                <FieldError errors={errors.subject ? [errors.subject] : undefined} />
              </Field>

              <Field data-invalid={Boolean(errors.teacher)}>
                <FieldLabel htmlFor="tt-teacher" className="text-[12px] font-medium">
                  Instructor <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  id="tt-teacher"
                  placeholder="Dr. Sarah Malik"
                  className="h-10 rounded-[10px] border-outline-strong"
                  {...register('teacher')}
                />
                <FieldError errors={errors.teacher ? [errors.teacher] : undefined} />
              </Field>

              <Field>
                <FieldLabel htmlFor="tt-room" className="text-[12px] font-medium">
                  Room
                </FieldLabel>
                <Input
                  id="tt-room"
                  placeholder="Lab 204"
                  className="h-10 rounded-[10px] border-outline-strong"
                  {...register('room')}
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
                <span>{editingEntry ? 'Save Changes' : 'Save Slot'}</span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Slot Dialog */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null)
        }}
      >
        <AlertDialogContent className="rounded-[16px] border border-border bg-card p-6">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[18px] font-semibold">
              Remove timetable session?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[13px] text-muted-foreground">
              This will remove {deleteTarget?.subject} ({deleteTarget?.dayOfWeek}{' '}
              {deleteTarget?.startTime} - {deleteTarget?.endTime}) from the schedule.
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
              {deleting ? 'Removing...' : 'Remove Slot'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
