import React from 'react';
import { Menu, Plus, Sparkles, Sun, Moon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import Button from '../ui/Button.jsx';

export const Navbar = ({ onMenuClick, onNewTaskClick }) => {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  return (
    <header
      style={{
        height: '64px',
        backgroundColor: 'var(--navbar-bg)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 2rem',
        position: 'sticky',
        top: 0,
        zIndex: 40,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          onClick={onMenuClick}
          className="btn btn-ghost"
          style={{ padding: '6px' }}
          aria-label="Toggle navigation menu"
        >
          <Menu size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Goal:
          </span>
          <span
            style={{
              fontSize: '0.8rem',
              padding: '2px 8px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--primary)',
              fontWeight: 500,
            }}
          >
            {user?.goal || 'Placement preparation'}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Button
          variant="secondary"
          size="sm"
          icon={Sparkles}
          onClick={() => navigate('/ai-planner')}
          style={{
            borderColor: 'rgba(99, 102, 241, 0.4)',
            color: 'var(--primary)',
          }}
        >
          AI Study Plan
        </Button>

        {onNewTaskClick && (
          <Button variant="primary" size="sm" icon={Plus} onClick={onNewTaskClick}>
            Add Task
          </Button>
        )}

        <button
          onClick={toggleTheme}
          className="btn btn-ghost"
          style={{ padding: '8px', borderRadius: 'var(--radius-md)' }}
          title={`Switch to ${isDark ? 'Light' : 'Dark'} mode`}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
