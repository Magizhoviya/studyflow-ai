import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  User,
  Target,
  Clock,
  Award,
  Sun,
  Moon,
  Save,
  CheckCircle2,
  Shield,
  Flame,
  RefreshCw,
  Sparkles,
  Key,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import confetti from 'canvas-confetti';

export const Settings = () => {
  const { user, updateProfile, regenerateCurriculum } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const { success, error } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [goal, setGoal] = useState(user?.goal || 'Learn programming');
  const [dailyHours, setDailyHours] = useState(user?.dailyStudyHours || 3);
  const [level, setLevel] = useState(user?.level || 'Intermediate');
  const [studyStyle, setStudyStyle] = useState(user?.studyStyle || 'Mixed (Theory + Practice)');
  const [selectedSubjects, setSelectedSubjects] = useState(user?.subjects || ['Python', 'DSA']);
  const [customSubject, setCustomSubject] = useState('');
  const [apiKey, setApiKey] = useState(user?.geminiApiKey || '');

  const [saving, setSaving] = useState(false);
  const [resyncing, setResyncing] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setGoal(user.goal || 'Learn programming');
      setDailyHours(user.dailyStudyHours || 3);
      setLevel(user.level || 'Intermediate');
      setStudyStyle(user.studyStyle || 'Mixed (Theory + Practice)');
      setSelectedSubjects(user.subjects || ['Python', 'DSA']);
      setApiKey(user.geminiApiKey || '');
    }
  }, [user]);

  const handleAddSubject = (e) => {
    if (e) e.preventDefault();
    const trimmed = customSubject.trim();
    if (!trimmed) return;
    if (!selectedSubjects.includes(trimmed)) {
      setSelectedSubjects((prev) => [...prev, trimmed]);
    }
    setCustomSubject('');
  };

  const handleRemoveSubject = (subj) => {
    if (selectedSubjects.length > 1) {
      setSelectedSubjects((prev) => prev.filter((s) => s !== subj));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateProfile({
        name,
        goal,
        dailyStudyHours: Number(dailyHours),
        level,
        studyStyle,
        subjects: selectedSubjects,
        geminiApiKey: apiKey,
      });
      success('Settings and study preferences updated!');
    } catch (err) {
      error(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleResyncCurriculum = async () => {
    if (!window.confirm(`Re-align your workspace to "${goal}"? This will generate fresh, tailored subjects, syllabus topics, and tasks.`)) {
      return;
    }

    try {
      setResyncing(true);
      // Save profile first
      await updateProfile({
        name,
        goal,
        dailyStudyHours: Number(dailyHours),
        level,
        studyStyle,
        subjects: selectedSubjects,
      });
      // Then regenerate starter data for this goal
      await regenerateCurriculum();
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      success(`Workspace successfully synchronized to "${goal}"!`);
    } catch (err) {
      error(err.message || 'Failed to re-sync curriculum');
    } finally {
      setResyncing(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-header-title">Student Profile & Settings</h2>
          <p className="page-header-subtitle">
            Configure your target learning goals, enrolled subjects, and study preferences.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', alignItems: 'start' }}>
        {/* Left Column: Form Settings */}
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          <form onSubmit={handleSave}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <User size={20} color="var(--primary)" />
              <h3 style={{ fontSize: '1.15rem', fontWeight: 600 }}>Personal Information</h3>
            </div>

            <Input
              label="Full Name"
              placeholder="Your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                value={user?.email || ''}
                disabled
                style={{ opacity: 0.7, cursor: 'not-allowed', backgroundColor: 'var(--bg-muted)' }}
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Email address is permanently associated with this account.
              </span>
            </div>

            <div style={{ margin: '2rem 0 1.5rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <Target size={20} color="var(--primary)" />
                <h3 style={{ fontSize: '1.15rem', fontWeight: 600 }}>Study Goals & Calibration</h3>
              </div>

              <Input
                label="Primary Study Objective"
                placeholder="e.g. Learn programming, Machine Learning, Fullstack Dev"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                required
              />

              {/* Subject Chips Editor */}
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">Enrolled Focus Subjects</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  {selectedSubjects.map((subj) => (
                    <div
                      key={subj}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.35rem 0.75rem',
                        borderRadius: 'var(--radius-full)',
                        backgroundColor: 'var(--primary-light)',
                        color: 'var(--primary)',
                        fontSize: '0.825rem',
                        fontWeight: 600,
                      }}
                    >
                      <span>{subj}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSubject(subj)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'inherit',
                          cursor: 'pointer',
                          fontSize: '1rem',
                          lineHeight: 1,
                          padding: 0,
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Add subject (e.g. Python, Flutter, Chemistry)..."
                    value={customSubject}
                    onChange={(e) => setCustomSubject(e.target.value)}
                    style={{ fontSize: '0.85rem' }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSubject();
                      }
                    }}
                  />
                  <Button type="button" size="sm" variant="secondary" onClick={handleAddSubject}>
                    Add
                  </Button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <Input
                  label="Daily Target (Hours)"
                  type="number"
                  min="1"
                  max="16"
                  value={dailyHours}
                  onChange={(e) => setDailyHours(e.target.value)}
                  required
                />

                <div className="form-group">
                  <label className="form-label">Proficiency Level</label>
                  <select
                    className="form-select"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Preferred Study Style</label>
                <select
                  className="form-select"
                  value={studyStyle}
                  onChange={(e) => setStudyStyle(e.target.value)}
                >
                  <option value="Mixed (Theory + Practice)">Mixed (Theory + Practice)</option>
                  <option value="Hands-on Project Coding">Hands-on Project Coding</option>
                  <option value="Intensive Interview Drills">Intensive Interview Drills</option>
                  <option value="Concept Deep-Dive">Concept Deep-Dive</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <Button variant="primary" size="lg" type="submit" icon={Save} isLoading={saving}>
                Save Changes
              </Button>
            </div>
          </form>
        </div>

        {/* Right Column: Dynamic Workspace Sync & Theme */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Workspace Re-Sync Card */}
          <div className="ai-card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <Sparkles size={18} color="var(--primary)" />
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Curriculum Alignment</h3>
            </div>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.5 }}>
              Changed your learning goal? Click below to instantly generate fresh curriculum topics, starter tasks, and calendar sessions matching <strong>"{goal}"</strong>.
            </p>
            <Button
              variant="secondary"
              icon={RefreshCw}
              isLoading={resyncing}
              onClick={handleResyncCurriculum}
              style={{ width: '100%', borderColor: 'rgba(99, 102, 241, 0.4)', color: 'var(--primary)' }}
            >
              Re-Align Tasks & Curriculum
            </Button>
          </div>

          {/* Appearance Card */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Theme & Appearance</h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.75rem',
              }}
            >
              <div
                onClick={() => {
                  if (theme !== 'dark') toggleTheme();
                }}
                style={{
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  border: isDark ? '2px solid var(--primary)' : '1px solid var(--border-default)',
                  backgroundColor: '#0f172a',
                  color: '#ffffff',
                  cursor: 'pointer',
                  textAlign: 'center',
                }}
              >
                <Moon size={20} style={{ margin: '0 auto 0.25rem' }} />
                <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>Dark Mode</div>
                {isDark && <div style={{ fontSize: '0.7rem', color: 'var(--primary)' }}>Active</div>}
              </div>

              <div
                onClick={() => {
                  if (theme !== 'light') toggleTheme();
                }}
                style={{
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  border: !isDark ? '2px solid var(--primary)' : '1px solid var(--border-default)',
                  backgroundColor: '#f8fafc',
                  color: '#0f172a',
                  cursor: 'pointer',
                  textAlign: 'center',
                }}
              >
                <Sun size={20} style={{ margin: '0 auto 0.25rem' }} />
                <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>Light Mode</div>
                {!isDark && <div style={{ fontSize: '0.7rem', color: 'var(--primary)' }}>Active</div>}
              </div>
            </div>
          </div>

          {/* Account Metrics Overview */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Account Status</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Status:</span>
                <span style={{ color: 'var(--accent-emerald)', fontWeight: 600 }}>Active Student Pro</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Streak:</span>
                <span style={{ fontWeight: 600 }}>{user?.streak || 3} Days 🔥</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Goal:</span>
                <span style={{ fontWeight: 600, color: 'var(--primary)' }}>{user?.goal || 'Placement preparation'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;

