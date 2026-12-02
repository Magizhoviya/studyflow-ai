import express from 'express';
import {
  getSubjects,
  createSubject,
  updateSubject,
  toggleTopic,
  deleteSubject,
} from '../controllers/subjectController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getSubjects).post(createSubject);
router.route('/:id').put(updateSubject).delete(deleteSubject);
router.post('/:id/topics/:topicId/toggle', toggleTopic);

export default router;
