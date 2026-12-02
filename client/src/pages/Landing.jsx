import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  Calendar,
  BarChart3,
  Bot,
  ArrowRight,
  Zap,
  Target,
  Clock,
  Shield,
  Layers,
  BookOpen,
  ChevronRight,
} from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export const Landing = () => {
  const navigate = useNavigate();
  const { isDark } = useTheme();

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)', overflowX: 'hidden' }}>
      {/* Navigation Bar */}
      <nav
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '1.25rem 2.5rem',
          maxWidth: '1300px',
          margin: '0 auto',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, var(--primary) 0%, #06b6d4 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 2px 12px var(--primary-glow)',
            }}
          >
            <Sparkles size={20} />
          </div>
          <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
            StudyFlow<span style={{ color: 'var(--primary)' }}>.ai</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <Link
            to="/login"
            style={{
              fontSize: '0.9rem',
              fontWeight: 500,
              color: 'var(--text-secondary)',
              transition: 'color 0.15s ease',
            }}
          >
            Sign In
          </Link>
          <Button variant="primary" size="sm" onClick={() => navigate('/register')}>
            Get Started Free
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section
        style={{
          maxWidth: '1200px',
          margin: '3rem auto 5rem',
          padding: '0 1.5rem',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.35rem 1rem',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--primary-light)',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            color: 'var(--primary)',
            fontSize: '0.825rem',
            fontWeight: 600,
            marginBottom: '1.5rem',
          }}
        >
          <Sparkles size={14} /> Next-Gen AI Study System for Modern Developers
        </div>

        <h1
          style={{
            fontSize: 'clamp(2.5rem, 5.5vw, 4.25rem)',
            fontWeight: 800,
            letterSpacing: '-0.035em',
            lineHeight: 1.12,
            maxWidth: '900px',
            marginBottom: '1.25rem',
          }}
        >
          Turn your study goals into <span style={{ background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>measurable progress.</span>
        </h1>

        <p
          style={{
            fontSize: 'clamp(1.05rem, 2vw, 1.25rem)',
            color: 'var(--text-secondary)',
            maxWidth: '700px',
            lineHeight: 1.6,
            marginBottom: '2.5rem',
          }}
        >
          StudyFlow AI combines smart productivity tools with personalized GenAI guidance to help students plan, learn, and stay consistent.
        </p>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Button variant="primary" size="lg" iconRight={ArrowRight} onClick={() => navigate('/register')}>
            Get Started
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => {
              document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Explore Features
          </Button>
        </div>

        {/* Dashboard Preview Mockup */}
        <div
          style={{
            marginTop: '4rem',
            width: '100%',
            maxWidth: '1080px',
            position: 'relative',
            borderRadius: 'var(--radius-2xl)',
            padding: '8px',
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.4) 0%, rgba(6, 182, 212, 0.2) 100%)',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4), 0 0 40px var(--primary-glow)',
          }}
        >
          <div
            style={{
              backgroundColor: 'var(--bg-surface-elevated)',
              borderRadius: 'calc(var(--radius-2xl) - 4px)',
              padding: '1.5rem',
              border: '1px solid var(--border-default)',
              textAlign: 'left',
            }}
          >
            {/* Mock Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: '1rem',
                borderBottom: '1px solid var(--border-subtle)',
                marginBottom: '1.25rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#f43f5e' }} />
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#f59e0b' }} />
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                <span style={{ marginLeft: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  studyflow.ai/dashboard
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.75rem',
                  color: 'var(--primary)',
                  fontWeight: 600,
                  backgroundColor: 'var(--primary-light)',
                  padding: '3px 10px',
                  borderRadius: 'var(--radius-full)',
                }}
              >
                <Sparkles size={13} /> Live Preview
              </div>
            </div>

            {/* Mock Dashboard Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.25rem' }}>
              <div style={{ padding: '1rem', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Productivity Score</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>78%</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--accent-emerald)' }}>+12% better than last week</div>
              </div>
              <div style={{ padding: '1rem', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tasks Completed</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>18 / 24</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>6 remaining today</div>
              </div>
              <div style={{ padding: '1rem', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Study Hours</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>44.5 hrs</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)' }}>Target: 3 hrs/day</div>
              </div>
              <div style={{ padding: '1rem', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Current Streak</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-amber)' }}>3 Days 🔥</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Best: 7 days</div>
              </div>
            </div>

            {/* Mock AI Recommendation Banner */}
            <div
              style={{
                padding: '1.25rem',
                borderRadius: 'var(--radius-lg)',
                background: 'var(--ai-glow-gradient)',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--primary) 0%, #06b6d4 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                  }}
                >
                  <Sparkles size={20} />
                </div>
                <div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>StudyFlow AI Recommendation</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    "Based on your placement goals, React Custom Hooks and SQL Window Functions are highest priority today."
                  </div>
                </div>
              </div>
              <Button variant="primary" size="sm">
                Generate Plan
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Sections */}
      <section id="features" style={{ maxWidth: '1200px', margin: '6rem auto', padding: '0 1.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 700, letterSpacing: '-0.025em', marginBottom: '0.75rem' }}>
            Built for Serious Technical Learners
          </h2>
          <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
            Everything you need to master complex subjects and land your dream role.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
          {/* Card 1: Smart Planning */}
          <div className="glass-panel" style={{ padding: '2rem 1.75rem' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'rgba(99, 102, 241, 0.15)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem',
              }}
            >
              <Target size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>Smart Planning</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Turn abstract learning goals into actionable, time-blocked study schedules tailored to your available daily hours.
            </p>
          </div>

          {/* Card 2: Focused Productivity */}
          <div className="glass-panel" style={{ padding: '2rem 1.75rem' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                color: 'var(--accent-emerald)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem',
              }}
            >
              <CheckCircle2 size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>Focused Productivity</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Manage study tasks, priority tags, weekly session timelines, and subject checklists without clutter or cognitive overhead.
            </p>
          </div>

          {/* Card 3: AI Learning Assistant */}
          <div className="glass-panel" style={{ padding: '2rem 1.75rem' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'rgba(6, 182, 212, 0.15)',
                color: 'var(--accent-cyan)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem',
              }}
            >
              <Bot size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>AI Learning Assistant</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Get instant, pedagogical explanations for complex hooks, query optimization, and interview coding patterns.
            </p>
          </div>

          {/* Card 4: Progress Insights */}
          <div className="glass-panel" style={{ padding: '2rem 1.75rem' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'rgba(245, 158, 11, 0.15)',
                color: 'var(--accent-amber)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem',
              }}
            >
              <BarChart3 size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>Progress Insights</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Understand your consistency with real analytics: weekly study hours, subject mastery rates, and completion streaks.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Footer Banner */}
      <section style={{ maxWidth: '1100px', margin: '4rem auto 6rem', padding: '0 1.5rem' }}>
        <div
          style={{
            borderRadius: 'var(--radius-2xl)',
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(6, 182, 212, 0.15) 100%)',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            padding: '3.5rem 2rem',
            textAlign: 'center',
          }}
        >
          <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.75rem' }}>
            Ready to accelerate your technical learning?
          </h2>
          <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', maxWidth: '540px', margin: '0 auto 2rem' }}>
            Join StudyFlow AI today and organize your study schedule with intelligent guidance.
          </p>
          <Button variant="primary" size="lg" onClick={() => navigate('/register')}>
            Create Free Account
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          borderTop: '1px solid var(--border-subtle)',
          padding: '2.5rem 1.5rem',
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.85rem',
          color: 'var(--text-muted)',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>© 2026 StudyFlow AI. Built with React, Node.js & Google Gemini.</div>
        <div style={{ display: 'flex', gap: '1.5rem' }}>
          <Link to="/login">Sign In</Link>
          <Link to="/register">Register</Link>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
