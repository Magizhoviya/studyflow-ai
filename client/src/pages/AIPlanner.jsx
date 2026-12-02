import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Clock,
  Calendar,
  CheckCircle2,
  Plus,
  RefreshCw,
  Zap,
  ArrowRight,
  BookOpen,
  Sliders,
} from 'lucide-react';
import { aiService } from '../services/aiService.js';
import { taskService } from '../services/taskService.js';
import { sessionService } from '../services/sessionService.js';
import { subjectService } from '../services/subjectService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Badge from '../components/ui/Badge.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import confetti from 'canvas-confetti';

export const AIPlanner = () => {
  const { user } = useAuth();
  const { success, error } = useToast();

  const [goal, setGoal] = useState(user?.goal || 'Learn programming');
  const [availableHours, setAvailableHours] = useState(user?.dailyStudyHours || 3);
  const [selectedSubjects, setSelectedSubjects] = useState(user?.subjects || ['Python', 'DSA']);
  const [availableSubjectOptions, setAvailableSubjectOptions] = useState([
    'Python',
    'JavaScript',
    'React',
    'DSA',
    'SQL',
    'Java',
    'AI & ML',
    'DevOps',
    'C++',
    'Aptitude',
  ]);
  const [customSubjectInput, setCustomSubjectInput] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);

  const [level, setLevel] = useState(user?.level || 'Intermediate');
  const [deadline, setDeadline] = useState('2 weeks');
  const [studyStyle, setStudyStyle] = useState('Mixed (Theory + Practice)');

  const [loading, setLoading] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState(null);
  const [addingToTasks, setAddingToTasks] = useState(false);
  const [addingToSchedule, setAddingToSchedule] = useState(false);

  useEffect(() => {
    if (user?.goal) setGoal(user.goal);
    if (user?.dailyStudyHours) setAvailableHours(user.dailyStudyHours);
    if (user?.level) setLevel(user.level);
    if (user?.subjects && user.subjects.length > 0) setSelectedSubjects(user.subjects);

    // Fetch user subjects to populate chip options
    const loadSubjects = async () => {
      try {
        const res = await subjectService.getSubjects();
        if (res && res.subjects && res.subjects.length > 0) {
          const names = res.subjects.map((s) => s.name);
          setAvailableSubjectOptions((prev) => Array.from(new Set([...names, ...prev])));
          if (!user?.subjects || user.subjects.length === 0) {
            setSelectedSubjects(names);
          }
        }
      } catch (err) {
        console.warn('Could not load subjects for planner:', err.message);
      }
    };
    loadSubjects();
  }, [user]);

  const toggleSubject = (subj) => {
    if (selectedSubjects.includes(subj)) {
      if (selectedSubjects.length > 1) {
        setSelectedSubjects((prev) => prev.filter((s) => s !== subj));
      }
    } else {
      setSelectedSubjects((prev) => [...prev, subj]);
    }
  };

  const handleAddCustomSubject = () => {
    const trimmed = customSubjectInput.trim();
    if (!trimmed) return;
    if (!availableSubjectOptions.includes(trimmed)) {
      setAvailableSubjectOptions((prev) => [trimmed, ...prev]);
    }
    if (!selectedSubjects.includes(trimmed)) {
      setSelectedSubjects((prev) => [...prev, trimmed]);
    }
    setCustomSubjectInput('');
    setShowCustomInput(false);
  };


  const handleGeneratePlan = async (e) => {
    if (e) e.preventDefault();

    try {
      setLoading(true);
      const res = await aiService.generateStudyPlan({
        goal,
        availableHours: Number(availableHours),
        subjects: selectedSubjects,
        level,
        deadline,
        studyStyle,
      });

      if (res && res.data) {
        setGeneratedPlan(res.data);
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
        success('Personalized study plan generated!');
      }
    } catch (err) {
      error(err.message || 'Failed to generate study plan');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToTasks = async () => {
    if (!generatedPlan || !generatedPlan.plan) return;

    try {
      setAddingToTasks(true);
      const tasksToCreate = generatedPlan.plan.map((item) => ({
        title: item.topic,
        description: `${item.activity} (${item.startTime}, ${item.duration} mins)`,
        subject: item.subject,
        priority: item.priority || 'High',
        estimatedTime: item.duration,
        dueDate: new Date(),
        source: 'AI Study Plan',
      }));

      await taskService.createBulkTasks(tasksToCreate);
      confetti({ particleCount: 60, spread: 50, origin: { y: 0.7 } });
      success(`Added ${tasksToCreate.length} plan items directly into your Tasks!`);
    } catch (err) {
      error(err.message || 'Failed to add items to Tasks');
    } finally {
      setAddingToTasks(false);
    }
  };

  const handleAddToSchedule = async () => {
    if (!generatedPlan || !generatedPlan.plan) return;

    try {
      setAddingToSchedule(true);
      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      const todayName = days[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];

      await sessionService.createBulkSessions(generatedPlan.plan, todayName);
      confetti({ particleCount: 60, spread: 50, origin: { y: 0.7 } });
      success(`Added ${generatedPlan.plan.length} sessions to your weekly schedule for ${todayName}!`);
    } catch (err) {
      error(err.message || 'Failed to add items to Schedule');
    } finally {
      setAddingToSchedule(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary)', fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
            <Sparkles size={14} /> Gemini GenAI Engine
          </div>
          <h2 className="page-header-title">AI Study Planner</h2>
          <p className="page-header-subtitle">
            Generate time-blocked, scientifically structured daily study plans tailored to your specific deadlines.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2rem', alignItems: 'start' }}>
        {/* Left Column: Form Controls */}
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <Sliders size={20} color="var(--primary)" />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 600 }}>Plan Parameters</h3>
          </div>

          <form onSubmit={handleGeneratePlan}>
            <Input
              label="Primary Goal / Exam Objective"
              placeholder="e.g. Prepare for React & SQL Technical Interviews"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              required
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <Input
                label="Available Time (Hours)"
                type="number"
                min="1"
                max="12"
                value={availableHours}
                onChange={(e) => setAvailableHours(e.target.value)}
                required
              />

              <div className="form-group">
                <label className="form-label">Skill Level</label>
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

            {/* Subject Selector Chips */}
            <div className="form-group" style={{ margin: '0.5rem 0 1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                <label className="form-label" style={{ marginBottom: 0 }}>Focus Subjects</label>
                <button
                  type="button"
                  onClick={() => setShowCustomInput(!showCustomInput)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--primary)',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                  }}
                >
                  <Plus size={12} /> {showCustomInput ? 'Cancel' : 'Add Subject'}
                </button>
              </div>

              {showCustomInput && (
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', marginTop: '0.25rem' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Flutter, Biology, Calculus..."
                    value={customSubjectInput}
                    onChange={(e) => setCustomSubjectInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomSubject();
                      }
                    }}
                    style={{ fontSize: '0.85rem', padding: '0.4rem 0.75rem' }}
                  />
                  <Button size="sm" variant="secondary" type="button" onClick={handleAddCustomSubject}>
                    Add
                  </Button>
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.25rem' }}>
                {availableSubjectOptions.map((subj) => {
                  const isSelected = selectedSubjects.includes(subj);
                  return (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => toggleSubject(subj)}
                      style={{
                        padding: '0.35rem 0.75rem',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        backgroundColor: isSelected ? 'var(--primary)' : 'var(--bg-surface)',
                        color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                        border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border-default)'}`,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {subj}
                    </button>
                  );
                })}
              </div>
            </div>


            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <Input
                label="Target Deadline"
                placeholder="e.g. 2 weeks, Tomorrow"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />

              <div className="form-group">
                <label className="form-label">Study Style</label>
                <select
                  className="form-select"
                  value={studyStyle}
                  onChange={(e) => setStudyStyle(e.target.value)}
                >
                  <option value="Mixed (Theory + Practice)">Mixed (Theory + Practice)</option>
                  <option value="Hands-on Project Coding">Hands-on Coding</option>
                  <option value="Intensive Interview Drills">Interview Drills</option>
                  <option value="Concept Deep-Dive">Concept Deep-Dive</option>
                </select>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              type="submit"
              icon={Sparkles}
              isLoading={loading}
              style={{ width: '100%', marginTop: '1.25rem' }}
            >
              Generate My Study Plan
            </Button>
          </form>
        </div>

        {/* Right Column: AI Generated Timeline Plan */}
        <div>
          {loading ? (
            <div className="glass-panel" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
              <LoadingSpinner
                isAI
                message="StudyFlow AI is analyzing your goals and creating your structured time-blocked plan..."
              />
            </div>
          ) : generatedPlan ? (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Summary Header Card */}
              <div className="ai-card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Sparkles size={20} color="var(--primary)" />
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Personalized Daily Schedule</h3>
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-cyan)' }}>
                    Total: {generatedPlan.totalMinutes || availableHours * 60} minutes
                  </span>
                </div>

                <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: '0.75rem', lineHeight: 1.5 }}>
                  {generatedPlan.summary}
                </p>

                {generatedPlan.strategyTip && (
                  <div
                    style={{
                      padding: '0.75rem 1rem',
                      backgroundColor: 'rgba(99, 102, 241, 0.1)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid rgba(99, 102, 241, 0.25)',
                      fontSize: '0.825rem',
                      color: 'var(--text-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <Zap size={16} color="var(--primary)" flexShrink={0} />
                    <span><strong>Strategy Tip:</strong> {generatedPlan.strategyTip}</span>
                  </div>
                )}

                {/* Batch Action Buttons */}
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={CheckCircle2}
                    onClick={handleAddToTasks}
                    isLoading={addingToTasks}
                  >
                    Add to Tasks
                  </Button>

                  <Button
                    variant="secondary"
                    size="sm"
                    icon={Calendar}
                    onClick={handleAddToSchedule}
                    isLoading={addingToSchedule}
                  >
                    Add to Schedule
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    icon={RefreshCw}
                    onClick={handleGeneratePlan}
                  >
                    Regenerate
                  </Button>
                </div>
              </div>

              {/* Time Blocks Timeline */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {generatedPlan.plan?.map((block, idx) => (
                  <div
                    key={idx}
                    className="glass-panel"
                    style={{
                      padding: '1.15rem 1.25rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1.25rem',
                      borderLeft: '4px solid var(--primary)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minWidth: '75px',
                        padding: '0.4rem 0.6rem',
                        backgroundColor: 'var(--bg-surface)',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--primary)' }}>
                        {block.startTime}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{block.duration} min</span>
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '3px' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                          {block.topic}
                        </span>
                        <Badge variant={block.priority?.toLowerCase() || 'high'}>{block.priority || 'High'}</Badge>
                      </div>

                      <div style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>{block.activity}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600, marginTop: '2px' }}>
                        {block.subject}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div
              className="glass-panel"
              style={{
                padding: '4rem 2rem',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1rem',
              }}
            >
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary-light)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Sparkles size={32} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Ready to plan your study sprint?</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: '420px' }}>
                Fill in your available hours and subjects on the left, and click <strong>Generate My Study Plan</strong> to receive a tailored, time-blocked schedule.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIPlanner;
