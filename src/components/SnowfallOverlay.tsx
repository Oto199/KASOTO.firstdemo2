import React from 'react';

interface SnowflakeSpec {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  drift: string;
}

// Deterministic lightweight snowflake specs — pure CSS GPU animation, zero JS loop
const SNOWFLAKES: SnowflakeSpec[] = [
  { id: 1, left: '3%', size: 6, duration: '13s', delay: '-2s', opacity: 0.45, drift: '18px' },
  { id: 2, left: '8%', size: 9, duration: '17s', delay: '-7s', opacity: 0.35, drift: '-22px' },
  { id: 3, left: '14%', size: 5, duration: '11s', delay: '-4s', opacity: 0.5, drift: '14px' },
  { id: 4, left: '20%', size: 8, duration: '15s', delay: '-11s', opacity: 0.3, drift: '-16px' },
  { id: 5, left: '26%', size: 6, duration: '14s', delay: '-1s', opacity: 0.4, drift: '20px' },
  { id: 6, left: '33%', size: 10, duration: '19s', delay: '-9s', opacity: 0.28, drift: '-25px' },
  { id: 7, left: '39%', size: 5, duration: '12s', delay: '-5s', opacity: 0.45, drift: '12px' },
  { id: 8, left: '45%', size: 7, duration: '16s', delay: '-13s', opacity: 0.35, drift: '-18px' },
  { id: 9, left: '52%', size: 6, duration: '13s', delay: '-3s', opacity: 0.42, drift: '22px' },
  { id: 10, left: '58%', size: 9, duration: '18s', delay: '-8s', opacity: 0.3, drift: '-20px' },
  { id: 11, left: '64%', size: 5, duration: '12s', delay: '-6s', opacity: 0.48, drift: '15px' },
  { id: 12, left: '70%', size: 8, duration: '16s', delay: '-10s', opacity: 0.32, drift: '-14px' },
  { id: 13, left: '76%', size: 6, duration: '14s', delay: '-2s', opacity: 0.4, drift: '19px' },
  { id: 14, left: '82%', size: 10, duration: '20s', delay: '-14s', opacity: 0.26, drift: '-24px' },
  { id: 15, left: '88%', size: 5, duration: '11s', delay: '-4s', opacity: 0.46, drift: '14px' },
  { id: 16, left: '94%', size: 7, duration: '15s', delay: '-7s', opacity: 0.36, drift: '-18px' },
  { id: 17, left: '11%', size: 4, duration: '10s', delay: '-9s', opacity: 0.4, drift: '10px' },
  { id: 18, left: '48%', size: 4, duration: '11s', delay: '-5s', opacity: 0.38, drift: '-12px' },
  { id: 19, left: '73%', size: 4, duration: '10s', delay: '-1s', opacity: 0.42, drift: '11px' },
  { id: 20, left: '97%', size: 5, duration: '13s', delay: '-8s', opacity: 0.35, drift: '-15px' },
];

export const SnowfallOverlay: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden select-none"
    >
      {SNOWFLAKES.map((flake) => (
        <span
          key={flake.id}
          className="holiday-snowflake"
          style={
            {
              left: flake.left,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              opacity: flake.opacity,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
              '--snow-drift': flake.drift,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
