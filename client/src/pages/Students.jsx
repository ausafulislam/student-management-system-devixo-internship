import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Archive,
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  FilterX,
  GraduationCap,
  KeyRound,
  Pencil,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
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
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { StatusBadge } from '@/components/students/StatusBadge'
import { DeleteDialog } from '@/components/students/DeleteDialog'
import { useAuth } from '@/hooks/useAuth'
import { useDebounce } from '@/hooks/useDebounce'
import {
  deleteStudent,
  exportStudentsCsv,
  getStudentStats,
  listStudents,
} from '@/services/studentService'
import {
  COURSES,
  STUDENT_STATUSES,
  formatDate,
  formatNumber,
  getInitials,
} from '@/lib/formatters'
import emptyStateImg from '@/assets/images/educloud_empty_state_1796464632357.jpg'

const PAGE_LIMIT = 10

export default function Students() {
  const { isAdmin } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  const initialSearch = searchParams.get('search') || ''
  const initialCourse = searchParams.get('course') || ''
  const rawInitialStatus = searchParams.get('status') || ''
  const initialStatus =
    rawInitialStatus === 'active' || rawInitialStatus === 'inactive'
      ? rawInitialStatus
      : ''
  const initialPage = Math.max(1, Number(searchParams.get('page')) || 1)

  const [searchInput, setSearchInput] = useState(initialSearch)
  const [courseFilter, setCourseFilter] = useState(initialCourse)
  const [statusFilter, setStatusFilter] = useState(initialStatus)
  const [page, setPage] = useState(initialPage)

  const debouncedSearch = useDebounce(searchInput, 300)

  const [data, setData] = useState({
    students: [],
    total: 0,
    page: 1,
    pages: 1,
  })
  const [summary, setSummary] = useState({
    totalStudents: 0,
    activeStudents: 0,
    inactiveStudents: 0,
    totalCourses: 0,
    courseNames: [],
  })
  const [loading, setLoading] = useState(true)
  const [refreshTick, setRefreshTick] = useState(0)
  const [selectedIds, setSelectedIds] = useState([])
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [emptyImgError, setEmptyImgError] = useState(false)

  useEffect(() => {
    const next = new URLSearchParams()
    if (debouncedSearch.trim()) next.set('search', debouncedSearch.trim())
    if (courseFilter) next.set('course', courseFilter)
    if (statusFilter) next.set('status', statusFilter)
    if (page > 1) next.set('page', String(page))
    setSearchParams(next, { replace: true })
  }, [debouncedSearch, courseFilter, statusFilter, page, setSearchParams])

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        const [listRes, statsRes] = await Promise.all([
          listStudents({
            search: debouncedSearch,
            course: courseFilter,
            status: statusFilter,
            page,
            limit: PAGE_LIMIT,
          }),
          getStudentStats(),
        ])
        if (active) {
          setData(listRes)
          setSummary({
            totalStudents: statsRes.totalStudents,
            activeStudents: statsRes.activeStudents,
            inactiveStudents: statsRes.inactiveStudents,
            totalCourses: statsRes.totalCourses,
            courseNames: statsRes.distribution.map((item) => item.course),
          })
          setSelectedIds([])
        }
      } catch (error) {
        if (active) {
          toast.error(error.message || 'Failed to load students.')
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
  }, [debouncedSearch, courseFilter, statusFilter, page, refreshTick])

  const courseOptions = useMemo(() => {
    const set = new Set([...COURSES, ...summary.courseNames])
    if (courseFilter) set.add(courseFilter)
    return Array.from(set)
  }, [summary.courseNames, courseFilter])

  const hasFilters = Boolean(searchInput.trim() || courseFilter || statusFilter)

  const handleClearFilters = () => {
    setSearchInput('')
    setCourseFilter('')
    setStatusFilter('')
    setPage(1)
  }

  const allSelected =
    data.students.length > 0 &&
    data.students.every((s) => selectedIds.includes(s._id))

  const toggleSelectAll = (checked) => {
    if (checked) {
      setSelectedIds(data.students.map((s) => s._id))
    } else {
      setSelectedIds([])
    }
  }

  const toggleSelectRow = (id, checked) => {
    setSelectedIds((prev) =>
      checked ? [...prev, id] : prev.filter((item) => item !== id)
    )
  }

  const handleExport = () => {
    const rowsToExport =
      selectedIds.length > 0
        ? data.students.filter((s) => selectedIds.includes(s._id))
        : data.students
    if (rowsToExport.length === 0) {
      toast.info('No student records to export.')
      return
    }
    exportStudentsCsv(rowsToExport)
    toast.success(`Exported ${rowsToExport.length} student records to CSV.`)
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteStudent(deleteTarget._id)
      toast.success(`Deleted ${deleteTarget.name} from student directory.`)
      setDeleteTarget(null)
      setRefreshTick((tick) => tick + 1)
    } catch (error) {
      toast.error(error.message || 'Failed to delete student.')
    } finally {
      setDeleting(false)
    }
  }

  const startIndex = data.total === 0 ? 0 : (data.page - 1) * PAGE_LIMIT + 1
  const endIndex = Math.min(data.page * PAGE_LIMIT, data.total)

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground">
            Students
          </h1>
          <p className="mt-0.5 text-[14px] text-muted-foreground">
            Manage student records, academic courses, and portal login accounts.
          </p>
        </div>

        <Button
          nativeButton={false}
          render={<Link to="/admin/students/add" />}
          className="h-10 self-start rounded-[10px] bg-primary px-4 text-[14px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white sm:self-auto"
        >
          <UserPlus className="size-[18px]" aria-hidden="true" />
          <span>Add Student</span>
        </Button>
      </section>

      {/* Summary Cards */}
      <section
        aria-label="Directory summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Card className="flex flex-row items-center justify-between gap-3 rounded-[16px] border border-border bg-card p-4 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
          <div>
            <p className="text-[12px] font-medium text-muted-foreground">Total Students</p>
            <p className="mt-0.5 text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground tabular-nums">
              {formatNumber(summary.totalStudents)}
            </p>
          </div>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] border border-border bg-background text-primary">
            <GraduationCap className="size-5" aria-hidden="true" />
          </span>
        </Card>

        <Card className="flex flex-row items-center justify-between gap-3 rounded-[16px] border border-border bg-card p-4 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
          <div>
            <p className="text-[12px] font-medium text-muted-foreground">Active Students</p>
            <p className="mt-0.5 text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground tabular-nums">
              {formatNumber(summary.activeStudents)}
            </p>
          </div>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-success-container text-[#003907]">
            <CheckCircle2 className="size-5" aria-hidden="true" />
          </span>
        </Card>

        <Card className="flex flex-row items-center justify-between gap-3 rounded-[16px] border border-border bg-card p-4 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
          <div>
            <p className="text-[12px] font-medium text-muted-foreground">Inactive Students</p>
            <p className="mt-0.5 text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground tabular-nums">
              {formatNumber(summary.inactiveStudents)}
            </p>
          </div>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-secondary text-muted-foreground">
            <Archive className="size-5" aria-hidden="true" />
          </span>
        </Card>

        <Card className="flex flex-row items-center justify-between gap-3 rounded-[16px] border border-border bg-card p-4 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
          <div>
            <p className="text-[12px] font-medium text-muted-foreground">Active Courses</p>
            <p className="mt-0.5 text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground tabular-nums">
              {formatNumber(summary.totalCourses)}
            </p>
          </div>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-primary-container text-on-primary-container">
            <BookOpen className="size-5" aria-hidden="true" />
          </span>
        </Card>
      </section>

      {/* Main Directory Card */}
      <Card className="overflow-hidden rounded-[16px] border border-border bg-card p-0 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
        {/* Toolbar */}
        <div className="flex flex-col justify-between gap-3 border-b border-border p-4 lg:flex-row lg:items-center">
          <div className="flex flex-1 flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <div className="relative flex items-center sm:w-72">
              <Search
                className="pointer-events-none absolute left-3 size-4 text-muted-text"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value)
                  setPage(1)
                }}
                placeholder="Search by name, email, or ID..."
                aria-label="Search students"
                className="h-10 w-full rounded-[10px] border-border bg-background pl-9 pr-3 text-[13px] focus-visible:bg-card"
              />
            </div>

            <Select
              value={courseFilter || 'all'}
              onValueChange={(val) => {
                setCourseFilter(val === 'all' ? '' : val)
                setPage(1)
              }}
            >
              <SelectTrigger
                aria-label="Filter by course"
                className="h-10 w-full sm:w-48 rounded-[10px] border-outline-strong bg-card px-3 text-[13px]"
              >
                <SelectValue placeholder="All Courses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Courses</SelectItem>
                {courseOptions.map((courseName) => (
                  <SelectItem key={courseName} value={courseName}>
                    {courseName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={statusFilter || 'all'}
              onValueChange={(val) => {
                setStatusFilter(val === 'all' ? '' : val)
                setPage(1)
              }}
            >
              <SelectTrigger
                aria-label="Filter by status"
                className="h-10 w-full sm:w-40 rounded-[10px] border-outline-strong bg-card px-3 text-[13px]"
              >
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {STUDENT_STATUSES.map((st) => (
                  <SelectItem key={st.value} value={st.value}>
                    {st.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasFilters && (
              <Button
                type="button"
                variant="ghost"
                onClick={handleClearFilters}
                className="h-10 rounded-[10px] px-3 text-[13px] text-muted-foreground hover:bg-background hover:text-foreground cursor-pointer"
              >
                <FilterX className="size-4" aria-hidden="true" />
                <span>Clear Filters</span>
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={handleExport}
              className="h-10 rounded-[10px] border-outline-strong bg-card px-3.5 text-[13px] font-medium hover:bg-secondary cursor-pointer"
            >
              <Download className="size-4" aria-hidden="true" />
              <span>
                {selectedIds.length > 0
                  ? `Export Selected (${selectedIds.length})`
                  : 'Export CSV'}
              </span>
            </Button>
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="flex flex-col gap-3 p-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-14 w-full rounded-[10px]" />
            ))}
          </div>
        ) : data.students.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
            {!emptyImgError ? (
              <img
                src={emptyStateImg}
                alt="No matching students"
                referrerPolicy="no-referrer"
                onError={() => setEmptyImgError(true)}
                className="h-32 w-44 rounded-[12px] object-contain"
              />
            ) : (
              <div className="flex size-16 items-center justify-center rounded-full bg-background border border-border text-primary">
                <GraduationCap className="size-8" />
              </div>
            )}
            <h2 className="text-[18px] font-semibold text-foreground">
              {hasFilters ? 'No matching students found' : 'No student records yet'}
            </h2>
            <p className="max-w-sm text-[13px] text-muted-foreground">
              {hasFilters
                ? 'Try adjusting your search query or clearing the course and status filters.'
                : 'Get started by registering your first student into the EduCloud directory.'}
            </p>
            <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
              {hasFilters && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClearFilters}
                  className="h-10 rounded-[10px] border-outline-strong px-4 text-[14px] font-medium cursor-pointer"
                >
                  Clear All Filters
                </Button>
              )}
              <Button
                nativeButton={false}
                render={<Link to="/admin/students/add" />}
                className="h-10 rounded-[10px] bg-primary px-4 text-[14px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white"
              >
                <UserPlus className="size-4" aria-hidden="true" />
                <span>Add Student</span>
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Mobile Card List (<768px) */}
            <div className="divide-y divide-border md:hidden">
              {data.students.map((student) => (
                <article key={student._id} className="flex flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      to={`/admin/students/${student._id}`}
                      className="flex min-w-0 items-center gap-3"
                    >
                      <Avatar className="size-10 border border-border shrink-0">
                        <AvatarFallback className="bg-background text-foreground text-xs font-semibold">
                          {getInitials(student.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-medium text-foreground">
                          {student.name}
                        </p>
                        <p className="truncate text-[12px] text-muted-foreground">
                          {student.email}
                        </p>
                      </div>
                    </Link>
                    <StatusBadge status={student.status} className="shrink-0" />
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-[10px] border border-border bg-background p-2.5 text-[12px]">
                    <div>
                      <span className="text-muted-foreground">ID: </span>
                      <span className="font-medium text-foreground tabular-nums">
                        {student.studentId}
                      </span>
                    </div>
                    <div className="truncate">
                      <span className="text-muted-foreground">Course: </span>
                      <span className="font-medium text-foreground">
                        {student.course}
                      </span>
                    </div>
                    <div className="col-span-2 flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-[11px] text-muted-foreground">
                        {student.user?.username || `${student.studentId}@student.educloud`}
                      </span>
                      <span
                        className={
                          student.user?.passwordSet
                            ? 'rounded-full bg-success-container px-2 py-0.5 text-[11px] font-medium text-[#003907]'
                            : 'rounded-full bg-warning-container px-2 py-0.5 text-[11px] font-medium text-[#78350F]'
                        }
                      >
                        {student.user?.passwordSet ? 'Password Set' : 'Password Not Set'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <Button
                      nativeButton={false}
                      variant="outline"
                      size="sm"
                      render={<Link to={`/admin/students/${student._id}`} />}
                      className="h-9 rounded-[8px] border-border px-3 text-[12px]"
                    >
                      View
                    </Button>
                    <Button
                      nativeButton={false}
                      variant="outline"
                      size="sm"
                      render={<Link to={`/admin/students/${student._id}/edit`} />}
                      className="h-9 rounded-[8px] border-border px-3 text-[12px]"
                    >
                      Edit
                    </Button>
                    {isAdmin && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteTarget(student)}
                        className="h-9 rounded-[8px] border-border px-3 text-[12px] text-destructive hover:bg-error-container hover:text-destructive cursor-pointer"
                      >
                        Delete
                      </Button>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {/* Desktop & Tablet Table (768px+) */}
            <div className="hidden md:block">
              <Table className="min-w-[920px]">
                <TableHeader className="bg-background">
                  <TableRow className="border-border hover:bg-background">
                    <TableHead className="w-10 px-4 py-3">
                      <Checkbox
                        checked={allSelected}
                        onCheckedChange={toggleSelectAll}
                        aria-label="Select all rows"
                      />
                    </TableHead>
                    <TableHead className="px-4 py-3 text-[12px] font-medium text-muted-foreground">
                      Student
                    </TableHead>
                    <TableHead className="px-4 py-3 text-[12px] font-medium text-muted-foreground">
                      Student ID
                    </TableHead>
                    <TableHead className="px-4 py-3 text-[12px] font-medium text-muted-foreground">
                      Course
                    </TableHead>
                    <TableHead className="px-4 py-3 text-[12px] font-medium text-muted-foreground">
                      Portal Account
                    </TableHead>
                    <TableHead className="px-4 py-3 text-[12px] font-medium text-muted-foreground">
                      Reg. Date
                    </TableHead>
                    <TableHead className="px-4 py-3 text-[12px] font-medium text-muted-foreground">
                      Status
                    </TableHead>
                    <TableHead className="px-4 py-3 text-right text-[12px] font-medium text-muted-foreground">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {data.students.map((student) => {
                    const isChecked = selectedIds.includes(student._id)
                    const passwordSet = Boolean(student.user?.passwordSet)
                    return (
                      <TableRow
                        key={student._id}
                        data-state={isChecked ? 'selected' : undefined}
                        className="border-border hover:bg-background"
                      >
                        <TableCell className="px-4 py-3.5">
                          <Checkbox
                            checked={isChecked}
                            onCheckedChange={(checked) =>
                              toggleSelectRow(student._id, Boolean(checked))
                            }
                            aria-label={`Select ${student.name}`}
                          />
                        </TableCell>
                        <TableCell className="px-4 py-3.5">
                          <Link
                            to={`/admin/students/${student._id}`}
                            className="flex items-center gap-3 group"
                          >
                            <Avatar className="size-9 border border-border shrink-0">
                              <AvatarFallback className="bg-background text-foreground text-xs font-semibold">
                                {getInitials(student.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="truncate text-[14px] font-medium text-foreground group-hover:text-primary transition-colors">
                                {student.name}
                              </p>
                              <p className="truncate text-[12px] text-muted-foreground">
                                {student.email}
                              </p>
                            </div>
                          </Link>
                        </TableCell>
                        <TableCell className="px-4 py-3.5 text-[13px] text-foreground tabular-nums">
                          {student.studentId}
                        </TableCell>
                        <TableCell className="px-4 py-3.5 text-[13px] text-foreground">
                          {student.course}
                        </TableCell>
                        <TableCell className="px-4 py-3.5">
                          <div className="flex flex-col gap-0.5">
                            <span className="inline-flex items-center gap-1 text-[12px] font-medium">
                              <KeyRound
                                className={
                                  passwordSet
                                    ? 'size-3.5 text-primary'
                                    : 'size-3.5 text-warning'
                                }
                                aria-hidden="true"
                              />
                              <span
                                className={
                                  passwordSet ? 'text-[#003907]' : 'text-[#78350F]'
                                }
                              >
                                {passwordSet ? 'Password Set' : 'Not Set'}
                              </span>
                            </span>
                            <span className="font-mono text-[11px] text-muted-foreground">
                              {student.user?.username || `${student.studentId}@student.educloud`}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-3.5 text-[13px] text-muted-foreground tabular-nums">
                          {formatDate(student.createdAt)}
                        </TableCell>
                        <TableCell className="px-4 py-3.5">
                          <StatusBadge status={student.status} />
                        </TableCell>
                        <TableCell className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              nativeButton={false}
                              variant="ghost"
                              size="icon-sm"
                              render={<Link to={`/admin/students/${student._id}`} />}
                              title="View Details"
                              aria-label={`View ${student.name}`}
                              className="text-muted-foreground hover:bg-secondary hover:text-foreground"
                            >
                              <Eye className="size-4" />
                            </Button>
                            <Button
                              nativeButton={false}
                              variant="ghost"
                              size="icon-sm"
                              render={<Link to={`/admin/students/${student._id}/edit`} />}
                              title="Edit Student"
                              aria-label={`Edit ${student.name}`}
                              className="text-muted-foreground hover:bg-secondary hover:text-foreground"
                            >
                              <Pencil className="size-4" />
                            </Button>
                            {isAdmin && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                onClick={() => setDeleteTarget(student)}
                                title="Delete Student"
                                aria-label={`Delete ${student.name}`}
                                className="text-muted-foreground hover:bg-error-container hover:text-destructive cursor-pointer"
                              >
                                <Trash2 className="size-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-border bg-card px-4 py-3 sm:flex-row">
              <p className="text-[13px] text-muted-foreground tabular-nums">
                Showing{' '}
                <span className="font-medium text-foreground">
                  {startIndex}-{endIndex}
                </span>{' '}
                of{' '}
                <span className="font-medium text-foreground">
                  {formatNumber(data.total)}
                </span>{' '}
                students ({PAGE_LIMIT} per page)
              </p>

              <Pagination className="mx-0 w-auto">
                <PaginationContent className="gap-1.5">
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault()
                        if (data.page > 1) setPage(data.page - 1)
                      }}
                      className={
                        data.page <= 1
                          ? 'pointer-events-none opacity-50 h-8 border border-border rounded-[8px]'
                          : 'h-8 border border-border rounded-[8px] hover:bg-background cursor-pointer'
                      }
                    />
                  </PaginationItem>

                  {Array.from({ length: data.pages }, (_, idx) => idx + 1).map(
                    (pageNum) => (
                      <PaginationItem key={pageNum}>
                        <PaginationLink
                          href="#"
                          isActive={pageNum === data.page}
                          onClick={(e) => {
                            e.preventDefault()
                            setPage(pageNum)
                          }}
                          className={
                            pageNum === data.page
                              ? 'size-8 rounded-[8px] border-primary bg-primary text-primary-foreground font-medium tabular-nums hover:bg-primary hover:text-primary-foreground cursor-pointer'
                              : 'size-8 rounded-[8px] border border-border text-foreground tabular-nums hover:bg-background cursor-pointer'
                          }
                        >
                          {pageNum}
                        </PaginationLink>
                      </PaginationItem>
                    )
                  )}

                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={(e) => {
                        e.preventDefault()
                        if (data.page < data.pages) setPage(data.page + 1)
                      }}
                      className={
                        data.page >= data.pages
                          ? 'pointer-events-none opacity-50 h-8 border border-border rounded-[8px]'
                          : 'h-8 border border-border rounded-[8px] hover:bg-background cursor-pointer'
                      }
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          </>
        )}
      </Card>

      <DeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null)
        }}
        studentName={deleteTarget?.name}
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
