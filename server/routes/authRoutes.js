import { Router } from 'express'
import { login, me } from '../controllers/authController.js'
import auth from '../middleware/auth.js'
import authRateLimiter from '../middleware/authRateLimiter.js'
import validate from '../middleware/validate.js'
import { loginSchema } from '../validators/auth.js'

const router = Router()

router.post('/login', authRateLimiter, validate({ body: loginSchema }), login)
router.get('/me', auth, me)

export default router
