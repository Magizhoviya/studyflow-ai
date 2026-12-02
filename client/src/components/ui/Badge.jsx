import React from 'react';

export const Badge = ({
  children,
  variant = 'default', // 'low' | 'medium' | 'high' | 'urgent' | 'primary' | 'neutral'
  className = '',
  style = {},
}) => {
  let badgeClass = 'badge';
  if (['low', 'medium', 'high', 'urgent'].includes(variant?.toLowerCase())) {
    badgeClass += ` badge-${variant.toLowerCase()}`;
  } else if (variant === 'primary') {
    badgeClass += ' badge-primary';
  }

  return (
    <span className={`${badgeClass} ${className}`} style={style}>
      {children}
    </span>
  );
};

export default Badge;
