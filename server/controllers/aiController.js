import {
  generateStudyPlan,
  generateGoalBreakdown,
  generateAssistantResponse,
  generateDailyInsight,
} from '../services/aiService.js';
import { Task } from '../models/Task.js';
import { Subject } from '../models/Subject.js';

/**
 * @desc    Generate personalized AI study plan
 * @route   POST /api/ai/study-plan
 * @access  Private
 */
export const handleGenerateStudyPlan = async (req, res) => {
  const user = req.user;
  const { goal, availableHours, subjects, level, deadline, studyStyle, apiKey } = req.body;

  // Retrieve pending tasks for deeper contextual awareness
  const pendingTasks = await Task.find({ userId: user._id, completed: false }).limit(5);

  const planResult = await generateStudyPlan({
    goal: goal || user.goal || 'Placement preparation',
    availableHours: availableHours ? Number(availableHours) : user.dailyStudyHours || 3,
    subjects: subjects && Array.isArray(subjects) && subjects.length > 0 ? subjects : user.subjects || ['React', 'SQL'],
    level: level || user.level || 'Intermediate',
    deadline: deadline || '2 weeks',
    studyStyle: studyStyle || user.studyStyle || 'Mixed (Theory + Practice)',
    existingTasks: pendingTasks,
    apiKey: apiKey || user.geminiApiKey || null,
  });

  res.status(200).json({
    success: true,
    data: planResult,
  });
};

/**
 * @desc    Generate AI Goal Roadmap Breakdown
 * @route   POST /api/ai/goal-breakdown
 * @access  Private
 */
export const handleGenerateGoalBreakdown = async (req, res) => {
  const user = req.user;
  const { goal, level, apiKey } = req.body;

  if (!goal || goal.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Please provide a learning goal to break down.',
    });
  }

  const breakdownResult = await generateGoalBreakdown({
    goal: goal.trim(),
    level: level || user.level || 'Intermediate',
    apiKey: apiKey || user.geminiApiKey || null,
  });

  res.status(200).json({
    success: true,
    data: breakdownResult,
  });
};

/**
 * @desc    Chat with AI Study Assistant
 * @route   POST /api/ai/assistant
 * @access  Private
 */
export const handleAIAssistant = async (req, res) => {
  const user = req.user;
  const { question, history, apiKey } = req.body;

  if (!question || question.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Question prompt is required.',
    });
  }

  const response = await generateAssistantResponse({
    question: question.trim(),
    context: {
      goal: user.goal,
      subjects: user.subjects,
      level: user.level,
    },
    apiKey: apiKey || user.geminiApiKey || null,
  });

  res.status(200).json({
    success: true,
    data: response,
  });
};


/**
 * @desc    Get dynamic AI Daily Insight
 * @route   GET /api/ai/daily-insight
 * @access  Private
 */
export const handleGetDailyInsight = async (req, res) => {
  const user = req.user;

  const [pendingTasks, subjects] = await Promise.all([
    Task.find({ userId: user._id, completed: false }).sort({ priority: -1 }),
    Subject.find({ userId: user._id }),
  ]);

  const insight = await generateDailyInsight({
    user,
    pendingTasks,
    subjects,
  });

  res.status(200).json({
    success: true,
    data: insight,
  });
};
