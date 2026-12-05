import { Router } from 'express'
import {
  createTimetableEntry,
  deleteTimetableEntry,
  listTimetable,
  updateTimetableEntry,
} from '../controllers/timetableController.js'
import auth from '../middleware/auth.js'
import requireRole from '../middleware/role.js'
import validate from '../middleware/validate.js'
import {
  createTimetableSchema,
  listTimetableQuerySchema,
  timetableIdParamSchema,
  updateTimetableSchema,
} from '../validators/timetable.js'

const router = Router()

router.use(auth, requireRole('admin'))

router.get('/', validate({ query: listTimetableQuerySchema }), listTimetable)
router.post('/', validate({ body: createTimetableSchema }), createTimetableEntry)
router.put(
  '/:id',
  validate({ params: timetableIdParamSchema, body: updateTimetableSchema }),
  updateTimetableEntry
)
router.delete(
  '/:id',
  validate({ params: timetableIdParamSchema }),
  deleteTimetableEntry
)

export default router
