import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  BarChart3,
  Calendar,
  BookOpen,
  Plus,
  ArrowRight,
  Target,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { authService } from '../services/authService.js';
import { taskService } from '../services/taskService.js';
import StatCard from '../components/ui/StatCard.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import TaskModal from '../components/tasks/TaskModal.jsx';
import confetti from 'canvas-confetti';

export const Dashboard = () => {
  const { user } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await authService.getDashboardSummary();
      if (res && res.dashboard) {
        setData(res.dashboard);
      }
    } catch (err) {
      error(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleToggleTask = async (task) => {
    try {
      const newStatus = !task.completed;
      await taskService.updateTask(task._id, { completed: newStatus });

      if (newStatus) {
        confetti({ particleCount: 40, spread: 50, origin: { y: 0.8 } });
        success(`Completed "${task.title}"! Great job!`);
      }

      fetchDashboardData();
    } catch (err) {
      error(err.message || 'Failed to update task');
    }
  };

  const handleCreateTask = async (taskData) => {
    try {
      await taskService.createTask(taskData);
      success('Task added to your list!');
      fetchDashboardData();
    } catch (err) {
      error(err.message || 'Failed to create task');
    }
  };

  if (loading && !data) {
    return <LoadingSpinner message="Assembling your personalized study metrics..." />;
  }

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const stats = data?.stats || {
    completedTasksCount: 0,
    pendingTasksCount: 0,
    studyHours: 0,
    streak: user?.streak || 1,
    longestStreak: user?.longestStreak || 1,
  };

  const totalTasks = stats.completedTasksCount + stats.pendingTasksCount;

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h2 className="page-header-title">
            {getTimeGreeting()}, {user?.name || 'Student'} 👋
          </h2>
          <p className="page-header-subtitle">
            Let's make today productive. Track your goals, focus areas, and AI recommendations.
          </p>
        </div>

        <div className="page-header-actions">
          <Button
            variant="secondary"
            icon={Sparkles}
            onClick={() => navigate('/ai-planner')}
            style={{ borderColor: 'rgba(99, 102, 241, 0.4)', color: 'var(--primary)' }}
          >
            AI Study Planner
          </Button>
          <Button variant="primary" icon={Plus} onClick={() => setIsTaskModalOpen(true)}>
            New Task
          </Button>
        </div>
      </div>

      {/* AI Recommendation Banner */}
      <div
        className="ai-card"
        style={{
          padding: '1.5rem',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1.25rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flex: 1, minWidth: '280px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: 'var(--radius-lg)',
              background: 'linear-gradient(135deg, var(--primary) 0%, #06b6d4 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              flexShrink: 0,
              boxShadow: '0 4px 14px var(--primary-glow)',
            }}
          >
            <Sparkles size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                StudyFlow AI Insight
              </span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>• Real-time analysis</span>
            </div>
            <p style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-primary)', lineHeight: 1.4 }}>
              {data?.aiInsight?.recommendation ||
                `Welcome! Generate your personalized study plan to schedule focused milestones for ${user?.goal || 'your goals'}.`}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button variant="secondary" size="sm" onClick={() => navigate('/ai-assistant')}>
            Ask Assistant
          </Button>
          <Button
            variant="primary"
            size="sm"
            iconRight={ArrowRight}
            onClick={() => navigate('/ai-planner')}
          >
            Generate Plan
          </Button>
        </div>
      </div>

      {/* 4 Statistics Cards */}
      <div className="grid-stats">
        <StatCard
          title="Productivity Score"
          value={`${data?.productivityScore ?? 0}%`}
          subtitle="Calculated from completed tasks"
          trend={data?.productivityTrend || 'No active tasks yet'}
          trendPositive={data?.productivityScore > 50}
          icon={Zap}
          iconColor="var(--primary)"
          iconBg="var(--primary-light)"
        />

        <StatCard
          title="Tasks Completed"
          value={`${stats.completedTasksCount} / ${totalTasks}`}
          subtitle={`${stats.pendingTasksCount} pending today`}
          icon={CheckCircle2}
          iconColor="var(--accent-emerald)"
          iconBg="var(--accent-emerald-light)"
        />

        <StatCard
          title="Total Study Hours"
          value={`${stats.studyHours || 0}h`}
          subtitle={`Daily target: ${user?.dailyStudyHours || 3} hrs`}
          icon={Clock}
          iconColor="var(--accent-cyan)"
          iconBg="var(--accent-cyan-light)"
        />

        <StatCard
          title="Active Streak"
          value={`${stats.streak || 1} Day${(stats.streak || 1) > 1 ? 's' : ''} 🔥`}
          subtitle="Consistency streak"
          icon={Flame}
          iconColor="var(--accent-amber)"
          iconBg="var(--accent-amber-light)"
        />
      </div>


      {/* Main Dashboard 2-Column Grid */}
      <div className="grid-dashboard-main">
        {/* Left Column: Today's Focus Checklist */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle2 size={20} color="var(--primary)" />
              <h3 style={{ fontSize: '1.15rem', fontWeight: 600 }}>Today's Focus Tasks</h3>
            </div>
            <button
              onClick={() => navigate('/tasks')}
              style={{ fontSize: '0.825rem', color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              View All Tasks <ArrowRight size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {data?.todaysFocus && data.todaysFocus.length > 0 ? (
              data.todaysFocus.map((task) => (
                <div
                  key={task._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.875rem 1rem',
                    backgroundColor: task.completed ? 'var(--bg-surface)' : 'var(--bg-surface-elevated)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    transition: 'all 0.15s ease',
                    opacity: task.completed ? 0.65 : 1,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', flex: 1, minWidth: 0 }}>
                    <button
                      type="button"
                      onClick={() => handleToggleTask(task)}
                      style={{
                        color: task.completed ? 'var(--accent-emerald)' : 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                      aria-label="Toggle task completion"
                    >
                      {task.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                    </button>

                    <div style={{ overflow: 'hidden' }}>
                      <div
                        style={{
                          fontSize: '0.9rem',
                          fontWeight: 500,
                          color: 'var(--text-primary)',
                          textDecoration: task.completed ? 'line-through' : 'none',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {task.title}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginTop: '2px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{task.subject}</span>
                        <span>•</span>
                        <span>{task.estimatedTime} min</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0, marginLeft: '0.5rem' }}>
                    <Badge variant={task.priority?.toLowerCase()}>{task.priority}</Badge>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                All clear! No pending tasks for today.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Upcoming Study Sessions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={20} color="var(--accent-cyan)" />
                <h3 style={{ fontSize: '1.15rem', fontWeight: 600 }}>Today's Sessions</h3>
              </div>
              <button
                onClick={() => navigate('/schedule')}
                style={{ fontSize: '0.825rem', color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                Schedule <ArrowRight size={14} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {data?.upcomingSessions && data.upcomingSessions.length > 0 ? (
                data.upcomingSessions.map((session, idx) => (
                  <div
                    key={session._id || idx}
                    style={{
                      padding: '0.875rem 1rem',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent-cyan)' }}>
                        {session.startTime} - {session.endTime} ({session.duration}m)
                      </div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                        {session.topic}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{session.subject}</div>
                    </div>
                    <Badge variant={session.priority?.toLowerCase() || 'medium'}>{session.priority || 'Medium'}</Badge>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  No sessions scheduled for today.
                </div>
              )}
            </div>
          </div>

          {/* Quick Study Style Card */}
          <div className="glass-panel" style={{ padding: '1.25rem 1.5rem', backgroundColor: 'var(--bg-surface)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <BookOpen size={18} color="var(--secondary)" />
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Active Learning Goal</span>
            </div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {user?.goal || 'Placement preparation'}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              Level: {user?.level || 'Intermediate'} • Daily Target: {user?.dailyStudyHours || 3} Hours
            </div>
          </div>
        </div>
      </div>

      {/* Task Creation Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSave={handleCreateTask}
        subjects={user?.subjects?.map((s) => ({ name: s })) || []}
      />
    </div>
  );
};

export default Dashboard;
