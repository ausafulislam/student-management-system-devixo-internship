import { Router } from 'express'
import authRoutes from './authRoutes.js'
import studentRoutes from './studentRoutes.js'
import studentPortalRoutes from './studentPortalRoutes.js'
import classRoutes from './classRoutes.js'
import timetableRoutes from './timetableRoutes.js'
import attendanceRoutes from './attendanceRoutes.js'

const router = Router()

router.use('/auth', authRoutes)
router.use('/students', studentRoutes)
router.use('/student', studentPortalRoutes)
router.use('/classes', classRoutes)
router.use('/timetable', timetableRoutes)
router.use('/attendance', attendanceRoutes)

export default router
