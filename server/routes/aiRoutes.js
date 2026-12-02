import express from 'express';
import {
  handleGenerateStudyPlan,
  handleGenerateGoalBreakdown,
  handleAIAssistant,
  handleGetDailyInsight,
} from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/study-plan', handleGenerateStudyPlan);
router.post('/goal-breakdown', handleGenerateGoalBreakdown);
router.post('/assistant', handleAIAssistant);
router.get('/daily-insight', handleGetDailyInsight);

export default router;
