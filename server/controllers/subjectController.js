import { Subject } from '../models/Subject.js';
import { Task } from '../models/Task.js';
import { seedStudentStarterData } from './authController.js';

/**
 * @desc    Get all subjects for current user
 * @route   GET /api/subjects
 * @access  Private
 */
export const getSubjects = async (req, res) => {
  let subjects = await Subject.find({ userId: req.user._id }).sort({ createdAt: 1 });

  // If user has 0 subjects (e.g. initial login before seeding or after reset), auto-seed dynamic starter subjects
  if (subjects.length === 0) {
    await seedStudentStarterData(req.user._id, req.user.goal, req.user.subjects, req.user.level);
    subjects = await Subject.find({ userId: req.user._id }).sort({ createdAt: 1 });
  }

  // Calculate dynamic stats for each subject
  const subjectsWithStats = await Promise.all(
    subjects.map(async (subj) => {
      const subjectObj = subj.toObject();
      const subjectTasks = await Task.find({ userId: req.user._id, subject: subj.name });
      const completedCount = subjectTasks.filter((t) => t.completed).length;
      const totalCount = subjectTasks.length;

      // If subject has topics, compute from topics, else compute from tasks
      const completedTopicsCount = (subj.topics || []).filter((t) => t.completed).length;
      const totalTopicsCount = (subj.topics || []).length;

      return {
        ...subjectObj,
        tasksCount: totalCount,
        completedTasksCount: completedCount,
        completedTopicsCount,
        totalTopicsCount,
      };
    })
  );

  res.status(200).json({
    success: true,
    count: subjectsWithStats.length,
    subjects: subjectsWithStats,
  });
};


/**
 * @desc    Create a new subject
 * @route   POST /api/subjects
 * @access  Private
 */
export const createSubject = async (req, res) => {
  const { name, color, icon, topics } = req.body;

  if (!name) {
    return res.status(400).json({
      success: false,
      message: 'Subject name is required',
    });
  }

  const existing = await Subject.findOne({ userId: req.user._id, name: name.trim() });
  if (existing) {
    return res.status(400).json({
      success: false,
      message: 'A subject with this name already exists.',
    });
  }

  const subject = await Subject.create({
    userId: req.user._id,
    name: name.trim(),
    color: color || '#6366f1',
    icon: icon || 'Code',
    progress: 0,
    studyHours: 0,
    topics: topics || [],
  });

  res.status(201).json({
    success: true,
    message: 'Subject created successfully',
    subject,
  });
};

/**
 * @desc    Update a subject or toggle topic completion
 * @route   PUT /api/subjects/:id
 * @access  Private
 */
export const updateSubject = async (req, res) => {
  const { id } = req.params;
  const { name, color, icon, studyHours, progress, topics } = req.body;

  const subject = await Subject.findOne({ _id: id, userId: req.user._id });
  if (!subject) {
    return res.status(404).json({
      success: false,
      message: 'Subject not found.',
    });
  }

  if (name !== undefined) subject.name = name.trim();
  if (color !== undefined) subject.color = color;
  if (icon !== undefined) subject.icon = icon;
  if (studyHours !== undefined) subject.studyHours = Number(studyHours);
  if (topics !== undefined && Array.isArray(topics)) {
    subject.topics = topics;
    subject.recalculateProgress();
  } else if (progress !== undefined) {
    subject.progress = Number(progress);
  }

  subject.lastStudied = new Date();
  await subject.save();

  res.status(200).json({
    success: true,
    message: 'Subject updated successfully',
    subject,
  });
};

/**
 * @desc    Toggle a specific topic inside a subject
 * @route   POST /api/subjects/:id/topics/:topicId/toggle
 * @access  Private
 */
export const toggleTopic = async (req, res) => {
  const { id, topicId } = req.params;

  const subject = await Subject.findOne({ _id: id, userId: req.user._id });
  if (!subject) {
    return res.status(404).json({ success: false, message: 'Subject not found.' });
  }

  const topic = subject.topics.id(topicId);
  if (!topic) {
    return res.status(404).json({ success: false, message: 'Topic not found.' });
  }

  topic.completed = !topic.completed;
  subject.recalculateProgress();
  subject.lastStudied = new Date();
  await subject.save();

  res.status(200).json({
    success: true,
    message: `Topic marked as ${topic.completed ? 'completed' : 'pending'}`,
    subject,
  });
};

/**
 * @desc    Delete a subject
 * @route   DELETE /api/subjects/:id
 * @access  Private
 */
export const deleteSubject = async (req, res) => {
  const { id } = req.params;

  const subject = await Subject.findOneAndDelete({ _id: id, userId: req.user._id });
  if (!subject) {
    return res.status(404).json({
      success: false,
      message: 'Subject not found.',
    });
  }

  res.status(200).json({
    success: true,
    message: 'Subject deleted successfully',
  });
};
