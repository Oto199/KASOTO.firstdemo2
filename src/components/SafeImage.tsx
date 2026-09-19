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
  jojo: '/images/jojo_banner_1789475567841.jpg',
  jjk: '/images/jjk_banner_1789475504626.png',
  hxh: '/images/hxh_banner_1789475538945.jpg',
  onepiece: '/images/onepiece_banner_1789475552696.jpg',
  naruto: '/images/naruto_banner_1789475524340.jpg',
  demonslayer: '/images/franchises/demonslayer_banner.jpg',
  deathnote: '/images/franchises/deathnote_banner.jpg',
  dandadan: '/images/franchises/dandadan_banner.jpg',
  chainsawman: '/images/franchises/chainsawman_banner.jpg',
};

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  animeSeries = 'jjk',
  characterName,
  className = '',
  ...props
}) => {
  const [hasError, setHasError] = useState(false);

  // When src changes (e.g. user updates photo in admin), immediately reset error state
  useEffect(() => {
    setHasError(false);
  }, [src]);

  const franchise = FRANCHISES[animeSeries];

  // If src is invalid or failed to load, show sleek character-specific cyber card
  if (!src || src.trim() === '' || hasError || src.includes('1579783902614')) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800/80 p-4 text-center select-none relative overflow-hidden ${className}`}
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
          {characterName ? characterName.slice(0, 2).toUpperCase() : (alt ? alt.slice(0, 2).toUpperCase() : 'KT')}
        </div>
        <div className="text-xs font-bold text-white tracking-wide truncate max-w-full px-2">
          {characterName || alt || 'Kasoto Collectible'}
        </div>
        <div className="text-[10px] font-mono text-cyan-400 mt-0.5 uppercase">
          {franchise ? (franchise.titleEn || animeSeries) : animeSeries} • Mini Figure
        </div>
      </div>
    );
  }

  return (
    <img
      key={src}
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => {
        setHasError(true);
      }}
      {...props}
    />
  );
};
