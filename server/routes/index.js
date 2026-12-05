import { Router } from 'express'
import authRoutes from './authRoutes.js'
import studentRoutes from './studentRoutes.js'

const router = Router()

router.use('/auth', authRoutes)
router.use('/students', studentRoutes)

export default router
