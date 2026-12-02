import React from 'react';
import { Sparkles } from 'lucide-react';

export const LoadingSpinner = ({
  message = 'Loading...',
  isAI = false,
  size = 'md',
  className = '',
}) => {
  return (
    <div
      className={className}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3rem 1.5rem',
        gap: '1rem',
        textAlign: 'center',
      }}
    >
      {isAI ? (
        <div style={{ position: 'relative', display: 'inline-flex' }}>
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary) 0%, #06b6d4 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              animation: 'pulseGlow 1.8s infinite',
              color: '#ffffff',
            }}
          >
            <Sparkles size={24} />
          </div>
        </div>
      ) : (
        <div
          style={{
            width: size === 'sm' ? '24px' : size === 'lg' ? '48px' : '36px',
            height: size === 'sm' ? '24px' : size === 'lg' ? '48px' : '36px',
            border: '3px solid var(--border-default)',
            borderTopColor: 'var(--primary)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }}
        />
      )}

      {message && (
        <p
          style={{
            fontSize: '0.9rem',
            fontWeight: 500,
            color: isAI ? 'var(--primary)' : 'var(--text-secondary)',
          }}
        >
          {message}
        </p>
      )}
    </div>
  );
};

export default LoadingSpinner;
