import { Router } from 'express'
import {
  listStudents,
  getStudentStats,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
} from '../controllers/studentController.js'
import auth from '../middleware/auth.js'
import requireRole from '../middleware/role.js'
import validate from '../middleware/validate.js'
import {
  createStudentSchema,
  updateStudentSchema,
  studentIdParamSchema,
  listStudentsQuerySchema,
} from '../validators/student.js'

const router = Router()

router.use(auth)

router.get('/stats', getStudentStats)
router.get('/', validate({ query: listStudentsQuerySchema }), listStudents)
router.post('/', validate({ body: createStudentSchema }), createStudent)
router.get('/:id', validate({ params: studentIdParamSchema }), getStudent)
router.put(
  '/:id',
  validate({ params: studentIdParamSchema, body: updateStudentSchema }),
  updateStudent
)
router.delete(
  '/:id',
  requireRole('admin'),
  validate({ params: studentIdParamSchema }),
  deleteStudent
)

export default router
