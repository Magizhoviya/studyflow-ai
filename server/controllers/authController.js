import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Task } from '../models/Task.js';
import { Subject } from '../models/Subject.js';
import { StudySession } from '../models/StudySession.js';
import { generateDailyInsight, matchDomain } from '../services/aiService.js';

// Helper to sign JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'studyflow_ai_jwt_super_secret_key_2026_dev', {
    expiresIn: '30d',
  });
};

/**
 * Seed initial subjects & starter tasks dynamically tailored for any student's goal & subjects
 */
export const seedStudentStarterData = async (
  userId,
  goal = 'Learn programming',
  selectedSubjects = ['JavaScript', 'React', 'SQL', 'DSA'],
  level = 'Intermediate'
) => {
  try {
    const rawSubjects = Array.isArray(selectedSubjects) && selectedSubjects.length > 0
      ? selectedSubjects
      : ['Python', 'DSA', 'SQL', 'Web Development'];

    // 1. Generate and seed dynamic Subjects tailored to user's subjects
    await Subject.deleteMany({ userId });
    const createdSubjectDocs = [];

    for (let i = 0; i < rawSubjects.length; i++) {
      const subjName = rawSubjects[i].trim();
      if (!subjName) continue;

      const domain = matchDomain(subjName);
      const isFirst = i === 0;
      const isSecond = i === 1;

      // Mark some initial topics as completed to give starting momentum
      const topics = domain.topics.map((t, idx) => ({
        name: t.name,
        completed: idx === 0, // 1st topic completed as starting milestone
        estimatedMinutes: t.estimatedMinutes || 45,
      }));

      const progress = Math.round(((topics.filter((t) => t.completed).length) / topics.length) * 100);
      const studyHours = isFirst ? 4.5 : isSecond ? 2.5 : 1.0;

      const created = await Subject.create({
        userId,
        name: subjName,
        color: domain.color,
        icon: domain.icon,
        progress,
        studyHours,
        topics,
      });
      createdSubjectDocs.push(created);
    }

    // 2. Generate dynamic starter tasks matching the user's specific goal and subjects
    await Task.deleteMany({ userId });
    const today = new Date();
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const inTwoDays = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);

    const generatedTasks = [];
    const activeSubjs = createdSubjectDocs.length > 0 ? createdSubjectDocs : [{ name: 'General', color: '#6366f1' }];

    // Task 1 (Completed momentum task)
    const primarySubj = activeSubjs[0].name;
    const primaryDomain = matchDomain(primarySubj);
    generatedTasks.push({
      userId,
      title: `Set up local development sandbox & environment for ${primarySubj}`,
      description: `Installed runtime, configured editor tooling, and validated starter hello-world execution for ${goal}.`,
      subject: primarySubj,
      priority: 'Medium',
      dueDate: today,
      estimatedTime: 30,
      completed: true,
      completedAt: new Date(),
      source: 'Goal Calibration',
    });

    // Tasks 2, 3, 4 (Pending tasks tailored to user subjects)
    for (let i = 0; i < Math.min(activeSubjs.length, 3); i++) {
      const sName = activeSubjs[i].name;
      const sDomain = matchDomain(sName);
      const template = sDomain.taskTemplates[i % sDomain.taskTemplates.length] || {
        title: `Master ${sName} core architecture and practice key problem patterns`,
        activity: 'Conceptual study and hands-on coding drill',
        time: 45,
        priority: 'High',
      };

      generatedTasks.push({
        userId,
        title: template.title,
        description: `${template.activity} aligned with "${goal}" at ${level} level.`,
        subject: sName,
        priority: i === 0 ? 'High' : i === 1 ? 'High' : 'Medium',
        dueDate: i === 0 ? today : i === 1 ? tomorrow : inTwoDays,
        estimatedTime: template.time || 45,
        completed: false,
        source: 'AI Goal Calibration',
      });
    }

    // If only 1 or 2 subjects, add additional focused drills
    if (generatedTasks.length < 4 && activeSubjs[0]) {
      const fallbackDomain = matchDomain(activeSubjs[0].name);
      if (fallbackDomain.taskTemplates[1]) {
        generatedTasks.push({
          userId,
          title: fallbackDomain.taskTemplates[1].title,
          description: `Practical implementation drill for ${goal}.`,
          subject: activeSubjs[0].name,
          priority: 'Medium',
          dueDate: tomorrow,
          estimatedTime: 45,
          completed: false,
          source: 'AI Goal Calibration',
        });
      }
    }

    await Task.create(generatedTasks);

    // 3. Generate dynamic study sessions for the calendar
    await StudySession.deleteMany({ userId });
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const currentDayName = days[today.getDay() === 0 ? 6 : today.getDay() - 1];

    const sessionList = [];
    const sessionTimes = [
      { start: '09:00', end: '09:45', dur: 45 },
      { start: '11:00', end: '12:00', dur: 60 },
      { start: '16:00', end: '16:45', dur: 45 },
    ];

    for (let i = 0; i < Math.min(activeSubjs.length, 3); i++) {
      const sName = activeSubjs[i].name;
      const sDomain = matchDomain(sName);
      const topicObj = sDomain.topics[i % sDomain.topics.length] || { name: `${sName} Focused Session` };
      const timing = sessionTimes[i] || { start: '14:00', end: '14:45', dur: 45 };

      sessionList.push({
        userId,
        subject: sName,
        topic: topicObj.name,
        dayOfWeek: currentDayName,
        startTime: timing.start,
        endTime: timing.end,
        duration: timing.dur,
        activity: `Focused ${level} drill: concept review + active coding`,
        priority: i === 0 ? 'High' : 'Medium',
        completed: false,
        date: today,
      });
    }

    if (sessionList.length > 0) {
      await StudySession.create(sessionList);
    }
  } catch (err) {
    console.error('[Seed Starter Data Error]:', err.message);
  }
};


/**
 * @desc    Register a new student
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide full name, email, and password.',
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters in length.',
    });
  }

  if (confirmPassword && password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: 'Passwords do not match. Please verify your entries.',
    });
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: 'An account with this email address already exists. Please log in.',
    });
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    goal: 'Learn programming',
    dailyStudyHours: 3,
    subjects: ['Python', 'DSA', 'SQL'],
    level: 'Beginner',
    onboardingCompleted: false,
    streak: 1,
    productivityScore: 0,
  });

  // Seed default starter data tailored to user
  await seedStudentStarterData(user._id, user.goal, user.subjects, user.level);


  const token = generateToken(user._id);

  res.status(201).json({
    success: true,
    message: 'Account created successfully!',
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      goal: user.goal,
      dailyStudyHours: user.dailyStudyHours,
      subjects: user.subjects,
      level: user.level,
      onboardingCompleted: user.onboardingCompleted,
      streak: user.streak,
      productivityScore: user.productivityScore,
      createdAt: user.createdAt,
    },
  });
};

/**
 * @desc    Login student
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide both email and password.',
    });
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password credentials.',
    });
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password credentials.',
    });
  }

  // Update streak if needed
  const token = generateToken(user._id);

  res.status(200).json({
    success: true,
    message: 'Welcome back!',
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      goal: user.goal,
      dailyStudyHours: user.dailyStudyHours,
      subjects: user.subjects,
      level: user.level,
      onboardingCompleted: user.onboardingCompleted,
      streak: user.streak,
      productivityScore: user.productivityScore,
      createdAt: user.createdAt,
    },
  });
};

/**
 * @desc    Get current authenticated user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req, res) => {
  const user = await User.findById(req.user._id);
  res.status(200).json({
    success: true,
    user,
  });
};

/**
 * @desc    Complete Onboarding wizard
 * @route   POST /api/auth/onboarding
 * @access  Private
 */
export const completeOnboarding = async (req, res) => {
  const { goal, dailyStudyHours, subjects, level, studyStyle } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  if (goal) user.goal = goal;
  if (dailyStudyHours) user.dailyStudyHours = Number(dailyStudyHours);
  if (subjects && Array.isArray(subjects) && subjects.length > 0) user.subjects = subjects;
  if (level) user.level = level;
  if (studyStyle) user.studyStyle = studyStyle;
  user.onboardingCompleted = true;

  await user.save();

  // Refresh initial starter data tailored to selected preferences
  await seedStudentStarterData(user._id, user.goal, user.subjects, user.level);

  res.status(200).json({
    success: true,
    message: 'Onboarding preferences saved successfully!',
    user,
  });
};

/**
 * @desc    Regenerate curriculum & starter tasks aligned to student's current goal & subjects
 * @route   POST /api/auth/regenerate-curriculum
 * @access  Private
 */
export const regenerateCurriculum = async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  await seedStudentStarterData(user._id, user.goal, user.subjects, user.level);

  res.status(200).json({
    success: true,
    message: `Curriculum and starter tasks dynamically synchronized for "${user.goal}"!`,
  });
};

/**
 * @desc    Update user profile & settings
 * @route   PUT /api/auth/profile
 * @access  Private
 */
export const updateProfile = async (req, res) => {
  const { name, goal, dailyStudyHours, subjects, level, studyStyle } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  const goalChanged = goal && goal.trim() !== '' && goal.trim() !== user.goal;
  const subjectsChanged = subjects && Array.isArray(subjects) && JSON.stringify(subjects) !== JSON.stringify(user.subjects);

  if (name) user.name = name;
  if (goal) user.goal = goal.trim();
  if (dailyStudyHours) user.dailyStudyHours = Number(dailyStudyHours);
  if (subjects && Array.isArray(subjects)) user.subjects = subjects;
  if (level) user.level = level;
  if (studyStyle) user.studyStyle = studyStyle;

  await user.save();

  if (goalChanged || subjectsChanged) {
    await seedStudentStarterData(user._id, user.goal, user.subjects, user.level);
  }

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    user,
  });
};


/**
 * @desc    Get high-level dashboard metrics, today focus, sessions, and AI insight
 * @route   GET /api/auth/dashboard
 * @access  Private
 */
export const getDashboardSummary = async (req, res) => {
  const userId = req.user._id;

  // 1. Fetch Subjects (if 0 exist, auto-seed starter subjects for user goal)
  let subjects = await Subject.find({ userId });
  if (subjects.length === 0) {
    await seedStudentStarterData(userId, req.user.goal, req.user.subjects, req.user.level);
    subjects = await Subject.find({ userId });
  }

  // 2. Fetch Tasks
  const tasks = await Task.find({ userId }).sort({ dueDate: 1, priority: -1 });
  const completedTasks = tasks.filter((t) => t.completed);
  const pendingTasks = tasks.filter((t) => !t.completed);
  const totalStudyHours = subjects.reduce((sum, s) => sum + (s.studyHours || 0), 0);


  // 3. Compute dynamic productivity score
  const completionRate = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;
  const productivityScore = completionRate;
  const productivityTrend = tasks.length > 0
    ? `${completedTasks.length} of ${tasks.length} tasks completed`
    : 'No active tasks yet';

  // 4. Fetch today's upcoming study sessions
  const sessions = await StudySession.find({ userId }).sort({ startTime: 1 });

  // 5. Generate AI Daily Insight
  const aiInsight = await generateDailyInsight({
    user: req.user,
    pendingTasks,
    subjects,
  });

  res.status(200).json({
    success: true,
    dashboard: {
      user: req.user,
      productivityScore,
      productivityTrend,
      stats: {
        completedTasksCount: completedTasks.length,
        pendingTasksCount: pendingTasks.length,
        totalTasksCount: tasks.length,
        studyHours: Number(totalStudyHours.toFixed(1)),
        streak: req.user.streak || 1,
        longestStreak: req.user.longestStreak || 1,
      },
      todaysFocus: tasks.slice(0, 5),
      upcomingSessions: sessions.slice(0, 3),
      aiInsight,
    },

  });
};
