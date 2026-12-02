import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  CheckCircle2,
  Circle,
  Clock,
  Calendar,
  Trash2,
  Edit2,
  Sparkles,
  Layers,
  ArrowUpDown,
  Filter,
} from 'lucide-react';
import { taskService } from '../services/taskService.js';
import { subjectService } from '../services/subjectService.js';
import { useToast } from '../context/ToastContext.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import TaskModal from '../components/tasks/TaskModal.jsx';
import GoalBreakdownModal from '../components/ai/GoalBreakdownModal.jsx';
import confetti from 'canvas-confetti';

export const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search State
  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState('all'); // 'all' | 'pending' | 'completed' | 'overdue'
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [selectedPriority, setSelectedPriority] = useState('All');
  const [sortBy, setSortBy] = useState('dueDate');
  const [sortOrder, setSortOrder] = useState('asc');

  // Modals
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isRoadmapModalOpen, setIsRoadmapModalOpen] = useState(false);

  const { success, error } = useToast();

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await taskService.getTasks({
        search,
        status: statusTab,
        subject: selectedSubject,
        priority: selectedPriority,
        sort: sortBy,
        order: sortOrder,
      });
      if (res && res.tasks) {
        setTasks(res.tasks);
      }
    } catch (err) {
      error(err.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubjects = async () => {
    try {
      const res = await subjectService.getSubjects();
      if (res && res.subjects) {
        setSubjects(res.subjects);
      }
    } catch (err) {
      console.warn('Failed to load subjects:', err.message);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [search, statusTab, selectedSubject, selectedPriority, sortBy, sortOrder]);

  const handleToggleTask = async (task) => {
    try {
      const newStatus = !task.completed;
      await taskService.updateTask(task._id, { completed: newStatus });

      if (newStatus) {
        confetti({ particleCount: 35, spread: 50, origin: { y: 0.8 } });
        success('Task completed! Keep up the momentum.');
      }
      fetchTasks();
    } catch (err) {
      error(err.message || 'Failed to update task status');
    }
  };

  const handleSaveTask = async (taskData) => {
    try {
      if (editingTask) {
        await taskService.updateTask(editingTask._id, taskData);
        success('Task updated successfully');
      } else {
        await taskService.createTask(taskData);
        success('New task created!');
      }
      setEditingTask(null);
      fetchTasks();
    } catch (err) {
      error(err.message || 'Failed to save task');
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await taskService.deleteTask(id);
      success('Task removed');
      fetchTasks();
    } catch (err) {
      error(err.message || 'Failed to delete task');
    }
  };

  const formatDueDate = (dateStr) => {
    if (!dateStr) return 'No due date';
    const date = new Date(dateStr);
    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();
    if (isToday) return 'Today';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-header-title">Task Management</h2>
          <p className="page-header-subtitle">
            Create, prioritize, and conquer your technical study goals.
          </p>
        </div>

        <div className="page-header-actions">
          <Button
            variant="secondary"
            icon={Sparkles}
            onClick={() => setIsRoadmapModalOpen(true)}
            style={{ borderColor: 'rgba(99, 102, 241, 0.4)', color: 'var(--primary)' }}
          >
            AI Goal Breakdown
          </Button>

          <Button
            variant="primary"
            icon={Plus}
            onClick={() => {
              setEditingTask(null);
              setIsTaskModalOpen(true);
            }}
          >
            New Task
          </Button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Status Tabs */}
          <div style={{ display: 'flex', gap: '0.35rem', backgroundColor: 'var(--bg-muted)', padding: '4px', borderRadius: 'var(--radius-md)' }}>
            {[
              { id: 'all', label: 'All Tasks' },
              { id: 'pending', label: 'Pending' },
              { id: 'completed', label: 'Completed' },
              { id: 'overdue', label: 'Overdue' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusTab(tab.id)}
                style={{
                  padding: '0.4rem 0.875rem',
                  fontSize: '0.825rem',
                  fontWeight: statusTab === tab.id ? 600 : 500,
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: statusTab === tab.id ? 'var(--bg-surface-elevated)' : 'transparent',
                  color: statusTab === tab.id ? 'var(--primary)' : 'var(--text-secondary)',
                  boxShadow: statusTab === tab.id ? 'var(--shadow-sm)' : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minWidth: '220px', maxWidth: '380px' }}>
            <div style={{ position: 'relative', width: '100%' }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
              <input
                type="text"
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-input"
                style={{ paddingLeft: '34px', fontSize: '0.85rem' }}
              />
            </div>
          </div>
        </div>

        {/* Secondary Filters (Subject, Priority, Sort) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            marginTop: '1rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--border-subtle)',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Subject:</span>
            <select
              className="form-select"
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.825rem', width: 'auto' }}
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
            >
              <option value="All">All Subjects</option>
              {subjects.map((s) => (
                <option key={s._id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Priority:</span>
            <select
              className="form-select"
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.825rem', width: 'auto' }}
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
            >
              <option value="All">All Priorities</option>
              <option value="Urgent">Urgent</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: 'auto' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Sort by:</span>
            <select
              className="form-select"
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.825rem', width: 'auto' }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="dueDate">Due Date</option>
              <option value="priority">Priority</option>
              <option value="estimatedTime">Duration</option>
              <option value="createdAt">Created Date</option>
            </select>
            <button
              onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              className="btn btn-ghost"
              style={{ padding: '6px' }}
              title="Toggle sort order"
            >
              <ArrowUpDown size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Task Items List */}
      {loading ? (
        <LoadingSpinner message="Fetching your study tasks..." />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No tasks match your filters"
          description="Create a new task or generate an automated study plan using AI."
          actionLabel="Create Task"
          onAction={() => {
            setEditingTask(null);
            setIsTaskModalOpen(true);
          }}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {tasks.map((task) => (
            <div
              key={task._id}
              className="glass-panel"
              style={{
                padding: '1rem 1.25rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                opacity: task.completed ? 0.65 : 1,
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', flex: 1, minWidth: 0 }}>
                {/* Complete checkbox */}
                <button
                  type="button"
                  onClick={() => handleToggleTask(task)}
                  style={{
                    color: task.completed ? 'var(--accent-emerald)' : 'var(--text-muted)',
                    paddingTop: '2px',
                    display: 'flex',
                    cursor: 'pointer',
                  }}
                  aria-label="Toggle completed"
                >
                  {task.completed ? <CheckCircle2 size={22} /> : <Circle size={22} />}
                </button>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexWrap: 'wrap' }}>
                    <h4
                      style={{
                        fontSize: '0.975rem',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        textDecoration: task.completed ? 'line-through' : 'none',
                      }}
                    >
                      {task.title}
                    </h4>

                    {task.source && task.source.includes('AI') && (
                      <span
                        style={{
                          fontSize: '0.65rem',
                          padding: '1px 6px',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: 'var(--primary-light)',
                          color: 'var(--primary)',
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '2px',
                        }}
                      >
                        <Sparkles size={10} /> {task.source}
                      </span>
                    )}
                  </div>

                  {task.description && (
                    <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginTop: '3px' }}>
                      {task.description}
                    </p>
                  )}

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.875rem',
                      marginTop: '6px',
                      fontSize: '0.775rem',
                      color: 'var(--text-muted)',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{task.subject}</span>
                    <span>•</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <Calendar size={13} /> {formatDueDate(task.dueDate)}
                    </span>
                    <span>•</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <Clock size={13} /> {task.estimatedTime} min
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions & Badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                <Badge variant={task.priority?.toLowerCase()}>{task.priority}</Badge>

                <button
                  type="button"
                  onClick={() => {
                    setEditingTask(task);
                    setIsTaskModalOpen(true);
                  }}
                  className="btn btn-ghost"
                  style={{ padding: '6px', borderRadius: 'var(--radius-sm)' }}
                  title="Edit task"
                >
                  <Edit2 size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteTask(task._id)}
                  className="btn btn-ghost"
                  style={{ padding: '6px', borderRadius: 'var(--radius-sm)', color: 'var(--accent-rose)' }}
                  title="Delete task"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Task Modal (Add/Edit) */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        task={editingTask}
        subjects={subjects}
      />

      {/* AI Goal Breakdown Modal */}
      <GoalBreakdownModal
        isOpen={isRoadmapModalOpen}
        onClose={() => setIsRoadmapModalOpen(false)}
        onTasksAdded={() => fetchTasks()}
      />
    </div>
  );
};

export default Tasks;
