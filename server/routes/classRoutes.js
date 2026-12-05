import { Router } from 'express'
import {
  assignStudent,
  createClass,
  deleteClass,
  getClass,
  listClasses,
  unassignStudent,
  updateClass,
} from '../controllers/classController.js'
import auth from '../middleware/auth.js'
import requireRole from '../middleware/role.js'
import validate from '../middleware/validate.js'
import {
  assignStudentSchema,
  classIdParamSchema,
  classStudentParamSchema,
  createClassSchema,
  listClassesQuerySchema,
  updateClassSchema,
} from '../validators/class.js'

const router = Router()

router.use(auth, requireRole('admin'))

router.get('/', validate({ query: listClassesQuerySchema }), listClasses)
router.get('/:id', validate({ params: classIdParamSchema }), getClass)
router.post('/', validate({ body: createClassSchema }), createClass)
router.put(
  '/:id',
  validate({ params: classIdParamSchema, body: updateClassSchema }),
  updateClass
)
router.put(
  '/:id/assign',
  validate({ params: classIdParamSchema, body: assignStudentSchema }),
  assignStudent
)
router.delete(
  '/:id/assign/:studentId',
  validate({ params: classStudentParamSchema }),
  unassignStudent
)
router.delete('/:id', validate({ params: classIdParamSchema }), deleteClass)

export default router
