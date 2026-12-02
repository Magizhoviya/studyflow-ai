import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Plus,
  Clock,
  CheckCircle2,
  Circle,
  Edit2,
  Trash2,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { sessionService } from '../services/sessionService.js';
import { subjectService } from '../services/subjectService.js';
import { useToast } from '../context/ToastContext.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import SessionModal from '../components/schedule/SessionModal.jsx';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';

export const Schedule = () => {
  const [sessions, setSessions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const todayName = daysOfWeek[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];

  const [activeDay, setActiveDay] = useState(todayName);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);

  const { success, error } = useToast();
  const navigate = useNavigate();

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const res = await sessionService.getSessions('All');
      if (res && res.sessions) {
        setSessions(res.sessions);
      }
    } catch (err) {
      error(err.message || 'Failed to load schedule');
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
    fetchSessions();
  }, []);

  const handleToggleCompleted = async (session) => {
    try {
      const newStatus = !session.completed;
      await sessionService.updateSession(session._id, { completed: newStatus });
      if (newStatus) {
        confetti({ particleCount: 40, spread: 50, origin: { y: 0.8 } });
        success(`Study session completed! +${Number((session.duration / 60).toFixed(1))}h credited to ${session.subject}`);
      }
      fetchSessions();
    } catch (err) {
      error(err.message || 'Failed to update session');
    }
  };

  const handleSaveSession = async (sessionData) => {
    try {
      if (editingSession) {
        await sessionService.updateSession(editingSession._id, sessionData);
        success('Session updated successfully');
      } else {
        await sessionService.createSession(sessionData);
        success('Study session scheduled!');
      }
      setEditingSession(null);
      fetchSessions();
    } catch (err) {
      error(err.message || 'Failed to save session');
    }
  };

  const handleDeleteSession = async (id) => {
    if (!window.confirm('Delete this scheduled study session?')) return;

    try {
      await sessionService.deleteSession(id);
      success('Session removed');
      fetchSessions();
    } catch (err) {
      error(err.message || 'Failed to delete session');
    }
  };

  const daySessions = sessions
    .filter((s) => (s.dayOfWeek || 'Monday') === activeDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const totalDayMinutes = daySessions.reduce((sum, s) => sum + (s.duration || 45), 0);

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-header-title">Weekly Study Schedule</h2>
          <p className="page-header-subtitle">
            Time-blocked calendar view with seamless progress logging.
          </p>
        </div>

        <div className="page-header-actions">
          <Button
            variant="secondary"
            icon={Sparkles}
            onClick={() => navigate('/ai-planner')}
            style={{ borderColor: 'rgba(99, 102, 241, 0.4)', color: 'var(--primary)' }}
          >
            AI Schedule Planner
          </Button>

          <Button
            variant="primary"
            icon={Plus}
            onClick={() => {
              setEditingSession(null);
              setIsModalOpen(true);
            }}
          >
            Schedule Session
          </Button>
        </div>
      </div>

      {/* 7-Day Interactive Week Selector */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '0.625rem',
          marginBottom: '1.75rem',
        }}
      >
        {daysOfWeek.map((day) => {
          const isSelected = activeDay === day;
          const isToday = todayName === day;
          const count = sessions.filter((s) => (s.dayOfWeek || 'Monday') === day).length;

          return (
            <div
              key={day}
              onClick={() => setActiveDay(day)}
              className="glass-panel"
              style={{
                padding: '0.875rem 0.5rem',
                textAlign: 'center',
                cursor: 'pointer',
                border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-subtle)',
                backgroundColor: isSelected ? 'var(--primary-light)' : 'var(--bg-surface)',
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: isSelected ? 'var(--primary)' : 'var(--text-secondary)' }}>
                {day.substring(0, 3).toUpperCase()}
              </div>
              <div
                style={{
                  fontSize: '1.1rem',
                  fontWeight: 700,
                  color: isSelected ? 'var(--primary)' : 'var(--text-primary)',
                  margin: '4px 0',
                }}
              >
                {count} {count === 1 ? 'slot' : 'slots'}
              </div>
              {isToday && (
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    color: 'var(--accent-emerald)',
                    textTransform: 'uppercase',
                  }}
                >
                  TODAY
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Day Overview Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.25rem',
          padding: '0 0.25rem',
        }}
      >
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
          {activeDay} Schedule ({daySessions.length} Sessions)
        </h3>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Total Planned Study: {(totalDayMinutes / 60).toFixed(1)} Hours
        </span>
      </div>

      {/* Timeline Sessions List */}
      {loading ? (
        <LoadingSpinner message="Loading weekly schedule slots..." />
      ) : daySessions.length === 0 ? (
        <EmptyState
          icon={CalendarIcon}
          title={`No study sessions scheduled for ${activeDay}`}
          description="Use the AI Study Planner to auto-generate a schedule or add a manual time block."
          actionLabel="Schedule Session"
          onAction={() => {
            setEditingSession(null);
            setIsModalOpen(true);
          }}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          {daySessions.map((session) => (
            <div
              key={session._id}
              className="glass-panel"
              style={{
                padding: '1.25rem 1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1.25rem',
                borderLeft: `4px solid ${session.completed ? 'var(--accent-emerald)' : 'var(--primary)'}`,
                opacity: session.completed ? 0.75 : 1,
              }}
            >
              {/* Time block */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: '85px',
                  padding: '0.5rem 0.75rem',
                  backgroundColor: 'var(--bg-surface)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--primary)' }}>
                  {session.startTime}
                </span>
                <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                  {session.endTime} ({session.duration}m)
                </span>
              </div>

              {/* Session Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <h4
                    style={{
                      fontSize: '1.05rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      textDecoration: session.completed ? 'line-through' : 'none',
                    }}
                  >
                    {session.topic}
                  </h4>
                  <Badge variant={session.priority?.toLowerCase()}>{session.priority || 'Medium'}</Badge>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    marginTop: '4px',
                    fontSize: '0.8rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{session.subject}</span>
                  <span>•</span>
                  <span>{session.activity || 'Structured revision'}</span>
                </div>
              </div>

              {/* Complete & Action Buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                <Button
                  variant={session.completed ? 'secondary' : 'primary'}
                  size="sm"
                  icon={session.completed ? CheckCircle2 : Circle}
                  onClick={() => handleToggleCompleted(session)}
                >
                  {session.completed ? 'Completed' : 'Mark Done'}
                </Button>

                <button
                  onClick={() => {
                    setEditingSession(session);
                    setIsModalOpen(true);
                  }}
                  className="btn btn-ghost"
                  style={{ padding: '6px' }}
                  title="Edit Session"
                >
                  <Edit2 size={16} />
                </button>

                <button
                  onClick={() => handleDeleteSession(session._id)}
                  className="btn btn-ghost"
                  style={{ padding: '6px', color: 'var(--accent-rose)' }}
                  title="Delete Session"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Session Modal */}
      <SessionModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingSession(null);
        }}
        onSave={handleSaveSession}
        session={editingSession}
        subjects={subjects}
      />
    </div>
  );
};

export default Schedule;
