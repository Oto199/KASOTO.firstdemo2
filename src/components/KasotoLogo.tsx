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
    <div
      className={`relative shrink-0 ${sizeClasses[size]} rounded-full overflow-hidden border border-rose-400/40 ring-2 ring-[#e11d48]/40 shadow-[0_0_15px_rgba(225,29,72,0.25)] transition-transform duration-300 group-hover:scale-105 bg-slate-900`}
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
            <span className="px-1.5 py-0.5 text-[9px] font-mono font-black bg-[#e11d48] text-white rounded uppercase shadow-sm">
              Tbilisi
            </span>
          </div>
          <span className={`text-[10px] font-mono tracking-wider uppercase mt-0.5 hidden sm:block ${isLightText ? 'text-[#c9a76d]' : 'text-[#9a7836] font-bold'}`}>
            ანიმეს ორბიტა • Collectibles
          </span>
        </div>
      )}
    </div>
  );
};
