import React from 'react';

interface KasotoLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'compact' | 'icon';
  showSubtitle?: boolean;
  textColor?: 'dark' | 'light';
}

export const KasotoLogo: React.FC<KasotoLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'compact',
  showSubtitle = true,
  textColor = 'dark',
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-9 h-9 sm:w-10 sm:h-10',
    lg: 'w-12 h-12',
    xl: 'w-20 h-20',
  };

  const circleLogo = (
    <div className="relative shrink-0">
      {/* Subtle Holiday Hat Accent */}
      <svg
        viewBox="0 0 36 24"
        className="absolute -top-2 -right-1.5 w-5 h-3.5 z-10 pointer-events-none rotate-12"
        aria-hidden="true"
      >
        <path
          d="M4 19 C8 5, 22 2, 31 11 C25 11, 22 15, 23 19 Z"
          fill="#b91c34"
        />
        <rect x="2" y="17" width="23" height="5" rx="2.5" fill="#ffffff" stroke="#e2e8f0" strokeWidth="0.8" />
        <circle cx="31.5" cy="11.5" r="3" fill="#ffffff" stroke="#e2e8f0" strokeWidth="0.8" />
      </svg>
      <div
        className={`relative ${sizeClasses[size]} rounded-full overflow-hidden border border-slate-200 transition-transform duration-200 group-hover:scale-105 bg-slate-900`}
      >
        <img
          src="/kasoto-logo.png"
          alt="Kasoto"
          referrerPolicy="no-referrer"
          onError={(e) => {
            const target = e.currentTarget;
            if (!target.src.endsWith('/images/kasoto-logo.jpg')) {
              target.src = '/images/kasoto-logo.jpg';
            }
          }}
          className="w-full h-full object-cover object-center"
        />
      </div>
    </div>
  );

  if (variant === 'icon') {
    return (
      <div className={`relative inline-flex items-center justify-center ${className}`}>
        {circleLogo}
      </div>
    );
  }

  const isLightText = textColor === 'light';

  return (
    <div className={`flex items-center gap-2.5 group ${className}`}>
      {circleLogo}

      {showSubtitle && (
        <span
          className={`text-lg sm:text-xl font-extrabold tracking-tight font-brand leading-none whitespace-nowrap ${
            isLightText ? 'text-white' : 'text-slate-950'
          }`}
        >
          KASOTO
        </span>
      )}
    </div>
  );
};
