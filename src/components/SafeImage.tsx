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

function normalizeImgSrc(raw: string | undefined): string {
  if (!raw) return '';
  let s = raw.trim();
  // Strip Windows backslashes or src/assets/images prefixes
  s = s.replace(/^[\\/]?(src[\\/]assets[\\/]images[\\/])/i, '/images/');
  s = s.replace(/\\/g, '/');
  if (
    !s.startsWith('http') &&
    !s.startsWith('data:') &&
    !s.startsWith('/') &&
    (s.endsWith('.jpg') || s.endsWith('.png') || s.endsWith('.webp'))
  ) {
    s = '/images/' + s;
  }
  return s;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  animeSeries = 'jjk',
  characterName,
  className = '',
  ...props
}) => {
  const normalizedSrc = normalizeImgSrc(src);
  const [currentSrc, setCurrentSrc] = useState(normalizedSrc);
  const [hasFatalError, setHasFatalError] = useState(false);

  // When src prop changes, reset to new normalized src
  useEffect(() => {
    const updated = normalizeImgSrc(src);
    setCurrentSrc(updated);
    setHasFatalError(false);
  }, [src]);

  const franchise = FRANCHISES[animeSeries];
  const seriesFallback = FALLBACK_SERIES_IMAGES[animeSeries] || FALLBACK_SERIES_IMAGES.jjk;

  const handleError = () => {
    // If primary failed and we have not tried the series fallback yet, try series fallback
    if (currentSrc !== seriesFallback) {
      setCurrentSrc(seriesFallback);
    } else {
      setHasFatalError(true);
    }
  };

  // If no src or fatal error, show sleek character-specific cyber card
  if (!currentSrc || currentSrc.trim() === '' || hasFatalError || currentSrc.includes('1579783902614')) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-slate-100 border border-slate-300 p-4 text-center select-none relative overflow-hidden ${className}`}
      >
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle at center, ${franchise?.badgeColor || '#e11d48'} 0%, transparent 70%)`,
          }}
        />
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl mb-2 shadow-md border border-black/25 text-white"
          style={{ backgroundColor: franchise?.badgeColor || '#e11d48' }}
        >
          {characterName ? characterName.slice(0, 2).toUpperCase() : (alt ? alt.slice(0, 2).toUpperCase() : 'KT')}
        </div>
        <div className="text-xs font-bold text-slate-900 tracking-wide truncate max-w-full px-2">
          {characterName || alt || 'Kasoto Collectible'}
        </div>
        <div className="text-[10px] font-mono text-rose-600 font-bold mt-0.5 uppercase">
          {franchise ? (franchise.titleEn || animeSeries) : animeSeries} • Mini Figure
        </div>
      </div>
    );
  }

  return (
    <img
      key={currentSrc}
      src={currentSrc}
      alt={alt}
      className={className}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={handleError}
      {...props}
    />
  );
};
