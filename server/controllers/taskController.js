import { Task } from '../models/Task.js';
import { Subject } from '../models/Subject.js';

/**
 * @desc    Get all tasks for logged in user with filters, search, and sorting
 * @route   GET /api/tasks
 * @access  Private
 */
export const getTasks = async (req, res) => {
  const userId = req.user._id;
  const { search, status, subject, priority, sort = 'dueDate', order = 'asc' } = req.query;

  const query = { userId };

  // Search filter (title or description)
  if (search && search.trim() !== '') {
    query.$or = [
      { title: { $regex: search.trim(), $options: 'i' } },
      { description: { $regex: search.trim(), $options: 'i' } },
    ];
  }

  // Status filter
  const now = new Date();
  if (status === 'completed') {
    query.completed = true;
  } else if (status === 'pending') {
    query.completed = false;
    query.dueDate = { $gte: new Date(now.setHours(0, 0, 0, 0)) };
  } else if (status === 'overdue') {
    query.completed = false;
    query.dueDate = { $lt: new Date() };
  }

  // Subject filter
  if (subject && subject !== 'All') {
    query.subject = subject;
  }

  // Priority filter
  if (priority && priority !== 'All') {
    query.priority = priority;
  }

  // Sort criteria
  let sortCriteria = {};
  if (sort === 'priority') {
    // Custom sort order for priority
    sortCriteria = { priority: order === 'desc' ? -1 : 1, dueDate: 1 };
  } else {
    sortCriteria[sort] = order === 'desc' ? -1 : 1;
  }

  const tasks = await Task.find(query).sort(sortCriteria);

  res.status(200).json({
    success: true,
    count: tasks.length,
    tasks,
  });
};

/**
 * @desc    Create a new task
 * @route   POST /api/tasks
 * @access  Private
 */
export const createTask = async (req, res) => {
  const { title, description, subject, priority, dueDate, estimatedTime, source } = req.body;

  if (!title || !subject) {
    return res.status(400).json({
      success: false,
      message: 'Task title and subject are required.',
    });
  }

  const task = await Task.create({
    userId: req.user._id,
    title: title.trim(),
    description: description ? description.trim() : '',
    subject: subject.trim(),
    priority: priority || 'Medium',
    dueDate: dueDate ? new Date(dueDate) : new Date(Date.now() + 24 * 60 * 60 * 1000),
    estimatedTime: estimatedTime ? Number(estimatedTime) : 45,
    completed: false,
    source: source || 'Manual',
  });

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    task,
  });
};

/**
 * @desc    Create multiple tasks in bulk (from AI plan or goal breakdown)
 * @route   POST /api/tasks/bulk
 * @access  Private
 */
export const createBulkTasks = async (req, res) => {
  const { tasks } = req.body;

  if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'A list of tasks is required for bulk creation.',
    });
  }

  const formattedTasks = tasks.map((t) => ({
    userId: req.user._id,
    title: t.title || t.topic,
    description: t.description || t.activity || '',
    subject: t.subject || 'General',
    priority: t.priority || 'Medium',
    dueDate: t.dueDate ? new Date(t.dueDate) : new Date(Date.now() + 24 * 60 * 60 * 1000),
    estimatedTime: t.estimatedTime || t.duration || 45,
    completed: false,
    source: t.source || 'AI Study Plan',
  }));

  const inserted = await Task.insertMany(formattedTasks);

  res.status(201).json({
    success: true,
    message: `Successfully added ${inserted.length} tasks to your list!`,
    tasks: inserted,
  });
};

/**
 * @desc    Update a task (or toggle completed status)
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
export const updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, description, subject, priority, dueDate, estimatedTime, completed } = req.body;

  let task = await Task.findOne({ _id: id, userId: req.user._id });
  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found or access unauthorized.',
    });
  }

  if (title !== undefined) task.title = title.trim();
  if (description !== undefined) task.description = description.trim();
  if (subject !== undefined) task.subject = subject.trim();
  if (priority !== undefined) task.priority = priority;
  if (dueDate !== undefined) task.dueDate = new Date(dueDate);
  if (estimatedTime !== undefined) task.estimatedTime = Number(estimatedTime);

  if (completed !== undefined) {
    task.completed = Boolean(completed);
    task.completedAt = task.completed ? new Date() : null;

    // If task completed, update subject study hours increment
    if (task.completed && task.subject) {
      const subjectDoc = await Subject.findOne({ userId: req.user._id, name: task.subject });
      if (subjectDoc) {
        const addedHours = Number((task.estimatedTime / 60).toFixed(2));
        subjectDoc.studyHours = (subjectDoc.studyHours || 0) + addedHours;
        await subjectDoc.save();
      }
    }
  }

  await task.save();

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    task,
  });
};

/**
 * @desc    Delete a task
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
export const deleteTask = async (req, res) => {
  const { id } = req.params;

  const task = await Task.findOneAndDelete({ _id: id, userId: req.user._id });
  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found or access unauthorized.',
    });
  }

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
  });
};

/**
 * @desc    Get detailed task statistics for analytics
 * @route   GET /api/tasks/stats
 * @access  Private
 */
export const getTaskStats = async (req, res) => {
  const userId = req.user._id;
  const tasks = await Task.find({ userId });

  const now = new Date();
  const completed = tasks.filter((t) => t.completed);
  const pending = tasks.filter((t) => !t.completed && new Date(t.dueDate) >= now);
  const overdue = tasks.filter((t) => !t.completed && new Date(t.dueDate) < now);

  const priorityCounts = {
    Urgent: tasks.filter((t) => t.priority === 'Urgent').length,
    High: tasks.filter((t) => t.priority === 'High').length,
    Medium: tasks.filter((t) => t.priority === 'Medium').length,
    Low: tasks.filter((t) => t.priority === 'Low').length,
  };

  res.status(200).json({
    success: true,
    stats: {
      total: tasks.length,
      completed: completed.length,
      pending: pending.length,
      overdue: overdue.length,
      completionRate: tasks.length > 0 ? Math.round((completed.length / tasks.length) * 100) : 0,
      priorityCounts,
    },
  });
};
