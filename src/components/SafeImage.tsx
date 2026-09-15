import React, { useState, useEffect } from 'react';
import { AnimeSeries } from '../types';
import { FRANCHISES } from '../data/initialData';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  animeSeries?: AnimeSeries;
  characterName?: string;
  className?: string;
}

const FALLBACK_SERIES_IMAGES: Record<string, string> = {
  jojo: '/images/franchises/jojo_banner.jpg',
  jjk: '/images/franchises/jjk_banner.jpg',
  hxh: '/images/franchises/hxh_banner.jpg',
  onepiece: '/images/franchises/onepiece_banner.jpg',
  naruto: '/images/franchises/naruto_banner.jpg',
};

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  animeSeries = 'jjk',
  characterName,
  className = '',
  ...props
}) => {
  const [errorCount, setErrorCount] = useState(0);

  // When src changes (e.g. user updates photo in admin), immediately reset error state
  useEffect(() => {
    setErrorCount(0);
  }, [src]);

  // Clean initial src: if it refers to broken local path or obsolete 404 unsplash asset
  let currentSrc = src;
  if (
    !currentSrc ||
    currentSrc.startsWith('/images/products/') ||
    currentSrc.trim() === '' ||
    currentSrc.includes('1579783902614')
  ) {
    currentSrc = FALLBACK_SERIES_IMAGES[animeSeries] || FALLBACK_SERIES_IMAGES.jjk;
  }

  const franchise = FRANCHISES[animeSeries];

  if (errorCount >= 2) {
    // Elegant fallback cyber-card SVG avatar if all network sources fail
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 p-4 text-center select-none relative overflow-hidden ${className}`}
      >
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle at center, ${franchise?.badgeColor || '#00e5ff'} 0%, transparent 70%)`,
          }}
        />
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl mb-2 shadow-lg border border-white/20 text-white"
          style={{ backgroundColor: franchise?.badgeColor || '#d946ef' }}
        >
          {characterName ? characterName.slice(0, 2).toUpperCase() : 'KT'}
        </div>
        <div className="text-xs font-bold text-white tracking-wide truncate max-w-full">
          {characterName || alt}
        </div>
        <div className="text-[10px] font-mono text-cyan-400 mt-0.5 uppercase">
          {franchise?.titleEn || animeSeries} • Mini Figure
        </div>
      </div>
    );
  }

  return (
    <img
      key={src}
      src={errorCount === 1 ? FALLBACK_SERIES_IMAGES[animeSeries] || FALLBACK_SERIES_IMAGES.jjk : currentSrc}
      alt={alt}
      className={className}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => {
        setErrorCount((prev) => prev + 1);
      }}
      {...props}
    />
  );
};
