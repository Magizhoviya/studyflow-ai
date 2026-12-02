import express from 'express';
import {
  register,
  login,
  getMe,
  updateProfile,
  completeOnboarding,
  regenerateCurriculum,
  getDashboardSummary,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/onboarding', protect, completeOnboarding);
router.post('/regenerate-curriculum', protect, regenerateCurriculum);
router.get('/dashboard', protect, getDashboardSummary);

export default router;

