import { useEffect, useState } from 'react'
import {
  CheckCheck,
  ClipboardCheck,
  Loader2,
  Save,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
import { StatCard } from '@/components/students/StatCard'
import { listClasses } from '@/services/classService'
import {
  ATTENDANCE_STATUSES,
  getAttendanceSheet,
  getAttendanceSummary,
  markClassAttendance,
} from '@/services/attendanceService'
import { cn } from '@/lib/utils'

const STATUS_BUTTON_STYLES = {
  present: {
    active: 'border-[#24892B] bg-success-container text-[#003907]',
    idle: 'border-outline-strong bg-card text-muted-foreground hover:text-foreground',
  },
  absent: {
    active: 'border-destructive bg-error-container text-[#690005]',
    idle: 'border-outline-strong bg-card text-muted-foreground hover:text-foreground',
  },
  late: {
    active: 'border-warning bg-warning-container text-[#78350F]',
    idle: 'border-outline-strong bg-card text-muted-foreground hover:text-foreground',
  },
  leave: {
    active: 'border-outline-strong bg-secondary text-foreground',
    idle: 'border-outline-strong bg-card text-muted-foreground hover:text-foreground',
  },
}

export default function AdminAttendance() {
  const today = new Date().toISOString().slice(0, 10)
  const [classes, setClasses] = useState([])
  const [classesLoading, setClassesLoading] = useState(true)

  const [selectedClassId, setSelectedClassId] = useState('')
  const [selectedDate, setSelectedDate] = useState(today)
  const [sheetLoading, setSheetLoading] = useState(false)
  const [sheet, setSheet] = useState([])
  const [drafts, setDrafts] = useState({})
  const [saving, setSaving] = useState(false)
  const [sheetRefreshTick, setSheetRefreshTick] = useState(0)

  const [summaryClassId, setSummaryClassId] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [summaryLoading, setSummaryLoading] = useState(false)
  const [summaryData, setSummaryData] = useState({
    summary: { total: 0, present: 0, absent: 0, late: 0, leave: 0, rate: 0 },
    students: [],
  })

  useEffect(() => {
    let active = true
    const load = async () => {
      setClassesLoading(true)
      try {
        const res = await listClasses()
        const list = res.classes || []
        if (active) {
          setClasses(list)
          if (list.length > 0) {
            setSelectedClassId((prev) => prev || list[0]._id)
          }
        }
      } catch (err) {
        if (active) toast.error(err.message || 'Failed to load classes.')
      } finally {
        if (active) setClassesLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    const load = async () => {
      if (!selectedClassId || !selectedDate) {
        if (active) {
          setSheet([])
          setDrafts({})
        }
        return
      }
      setSheetLoading(true)
      try {
        const res = await getAttendanceSheet({
          classId: selectedClassId,
          date: selectedDate,
        })
        if (active) {
          const rows = res.sheet || []
          setSheet(rows)
          const nextDrafts = {}
          for (const row of rows) {
            nextDrafts[row.student._id] = {
              status: row.status || 'present',
              remarks: row.remarks || '',
            }
          }
          setDrafts(nextDrafts)
        }
      } catch (err) {
        if (active) toast.error(err.message || 'Failed to load attendance sheet.')
      } finally {
        if (active) setSheetLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [selectedClassId, selectedDate, sheetRefreshTick])

  useEffect(() => {
    let active = true
    const loadSummary = async () => {
      setSummaryLoading(true)
      try {
        const res = await getAttendanceSummary({
          classId: summaryClassId,
          from: fromDate,
          to: toDate,
        })
        if (active && res) {
          setSummaryData(res)
        }
      } catch (err) {
        if (active) toast.error(err.message || 'Failed to load attendance summary.')
      } finally {
        if (active) setSummaryLoading(false)
      }
    }
    loadSummary()
    return () => {
      active = false
    }
  }, [summaryClassId, fromDate, toDate, sheetRefreshTick])

  const updateRowDraft = (studentId, patch) => {
    setDrafts((prev) => ({
      ...prev,
      [studentId]: {
        status: prev[studentId]?.status || 'present',
        remarks: prev[studentId]?.remarks || '',
        ...patch,
      },
    }))
  }

  const handleMarkAllPresent = () => {
    setDrafts((prev) => {
      const next = { ...prev }
      for (const row of sheet) {
        next[row.student._id] = {
          ...(next[row.student._id] || {}),
          status: 'present',
          remarks: next[row.student._id]?.remarks || '',
        }
      }
      return next
    })
  }

  const handleSaveAttendance = async () => {
    if (!selectedClassId || !selectedDate || sheet.length === 0) return
    setSaving(true)
    try {
      const records = sheet.map((row) => ({
        studentId: row.student._id,
        status: drafts[row.student._id]?.status || 'present',
        remarks: drafts[row.student._id]?.remarks || '',
      }))
      const res = await markClassAttendance({
        classId: selectedClassId,
        date: selectedDate,
        records,
      })
      toast.success(res.message || 'Attendance saved.')
      setSheetRefreshTick((prev) => prev + 1)
    } catch (err) {
      toast.error(err.message || 'Failed to save attendance.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6">
      <section>
        <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.3px] text-foreground">
          Attendance Management
        </h1>
        <p className="mt-0.5 text-[14px] text-muted-foreground">
          Mark daily class attendance once per date and review student attendance summaries.
        </p>
      </section>

      <Tabs defaultValue="mark" className="gap-5">
        <TabsList className="w-fit rounded-[12px] border border-border bg-secondary/75 p-1 group-data-horizontal/tabs:h-11">
          <TabsTrigger
            value="mark"
            className="h-full rounded-[8px] px-4 py-1.5 text-[13px] font-medium data-active:border data-active:border-border data-active:bg-card data-active:text-foreground cursor-pointer"
          >
            Mark Daily Sheet
          </TabsTrigger>
          <TabsTrigger
            value="summary"
            className="h-full rounded-[8px] px-4 py-1.5 text-[13px] font-medium data-active:border data-active:border-border data-active:bg-card data-active:text-foreground cursor-pointer"
          >
            Attendance Summary
          </TabsTrigger>
        </TabsList>

        <TabsContent value="mark" className="flex flex-col gap-5">
          <Card className="rounded-[16px] border border-border bg-card p-4 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Select
                  value={selectedClassId || 'none'}
                  onValueChange={(val) => setSelectedClassId(val === 'none' ? '' : val)}
                >
                  <SelectTrigger className="h-10 w-full sm:w-64 rounded-[10px] border-outline-strong bg-card text-[13px]">
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.length === 0 ? (
                      <SelectItem value="none">No classes available</SelectItem>
                    ) : (
                      classes.map((cls) => (
                        <SelectItem key={cls._id} value={cls._id}>
                          {cls.name} ({cls.code})
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>

                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  aria-label="Attendance date"
                  className="h-10 w-full sm:w-44 rounded-[10px] border-outline-strong bg-card px-3 text-[13px] tabular-nums"
                />
              </div>

              {sheet.length > 0 && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleMarkAllPresent}
                    className="h-10 rounded-[10px] border-outline-strong bg-card px-3.5 text-[13px] font-medium hover:bg-secondary cursor-pointer"
                  >
                    <CheckCheck className="size-4 text-primary" aria-hidden="true" />
                    <span>Mark All Present</span>
                  </Button>
                  <Button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveAttendance}
                    className="h-10 rounded-[10px] bg-primary px-4 text-[13px] font-medium text-primary-foreground hover:bg-primary-hover hover:text-white cursor-pointer"
                  >
                    {saving ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Save className="size-4" aria-hidden="true" />
                    )}
                    <span>{saving ? 'Saving...' : 'Save Attendance'}</span>
                  </Button>
                </div>
              )}
            </div>
          </Card>

          {classesLoading || sheetLoading ? (
            <Card className="rounded-[16px] border border-border bg-card p-5 ring-0">
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-12 w-full rounded-[10px]" />
                ))}
              </div>
            </Card>
          ) : classes.length === 0 ? (
            <Card className="flex flex-col items-center justify-center gap-2 rounded-[16px] border border-border bg-card p-10 text-center ring-0">
              <ClipboardCheck className="size-8 text-primary" aria-hidden="true" />
              <h2 className="text-[18px] font-semibold">No classes created yet</h2>
              <p className="text-[13px] text-muted-foreground">
                Create a class and assign students before recording daily attendance.
              </p>
            </Card>
          ) : sheet.length === 0 ? (
            <Card className="flex flex-col items-center justify-center gap-2 rounded-[16px] border border-border bg-card p-10 text-center ring-0">
              <Users className="size-8 text-primary" aria-hidden="true" />
              <h2 className="text-[18px] font-semibold">No students in this class</h2>
              <p className="text-[13px] text-muted-foreground">
                Assign students to this class under Academics &gt; Classes to mark attendance.
              </p>
            </Card>
          ) : (
            <Card className="overflow-hidden rounded-[16px] border border-border bg-card p-0 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
              <Table>
                <TableHeader className="bg-background">
                  <TableRow className="border-border">
                    <TableHead className="px-4 py-3 text-[12px] font-medium text-muted-foreground">
                      Student
                    </TableHead>
                    <TableHead className="px-4 py-3 text-[12px] font-medium text-muted-foreground">
                      Student ID
                    </TableHead>
                    <TableHead className="px-4 py-3 text-[12px] font-medium text-muted-foreground">
                      Status
                    </TableHead>
                    <TableHead className="px-4 py-3 text-[12px] font-medium text-muted-foreground">
                      Remarks
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sheet.map((row) => {
                    const st = row.student
                    const currentStatus = drafts[st._id]?.status || 'present'
                    const currentRemarks = drafts[st._id]?.remarks || ''
                    return (
                      <TableRow key={st._id} className="border-border">
                        <TableCell className="px-4 py-3">
                          <p className="text-[14px] font-medium text-foreground">{st.name}</p>
                          <p className="text-[12px] text-muted-foreground">{st.email}</p>
                        </TableCell>
                        <TableCell className="px-4 py-3 text-[13px] text-foreground tabular-nums">
                          {st.studentId}
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            {ATTENDANCE_STATUSES.map((opt) => {
                              const active = currentStatus === opt.value
                              const styles = STATUS_BUTTON_STYLES[opt.value]
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() => updateRowDraft(st._id, { status: opt.value })}
                                  className={cn(
                                    'rounded-full border px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer',
                                    active ? styles.active : styles.idle
                                  )}
                                >
                                  {opt.label}
                                </button>
                              )
                            })}
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          <Input
                            value={currentRemarks}
                            onChange={(e) => updateRowDraft(st._id, { remarks: e.target.value })}
                            placeholder="Optional note"
                            className="h-9 min-w-[160px] rounded-[10px] border-outline-strong bg-card text-[13px]"
                          />
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="summary" className="flex flex-col gap-5">
          <Card className="rounded-[16px] border border-border bg-card p-4 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Select
                value={summaryClassId || 'all'}
                onValueChange={(val) => setSummaryClassId(val === 'all' ? '' : val)}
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

              <Input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                aria-label="From date"
                className="h-10 w-full sm:w-44 rounded-[10px] border-outline-strong bg-card px-3 text-[13px] tabular-nums"
              />
              <Input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                aria-label="To date"
                className="h-10 w-full sm:w-44 rounded-[10px] border-outline-strong bg-card px-3 text-[13px] tabular-nums"
              />
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Attendance Rate"
              value={`${summaryData.summary?.rate || 0}%`}
              icon={ClipboardCheck}
              badgeTone="primary"
              badge="Present + Late"
              subtitle={`${summaryData.summary?.total || 0} total marks`}
            />
            <StatCard
              title="Present"
              value={String(summaryData.summary?.present || 0)}
              badgeTone="success"
              badge="On Time"
              subtitle="Recorded present marks"
            />
            <StatCard
              title="Absent"
              value={String(summaryData.summary?.absent || 0)}
              badgeTone="neutral"
              badge="Missed"
              subtitle="Recorded absences"
            />
            <StatCard
              title="Late & Leave"
              value={String((summaryData.summary?.late || 0) + (summaryData.summary?.leave || 0))}
              badgeTone="neutral"
              badge={`${summaryData.summary?.late || 0} late / ${summaryData.summary?.leave || 0} leave`}
              subtitle="Partial or excused"
            />
          </div>

          <Card className="overflow-hidden rounded-[16px] border border-border bg-card p-0 ring-0 shadow-[0_1px_2px_rgba(13,23,15,0.03)]">
            {summaryLoading ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-10 w-full rounded-[10px]" />
                ))}
              </div>
            ) : summaryData.students?.length === 0 ? (
              <p className="py-10 text-center text-[13px] text-muted-foreground">
                No attendance records match the selected filters yet.
              </p>
            ) : (
              <Table>
                <TableHeader className="bg-background">
                  <TableRow className="border-border">
                    <TableHead className="px-4 py-3 text-[12px]">Student</TableHead>
                    <TableHead className="px-4 py-3 text-[12px]">Student ID</TableHead>
                    <TableHead className="px-4 py-3 text-[12px]">Present</TableHead>
                    <TableHead className="px-4 py-3 text-[12px]">Absent</TableHead>
                    <TableHead className="px-4 py-3 text-[12px]">Late</TableHead>
                    <TableHead className="px-4 py-3 text-[12px]">Leave</TableHead>
                    <TableHead className="px-4 py-3 text-right text-[12px]">Rate</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summaryData.students.map((row) => (
                    <TableRow key={row.student._id} className="border-border">
                      <TableCell className="px-4 py-3 text-[14px] font-medium">
                        {row.student.name}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-[13px] text-muted-foreground tabular-nums">
                        {row.student.studentId}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-[13px] tabular-nums">{row.present}</TableCell>
                      <TableCell className="px-4 py-3 text-[13px] tabular-nums">{row.absent}</TableCell>
                      <TableCell className="px-4 py-3 text-[13px] tabular-nums">{row.late}</TableCell>
                      <TableCell className="px-4 py-3 text-[13px] tabular-nums">{row.leave}</TableCell>
                      <TableCell className="px-4 py-3 text-right text-[13px] font-semibold text-foreground tabular-nums">
                        {row.rate}%
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
