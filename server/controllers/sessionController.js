import { StudySession } from '../models/StudySession.js';
import { Subject } from '../models/Subject.js';

/**
 * @desc    Get all study sessions for current user (optionally filtered by day or date)
 * @route   GET /api/sessions
 * @access  Private
 */
export const getSessions = async (req, res) => {
  const { dayOfWeek } = req.query;
  const query = { userId: req.user._id };

  if (dayOfWeek && dayOfWeek !== 'All') {
    query.dayOfWeek = dayOfWeek;
  }

  const sessions = await StudySession.find(query).sort({ startTime: 1 });

  res.status(200).json({
    success: true,
    count: sessions.length,
    sessions,
  });
};

/**
 * @desc    Create a new study session
 * @route   POST /api/sessions
 * @access  Private
 */
export const createSession = async (req, res) => {
  const { subject, topic, dayOfWeek, startTime, endTime, duration, activity, priority } = req.body;

  if (!subject || !topic || !startTime || !endTime) {
    return res.status(400).json({
      success: false,
      message: 'Subject, topic, start time, and end time are required.',
    });
  }

  const session = await StudySession.create({
    userId: req.user._id,
    subject: subject.trim(),
    topic: topic.trim(),
    dayOfWeek: dayOfWeek || 'Monday',
    startTime,
    endTime,
    duration: duration ? Number(duration) : 45,
    activity: activity || 'Concept revision',
    priority: priority || 'Medium',
    completed: false,
    date: new Date(),
  });

  res.status(201).json({
    success: true,
    message: 'Study session scheduled successfully',
    session,
  });
};

/**
 * @desc    Bulk create study sessions (from AI Study Plan)
 * @route   POST /api/sessions/bulk
 * @access  Private
 */
export const createBulkSessions = async (req, res) => {
  const { sessions, dayOfWeek } = req.body;

  if (!sessions || !Array.isArray(sessions) || sessions.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'A list of sessions is required for bulk creation.',
    });
  }

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const todayName = days[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
  const targetDay = dayOfWeek || todayName;

  const formatted = sessions.map((s) => {
    // Calculate end time if not given
    let start = s.startTime || '09:00';
    let duration = Number(s.duration || 45);
    let [h, m] = start.split(':').map(Number);
    let endMinutes = h * 60 + m + duration;
    let endH = String(Math.floor(endMinutes / 60) % 24).padStart(2, '0');
    let endM = String(endMinutes % 60).padStart(2, '0');

    return {
      userId: req.user._id,
      subject: s.subject || 'General',
      topic: s.topic || s.title || 'Study Session',
      dayOfWeek: targetDay,
      startTime: start,
      endTime: s.endTime || `${endH}:${endM}`,
      duration,
      activity: s.activity || 'AI Structured Study Session',
      priority: s.priority || 'Medium',
      completed: false,
      date: new Date(),
    };
  });

  const inserted = await StudySession.insertMany(formatted);

  res.status(201).json({
    success: true,
    message: `Successfully added ${inserted.length} sessions to your schedule!`,
    sessions: inserted,
  });
};

/**
 * @desc    Update study session (or toggle completed)
 * @route   PUT /api/sessions/:id
 * @access  Private
 */
export const updateSession = async (req, res) => {
  const { id } = req.params;
  const { subject, topic, dayOfWeek, startTime, endTime, duration, activity, priority, completed } = req.body;

  const session = await StudySession.findOne({ _id: id, userId: req.user._id });
  if (!session) {
    return res.status(404).json({
      success: false,
      message: 'Study session not found.',
    });
  }

  if (subject !== undefined) session.subject = subject.trim();
  if (topic !== undefined) session.topic = topic.trim();
  if (dayOfWeek !== undefined) session.dayOfWeek = dayOfWeek;
  if (startTime !== undefined) session.startTime = startTime;
  if (endTime !== undefined) session.endTime = endTime;
  if (duration !== undefined) session.duration = Number(duration);
  if (activity !== undefined) session.activity = activity;
  if (priority !== undefined) session.priority = priority;

  if (completed !== undefined) {
    session.completed = Boolean(completed);

    // If marked completed, credit study hours to subject
    if (session.completed && session.subject) {
      const subjectDoc = await Subject.findOne({ userId: req.user._id, name: session.subject });
      if (subjectDoc) {
        const addedHours = Number((session.duration / 60).toFixed(2));
        subjectDoc.studyHours = (subjectDoc.studyHours || 0) + addedHours;
        await subjectDoc.save();
      }
    }
  }

  await session.save();

  res.status(200).json({
    success: true,
    message: 'Study session updated successfully',
    session,
  });
};

/**
 * @desc    Delete a study session
 * @route   DELETE /api/sessions/:id
 * @access  Private
 */
export const deleteSession = async (req, res) => {
  const { id } = req.params;

  const session = await StudySession.findOneAndDelete({ _id: id, userId: req.user._id });
  if (!session) {
    return res.status(404).json({
      success: false,
      message: 'Study session not found.',
    });
  }

  res.status(200).json({
    success: true,
    message: 'Study session deleted successfully',
  });
};
