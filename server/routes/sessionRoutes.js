import express from 'express';
import {
  getSessions,
  createSession,
  createBulkSessions,
  updateSession,
  deleteSession,
} from '../controllers/sessionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getSessions).post(createSession);
router.post('/bulk', createBulkSessions);
router.route('/:id').put(updateSession).delete(deleteSession);

export default router;
