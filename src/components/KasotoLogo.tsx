import React from 'react';

interface KasotoLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'compact' | 'icon';
  showSubtitle?: boolean;
}

export const KasotoLogo: React.FC<KasotoLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'compact',
  showSubtitle = true,
}) => {
  // Dimensions mapping for the circular logo
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10 sm:w-11 sm:h-11',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
  };

  const circleLogo = (
    <div
      className={`relative shrink-0 ${sizeClasses[size]} rounded-full overflow-hidden border border-white/20 ring-1 ring-amber-500/30 shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-transform duration-300 group-hover:scale-105`}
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
  );

  if (variant === 'icon') {
    return (
      <div className={`relative inline-flex items-center justify-center ${className}`}>
        {circleLogo}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 group ${className}`}>
      {/* Exact Circular Logo */}
      {circleLogo}

      {/* Brand Name Text & Subtitle */}
      {showSubtitle && (
        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-1.5">
            <span className="text-xl sm:text-2xl font-black italic tracking-tighter text-white font-mono leading-none">
              KASOTO
            </span>
            <span className="px-1.5 py-0.5 text-[9px] font-mono font-black bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 rounded uppercase shadow-sm">
              Tbilisi
            </span>
          </div>
          <span className="text-[10px] font-mono text-amber-300/90 tracking-wider uppercase mt-0.5">
            ანიმეს ორბიტა • Collectibles
          </span>
        </div>
      )}
    </div>
  );
};
