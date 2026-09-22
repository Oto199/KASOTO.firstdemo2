import React, { useRef, useEffect, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import './AccordionGallery.css';

export interface AccordionGalleryItem {
  image: string;
  label?: string;
  link?: string;
  alt?: string;
  badge?: string;
  subtitle?: string;
  id?: string;
  onSelect?: () => void;
}

export interface AccordionGalleryProps {
  items?: AccordionGalleryItem[];
  defaultIndex?: number;
  accentColor?: string;
  overlayColor?: string;
  textColor?: string;
  height?: number;
  gap?: number;
  radius?: number;
  expandRatio?: number;
  orientation?: 'horizontal' | 'vertical';
  duration?: number;
  ease?: string;
  parallax?: number;
  tilt?: number;
  stagger?: number;
  trigger?: 'hover' | 'click';
  showLabels?: boolean;
  grayscale?: boolean;
  className?: string;
  onItemSelect?: (item: AccordionGalleryItem, index: number) => void;
}

const DEFAULT_ITEMS: AccordionGalleryItem[] = [
  { image: 'https://picsum.photos/id/1015/900/1200', label: 'Canyon', link: '#' },
  { image: 'https://picsum.photos/id/1018/900/1200', label: 'Ridgeline', link: '#' },
  { image: 'https://picsum.photos/id/1039/900/1200', label: 'Falls', link: '#' },
  { image: 'https://picsum.photos/id/1043/900/1200', label: 'Harbour', link: '#' },
  { image: 'https://picsum.photos/id/1044/900/1200', label: 'Skyline', link: '#' }
];

export const AccordionGallery: React.FC<AccordionGalleryProps> = ({
  items = DEFAULT_ITEMS,
  defaultIndex = 2,
  accentColor = '#e11d48',
  overlayColor = '#ffffff',
  textColor = '#0f172a',
  height = 460,
  gap = 10,
  radius = 16,
  expandRatio = 0.52,
  orientation = 'horizontal',
  duration = 0.6,
  ease = 'power3.out',
  parallax = 0.5,
  tilt = 8,
  stagger = 0.06,
  trigger = 'hover',
  showLabels = true,
  grayscale = true,
  className = '',
  onItemSelect
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLElement | null)[]>([]);
  const mediaRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const textRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const firstRunRef = useRef(true);
  const mediaSizeRef = useRef(320);

  const count = items.length;
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 640 : false));
  const vertical = orientation === 'vertical' || isMobile;
  const [active, setActive] = useState(Math.min(Math.max(defaultIndex, 0), Math.max(0, count - 1)));

  // Listen for screen size changes to switch orientation and layout seamlessly
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 640;
      setIsMobile(mobile);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const prefersReduced =
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

  const applyLayout = useCallback(
    (animate: boolean) => {
      const panels = panelRefs.current;
      if (!panels.length) return;

      const effectiveExpandRatio = isMobile ? 0.42 : expandRatio;
      const r = Math.min(Math.max(effectiveExpandRatio, 0.2), 0.9);
      const grow = count > 1 ? (r * (count - 1)) / (1 - r) : 1;
      const mediaSize = mediaSizeRef.current;

      tlRef.current?.kill();
      const dur = animate && !prefersReduced ? duration : 0;
      const tl = gsap.timeline();

      panels.forEach((panel, i) => {
        if (!panel) return;
        const isActive = i === active;
        const media = mediaRefs.current[i];
        const bar = barRefs.current[i];
        const text = textRefs.current[i];

        const rot = isMobile ? 0 : isActive ? 0 : i < active ? tilt : -tilt;
        const rotProp = isMobile ? {} : vertical ? { rotateX: -rot } : { rotateY: rot };

        tl.to(panel, { flexGrow: isActive ? grow : 1, ...rotProp, duration: dur, ease }, 0);

        if (media) {
          const drift = Math.max(-1.5, Math.min(1.5, active - i));
          const shift = drift * parallax * mediaSize * 0.06;
          const gray = grayscale ? (isActive ? 0 : 1) : 0;
          tl.to(
            media,
            {
              xPercent: -50,
              yPercent: -50,
              x: vertical ? 0 : isActive ? 0 : shift,
              y: vertical ? (isActive ? 0 : shift) : 0,
              '--ag-gray': gray,
              '--ag-dim': isActive ? 0 : 0.18,
              duration: dur,
              ease
            },
            0
          );
        }

        if (showLabels && bar && text) {
          if (isActive) {
            tl.to([bar, text], { opacity: 1, x: 0, duration: dur, ease, stagger: prefersReduced ? 0 : stagger }, 0);
          } else {
            tl.to([bar, text], { opacity: isMobile ? 0.7 : 0, x: isMobile ? 0 : -14, duration: dur * 0.6, ease }, 0);
          }
        }
      });

      tlRef.current = tl;
    },
    [
      active,
      count,
      expandRatio,
      duration,
      ease,
      vertical,
      isMobile,
      tilt,
      parallax,
      grayscale,
      showLabels,
      stagger,
      prefersReduced
    ]
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const total = vertical ? rect.height : rect.width;
      const usable = Math.max(total - gap * (count - 1), 120);
      const effectiveExpandRatio = isMobile ? 0.42 : expandRatio;
      const size = Math.max(140, usable * Math.min(Math.max(effectiveExpandRatio, 0.2), 0.9) * 1.22);
      mediaSizeRef.current = size;
      el.style.setProperty('--ag-media-size', `${size}px`);
      applyLayout(!firstRunRef.current);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [applyLayout, gap, count, expandRatio, vertical, isMobile]);

  useEffect(() => {
    applyLayout(!firstRunRef.current);
    firstRunRef.current = false;
  }, [applyLayout]);

  useEffect(
    () => () => {
      tlRef.current?.kill();
    },
    []
  );

  const handleEnter = (i: number) => {
    if (trigger === 'hover') setActive(i);
  };

  const handleClick = (i: number, e: React.MouseEvent) => {
    if (i !== active) {
      e.preventDefault();
      setActive(i);
    } else {
      // If already active and clicked, trigger selection callback
      if (items[i]?.onSelect) {
        items[i].onSelect!();
      } else if (onItemSelect) {
        onItemSelect(items[i], i);
      }
    }
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i + 1) % count);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i - 1 + count) % count);
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (items[i]?.onSelect) {
        e.preventDefault();
        items[i].onSelect!();
      } else if (onItemSelect) {
        e.preventDefault();
        onItemSelect(items[i], i);
      }
    }
  };

  if (isMobile) {
    return (
      <div className={`w-full grid grid-cols-2 gap-3.5 ${className}`}>
        {items.map((item, i) => {
          return (
            <div
              key={item.id || i}
              onClick={(e) => {
                handleClick(i, e);
              }}
              className="group relative h-44 rounded-2xl overflow-hidden border border-slate-300 active:border-rose-600 shadow-xs active:shadow-md flex flex-col justify-between p-3.5 bg-slate-950 cursor-pointer transition-all active:scale-[0.98] select-none"
            >
              {/* Cover Banner Image with Rich Contrast */}
              <div className="absolute inset-0 z-0 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.alt || item.label || ''}
                  className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105 opacity-85"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-slate-950/20" />
              </div>

              {/* Top Badges */}
              <div className="relative z-10 flex items-center justify-between gap-1.5">
                <span className="px-2 py-0.5 rounded-md bg-white/95 text-slate-950 text-[10px] font-mono font-black shadow-xs">
                  0{i + 1}
                </span>
                {item.badge && (
                  <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[9px] font-mono font-bold uppercase tracking-wider shadow-xs line-clamp-1">
                    {item.badge}
                  </span>
                )}
              </div>

              {/* Bottom Franchise Details & Direct Tap Arrow */}
              <div className="relative z-10 space-y-0.5">
                {item.subtitle && (
                  <div className="text-[10px] font-mono text-rose-300 font-bold uppercase tracking-wider line-clamp-1">
                    {item.subtitle}
                  </div>
                )}
                <div className="flex items-center justify-between gap-1">
                  <h3 className="text-sm font-black text-white font-brand tracking-tight line-clamp-1">
                    {item.label}
                  </h3>
                  <span className="w-6 h-6 rounded-full bg-white/25 text-white flex items-center justify-center text-xs group-hover:bg-rose-600 transition-colors shrink-0 shadow-xs">
                    →
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={`accordion-gallery${vertical ? ' accordion-gallery--vertical' : ''}${className ? ` ${className}` : ''}`}
      style={
        {
          '--ag-accent': accentColor,
          '--ag-overlay': overlayColor,
          '--ag-text': textColor,
          '--ag-gap': `${gap}px`,
          '--ag-radius': `${radius}px`,
          height: vertical ? `${Math.round(height * 1.6)}px` : `${height}px`
        } as React.CSSProperties
      }
      role="list"
      aria-label="Anime Universe Accordion Gallery"
    >
      {items.map((item, i) => {
        const isActive = i === active;
        const Tag = item.link ? 'a' : 'div';
        return (
          <Tag
            key={item.id || i}
            ref={(el: HTMLElement | null) => {
              panelRefs.current[i] = el;
            }}
            className={`ag-panel${isActive ? ' ag-panel--active' : ''}`}
            style={{ borderRadius: `${radius}px` }}
            href={item.link || undefined}
            onClick={e => handleClick(i, e)}
            onMouseEnter={() => handleEnter(i)}
            onFocus={() => setActive(i)}
            onKeyDown={e => handleKeyDown(i, e)}
            role="listitem"
            tabIndex={0}
            aria-current={isActive ? 'true' : undefined}
            aria-label={item.label}
          >
            <span className="ag-panel__frame">
              <span
                className="ag-panel__media"
                ref={(el: HTMLSpanElement | null) => {
                  mediaRefs.current[i] = el;
                }}
              >
                <img
                  src={item.image}
                  alt={item.alt || item.label || ''}
                  draggable="false"
                  referrerPolicy="no-referrer"
                />
              </span>
              <span className="ag-panel__overlay" aria-hidden="true" />
            </span>

            {/* Custom Top Badges for Anime Universe identification */}
            <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex items-center justify-between pointer-events-none">
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-300 text-[10px] font-mono font-black text-slate-900 shadow-xs">
                0{i + 1}
              </span>
              {item.badge && (
                <span className="px-2.5 py-1 rounded-md bg-gradient-to-r from-rose-600 to-[#e11d48] text-white text-[10px] font-mono font-black shadow-md uppercase">
                  {item.badge}
                </span>
              )}
            </div>

            {showLabels && (
              <span className="ag-panel__label" aria-hidden="true">
                <span
                  className="ag-panel__bar"
                  ref={(el: HTMLSpanElement | null) => {
                    barRefs.current[i] = el;
                  }}
                />
                <div className="flex flex-col min-w-0 flex-1">
                  {item.subtitle && (
                    <span className="text-[11px] font-mono text-rose-300 tracking-wider font-semibold uppercase">
                      {item.subtitle}
                    </span>
                  )}
                  <span
                    className="ag-panel__text font-brand"
                    ref={(el: HTMLSpanElement | null) => {
                      textRefs.current[i] = el;
                    }}
                  >
                    {item.label}
                  </span>
                </div>
                {/* Mobile direct navigation arrow button */}
                {isActive && (
                  <span className="sm:hidden px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-[#e11d48] text-white text-xs font-mono font-black flex items-center gap-1 shadow-md shrink-0">
                    <span>ნახვა</span>
                    <span>→</span>
                  </span>
                )}
              </span>
            )}
          </Tag>
        );
      })}
    </div>
  );
};

export default AccordionGallery;
