import { Router } from 'express'
import { register, login, me } from '../controllers/authController.js'
import auth from '../middleware/auth.js'
import authRateLimiter from '../middleware/authRateLimiter.js'
import validate from '../middleware/validate.js'
import { registerSchema, loginSchema } from '../validators/auth.js'

const router = Router()

router.post('/register', authRateLimiter, validate({ body: registerSchema }), register)
router.post('/login', authRateLimiter, validate({ body: loginSchema }), login)
router.get('/me', auth, me)

export default router
