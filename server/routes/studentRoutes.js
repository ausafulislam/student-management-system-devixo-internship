import { Router } from 'express'
import {
  listStudents,
  getStudentStats,
  getStudent,
  createStudent,
  updateStudent,
  resetStudentCredentials,
  deleteStudent,
} from '../controllers/studentController.js'
import auth from '../middleware/auth.js'
import requireRole from '../middleware/role.js'
import validate from '../middleware/validate.js'
import {
  createStudentSchema,
  updateStudentSchema,
  resetCredentialsSchema,
  studentIdParamSchema,
  listStudentsQuerySchema,
} from '../validators/student.js'

const router = Router()

router.use(auth, requireRole('admin'))

router.get('/stats', getStudentStats)
router.get('/', validate({ query: listStudentsQuerySchema }), listStudents)
router.post('/', validate({ body: createStudentSchema }), createStudent)
router.get('/:id', validate({ params: studentIdParamSchema }), getStudent)
router.put(
  '/:id',
  validate({ params: studentIdParamSchema, body: updateStudentSchema }),
  updateStudent
)
router.put(
  '/:id/credentials',
  validate({ params: studentIdParamSchema, body: resetCredentialsSchema }),
  resetStudentCredentials
)
router.delete(
  '/:id',
  validate({ params: studentIdParamSchema }),
  deleteStudent
)

export default router
