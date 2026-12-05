import { Router } from 'express'
import {
  getMyAttendance,
  getMyClass,
  getMyProfile,
  getMyTimetable,
} from '../controllers/studentPortalController.js'
import auth from '../middleware/auth.js'
import requireRole from '../middleware/role.js'

const router = Router()

router.use(auth, requireRole('student'))

router.get('/me', getMyProfile)
router.get('/class', getMyClass)
router.get('/timetable', getMyTimetable)
router.get('/attendance', getMyAttendance)

export default router
