import React from 'react';

export const StatCard = ({
  title,
  value,
  subtitle,
  trend,
  trendPositive = true,
  icon: Icon,
  iconColor = 'var(--primary)',
  iconBg = 'var(--primary-light)',
  className = '',
}) => {
  return (
    <div className={`glass-panel ${className}`} style={{ padding: '1.25rem 1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
          {title}
        </span>
        {Icon && (
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: iconBg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: iconColor,
            }}
          >
            <Icon size={18} />
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.25rem' }}>
        <h3 style={{ fontSize: '1.85rem', fontWeight: 700, letterSpacing: '-0.03em' }}>{value}</h3>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {trend && (
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              color: trendPositive ? 'var(--accent-emerald)' : 'var(--accent-rose)',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            {trend}
          </span>
        )}
        {subtitle && (
          <span style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>{subtitle}</span>
        )}
      </div>
    </div>
  );
};

export default StatCard;
