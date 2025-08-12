import React from 'react';

type IconProps = React.SVGProps<SVGSVGElement> & { className?: string };

export const StrengthIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} {...props}>
    {/* Dumbbell with energy aura */}
    <circle cx="12" cy="12" r="9" strokeWidth="1" opacity="0.25" />
    <rect x="3" y="10" width="5" height="4" rx="1" strokeWidth="1.6" />
    <rect x="16" y="10" width="5" height="4" rx="1" strokeWidth="1.6" />
    <rect x="8" y="11" width="8" height="2" rx="1" strokeWidth="1.6" />
    <path d="M7 9l2 2M7 15l2-2M15 11l2-2M15 13l2 2" strokeWidth="1.2" opacity="0.6" />
  </svg>
);

export const IntelligenceIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} {...props}>
    {/* Brain with neural connections */}
    <path d="M9 4a3 3 0 00-3 3v1a3 3 0 00-2 2.83V12a3 3 0 002 2.83V16a3 3 0 003 3" strokeWidth="1.6" />
    <path d="M15 4a3 3 0 013 3v1a3 3 0 012 2.83V12a3 3 0 01-2 2.83V16a3 3 0 01-3 3" strokeWidth="1.6" />
    <circle cx="9" cy="9" r="1" />
    <circle cx="12" cy="12" r="1" />
    <circle cx="15" cy="9" r="1" />
    <path d="M9 9l3 3 3-3" strokeWidth="1" />
  </svg>
);

export const IncomeIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} {...props}>
    {/* Coin stack with dollar sign */}
    <ellipse cx="12" cy="6" rx="6" ry="3" strokeWidth="1.6" />
    <path d="M6 6v6c0 1.66 2.69 3 6 3s6-1.34 6-3V6" strokeWidth="1.6" />
    <path d="M12 9c3.31 0 6-1.34 6-3" strokeWidth="1.2" opacity="0.5" />
    <path d="M10 12c0-1 1-2 2-2s2 .9 2 2-1 2-2 2-2-.9-2-2z" strokeWidth="1.2" />
    <path d="M12 10v4M10.5 11h3" strokeWidth="1.2" />
  </svg>
);

export const ContentCreationIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} {...props}>
    {/* Camera with creative elements */}
    <rect x="3" y="7" width="18" height="12" rx="2" strokeWidth="1.6" />
    <circle cx="12" cy="13" r="4" strokeWidth="1.6" />
    <path d="M7 7l2-2h6l2 2" strokeWidth="1.2" />
    <path d="M4 10h3M17 10h3" strokeWidth="1.2" opacity="0.6" />
    <path d="M5 19l2-2M17 19l2-2" strokeWidth="1.2" opacity="0.6" />
  </svg>
);

export const DisciplineIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} {...props}>
    {/* Stopwatch/Clock with focus rings */}
    <circle cx="12" cy="13" r="7" strokeWidth="1.6" />
    <path d="M12 13l3-2M10 3h4" strokeWidth="1.6" />
    <circle cx="12" cy="13" r="3" strokeWidth="1.2" opacity="0.6" />
    <path d="M7 6l-2-2M19 6l2-2" strokeWidth="1.2" opacity="0.6" />
  </svg>
);

export const ICON_MAP = {
  StrengthIcon,
  IntelligenceIcon,
  IncomeIcon,
  ContentCreationIcon,
  DisciplineIcon,
};