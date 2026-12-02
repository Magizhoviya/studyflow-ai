import express from 'express';
import {
  getTasks,
  createTask,
  createBulkTasks,
  updateTask,
  deleteTask,
  getTaskStats,
} from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All task routes require authentication
router.use(protect);

router.route('/').get(getTasks).post(createTask);
router.post('/bulk', createBulkTasks);
router.get('/stats', getTaskStats);
router.route('/:id').put(updateTask).delete(deleteTask);

export default router;
