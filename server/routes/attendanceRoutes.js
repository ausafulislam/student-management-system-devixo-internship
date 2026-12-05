import { Router } from 'express'
import {
  getAttendanceSummary,
  getClassAttendanceSheet,
  markClassAttendance,
} from '../controllers/attendanceController.js'
import auth from '../middleware/auth.js'
import requireRole from '../middleware/role.js'
import validate from '../middleware/validate.js'
import {
  markAttendanceSchema,
  sheetQuerySchema,
  summaryQuerySchema,
} from '../validators/attendance.js'

const router = Router()

router.use(auth, requireRole('admin'))

router.get('/sheet', validate({ query: sheetQuerySchema }), getClassAttendanceSheet)
router.put('/mark', validate({ body: markAttendanceSchema }), markClassAttendance)
router.get('/summary', validate({ query: summaryQuerySchema }), getAttendanceSummary)

export default router
