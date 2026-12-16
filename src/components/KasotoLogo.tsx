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
  // Dimensions mapping for the circular logo
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10 sm:w-11 sm:h-11',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
  };

  const circleLogo = (
    <div className="relative shrink-0">
      {/* Subtle Festive Santa Hat perched on the circular emblem */}
      <svg
        viewBox="0 0 36 24"
        className="absolute -top-2.5 -right-1.5 w-6 h-4.5 z-10 pointer-events-none drop-shadow-xs rotate-12"
        aria-hidden="true"
      >
        <path
          d="M4 19 C8 5, 22 2, 31 11 C25 11, 22 15, 23 19 Z"
          fill="#c81e3a"
        />
        <rect x="2" y="17" width="23" height="5" rx="2.5" fill="#ffffff" stroke="#e2e8f0" strokeWidth="0.8" />
        <circle cx="31.5" cy="11.5" r="3" fill="#ffffff" stroke="#e2e8f0" strokeWidth="0.8" />
      </svg>
      <div
        className={`relative ${sizeClasses[size]} rounded-full overflow-hidden border border-amber-300/60 ring-2 ring-[#c81e3a]/45 shadow-[0_0_15px_rgba(200,30,58,0.22)] transition-transform duration-300 group-hover:scale-105 bg-slate-900`}
      >
        <img
          src="/kasoto-logo.png"
          alt="Kasoto Logo"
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
    <div className={`flex items-center gap-3 group ${className}`}>
      {/* Exact Circular Logo */}
      {circleLogo}

      {/* Brand Name Text & Subtitle */}
      {showSubtitle && (
        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-1.5">
            <span className={`text-xl sm:text-2xl font-black italic tracking-tighter font-brand leading-none ${isLightText ? 'text-white' : 'text-slate-950'}`}>
              KASOTO
            </span>
            <span className="px-1.5 py-0.5 text-[9px] font-mono font-black bg-[#14532d] text-[#fef08a] rounded uppercase shadow-sm border border-amber-300/30">
              Tbilisi
            </span>
          </div>
          <span className={`text-[10px] font-mono tracking-wider uppercase mt-0.5 hidden sm:block ${isLightText ? 'text-[#fef08a]' : 'text-[#9a7836] font-bold'}`}>
            ანიმეს ორბიტა · Holiday Edition
          </span>
        </div>
      )}
    </div>
  );
};
