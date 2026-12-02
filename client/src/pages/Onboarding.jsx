import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Target, Clock, BookOpen, Award, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Button from '../components/ui/Button.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';

export const Onboarding = () => {
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState('Learn programming');
  const [customGoal, setCustomGoal] = useState('');
  const [dailyHours, setDailyHours] = useState(3);
  const [selectedSubjects, setSelectedSubjects] = useState(['Python', 'DSA']);
  const [subjectList, setSubjectList] = useState([
    'Python',
    'JavaScript',
    'React',
    'DSA',
    'SQL',
    'Java',
    'AI & Machine Learning',
    'DevOps & Cloud',
    'Aptitude & Math',
    'C / C++',
  ]);
  const [customSubject, setCustomSubject] = useState('');
  const [level, setLevel] = useState('Intermediate');
  const [studyStyle, setStudyStyle] = useState('Mixed (Theory + Practice)');
  const [submitting, setSubmitting] = useState(false);

  const { completeOnboarding } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const goalOptions = [
    { label: 'Learn programming', desc: 'Syntax fundamentals, problem solving, algorithms & code projects' },
    { label: 'Placement preparation', desc: 'Technical interview prep, DSA patterns, system design & projects' },
    { label: 'Academic improvement', desc: 'Semester exams, core university subjects, theory & labs' },
    { label: 'Competitive programming', desc: 'Advanced algorithms, codeforces/leetcode contests & speed' },
    { label: 'Build projects', desc: 'Production SaaS apps, portfolio showpieces & full-stack development' },
  ];

  const hourOptions = [
    { label: '1 hour', value: 1, desc: 'Steady micro-learning pace' },
    { label: '2 hours', value: 2, desc: 'Balanced daily consistency' },
    { label: '3 hours', value: 3, desc: 'Targeted placement preparation' },
    { label: '4+ hours', value: 4, desc: 'Intensive bootcamp / sprint mode' },
  ];

  const levelOptions = [
    { label: 'Beginner', desc: 'New to the subject, need guided step-by-step fundamentals' },
    { label: 'Intermediate', desc: 'Familiar with concepts, focusing on clean code & interview questions' },
    { label: 'Advanced', desc: 'Aiming for mastery, edge cases, system design & optimization' },
  ];

  const toggleSubject = (subj) => {
    if (selectedSubjects.includes(subj)) {
      if (selectedSubjects.length > 1) {
        setSelectedSubjects((prev) => prev.filter((s) => s !== subj));
      }
    } else {
      setSelectedSubjects((prev) => [...prev, subj]);
    }
  };

  const handleAddCustomSubject = (e) => {
    if (e) e.preventDefault();
    const trimmed = customSubject.trim();
    if (!trimmed) return;
    if (!subjectList.includes(trimmed)) {
      setSubjectList((prev) => [...prev, trimmed]);
    }
    if (!selectedSubjects.includes(trimmed)) {
      setSelectedSubjects((prev) => [...prev, trimmed]);
    }
    setCustomSubject('');
  };


  const handleFinish = async () => {
    try {
      setSubmitting(true);
      await completeOnboarding({
        goal,
        dailyStudyHours: dailyHours,
        subjects: selectedSubjects,
        level,
        studyStyle,
      });
      success('Onboarding complete! Your personalized workspace is ready.');
      navigate('/dashboard');
    } catch (err) {
      error(err.message || 'Failed to save preferences');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1.5rem',
        backgroundColor: 'var(--bg-app)',
      }}
    >
      <div
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: '620px',
          padding: '2.5rem 2.25rem',
          borderRadius: 'var(--radius-2xl)',
        }}
      >
        {/* Top Progress bar */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <span>STUDENT SETUP — STEP {step} OF 4</span>
            <span>{Math.round((step / 4) * 100)}% COMPLETE</span>
          </div>
          <ProgressBar value={step} max={4} height="6px" />
        </div>

        {/* STEP 1: Primary Goal */}
        {step === 1 && (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.5rem', color: 'var(--primary)' }}>
              <Target size={22} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Step 1 of 4
              </span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              What is your primary goal?
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.75rem' }}>
              StudyFlow AI will optimize your schedule and recommendations based on your primary objective.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
              {goalOptions.map((opt) => (
                <div
                  key={opt.label}
                  onClick={() => {
                    setGoal(opt.label);
                    setCustomGoal('');
                  }}
                  style={{
                    padding: '1rem 1.25rem',
                    borderRadius: 'var(--radius-lg)',
                    border: `1px solid ${goal === opt.label && !customGoal ? 'var(--primary)' : 'var(--border-default)'}`,
                    backgroundColor: goal === opt.label && !customGoal ? 'var(--primary-light)' : 'var(--bg-surface)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem', color: goal === opt.label && !customGoal ? 'var(--primary)' : 'var(--text-primary)' }}>
                      {opt.label}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{opt.desc}</div>
                  </div>
                  {goal === opt.label && !customGoal && <Check size={18} color="var(--primary)" />}
                </div>
              ))}
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <label className="form-label" style={{ fontSize: '0.85rem' }}>Or type a custom goal / exam</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Master Flutter, AWS Solutions Architect, Organic Chemistry..."
                value={customGoal}
                onChange={(e) => {
                  setCustomGoal(e.target.value);
                  if (e.target.value) setGoal(e.target.value);
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button variant="primary" size="lg" iconRight={ArrowRight} onClick={() => setStep(2)}>
                Continue
              </Button>
            </div>
          </div>
        )}

        {/* STEP 2: Study Time */}
        {step === 2 && (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.5rem', color: 'var(--primary)' }}>
              <Clock size={22} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Step 2 of 4
              </span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              How much time can you study daily?
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.75rem' }}>
              We will build realistic time-blocks to prevent burnout while maximizing consistency.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem', marginBottom: '2rem' }}>
              {hourOptions.map((opt) => (
                <div
                  key={opt.value}
                  onClick={() => setDailyHours(opt.value)}
                  style={{
                    padding: '1.25rem 1rem',
                    borderRadius: 'var(--radius-lg)',
                    border: `1px solid ${dailyHours === opt.value ? 'var(--primary)' : 'var(--border-default)'}`,
                    backgroundColor: dailyHours === opt.value ? 'var(--primary-light)' : 'var(--bg-surface)',
                    cursor: 'pointer',
                    textAlign: 'center',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ fontSize: '1.4rem', fontWeight: 700, color: dailyHours === opt.value ? 'var(--primary)' : 'var(--text-primary)', marginBottom: '0.25rem' }}>
                    {opt.label}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{opt.desc}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button variant="ghost" icon={ArrowLeft} onClick={() => setStep(1)}>
                Back
              </Button>
              <Button variant="primary" size="lg" iconRight={ArrowRight} onClick={() => setStep(3)}>
                Continue
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3: Select Subjects */}
        {step === 3 && (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.5rem', color: 'var(--primary)' }}>
              <BookOpen size={22} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Step 3 of 4
              </span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              Select your focus subjects
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Pick the key topics you are studying right now, or add any custom subject below.
            </p>

            {/* Custom Subject Input */}
            <form onSubmit={handleAddCustomSubject} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Type a subject name (e.g. Physics, Rust, Calculus)..."
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
              />
              <Button type="submit" variant="secondary">
                Add Subject
              </Button>
            </form>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', marginBottom: '2rem' }}>
              {subjectList.map((subj) => {
                const isSelected = selectedSubjects.includes(subj);
                return (
                  <div
                    key={subj}
                    onClick={() => toggleSubject(subj)}
                    style={{
                      padding: '0.875rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border-default)'}`,
                      backgroundColor: isSelected ? 'var(--primary-light)' : 'var(--bg-surface)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      color: isSelected ? 'var(--primary)' : 'var(--text-primary)',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <span>{subj}</span>
                    {isSelected && <Check size={16} color="var(--primary)" />}
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button variant="ghost" icon={ArrowLeft} onClick={() => setStep(2)}>
                Back
              </Button>
              <Button variant="primary" size="lg" iconRight={ArrowRight} onClick={() => setStep(4)}>
                Continue
              </Button>
            </div>
          </div>
        )}


        {/* STEP 4: Current Level */}
        {step === 4 && (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.5rem', color: 'var(--primary)' }}>
              <Award size={22} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Step 4 of 4
              </span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              What is your current level?
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.75rem' }}>
              This helps the AI Assistant and Planner calibrate the difficulty of explanations and practice drills.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
              {levelOptions.map((opt) => (
                <div
                  key={opt.label}
                  onClick={() => setLevel(opt.label)}
                  style={{
                    padding: '1rem 1.25rem',
                    borderRadius: 'var(--radius-lg)',
                    border: `1px solid ${level === opt.label ? 'var(--primary)' : 'var(--border-default)'}`,
                    backgroundColor: level === opt.label ? 'var(--primary-light)' : 'var(--bg-surface)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem', color: level === opt.label ? 'var(--primary)' : 'var(--text-primary)' }}>
                      {opt.label}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{opt.desc}</div>
                  </div>
                  {level === opt.label && <Check size={18} color="var(--primary)" />}
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button variant="ghost" icon={ArrowLeft} onClick={() => setStep(3)}>
                Back
              </Button>
              <Button
                variant="primary"
                size="lg"
                iconRight={Sparkles}
                isLoading={submitting}
                onClick={handleFinish}
              >
                Launch StudyFlow AI
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
