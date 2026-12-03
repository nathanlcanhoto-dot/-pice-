import React from 'react';

const PARTICLES = [
  { left: '6%', size: 3, duration: '16s', delay: '0s', opacity: 0.22 },
  { left: '14%', size: 4, duration: '21s', delay: '-4s', opacity: 0.16 },
  { left: '22%', size: 2.5, duration: '18s', delay: '-9s', opacity: 0.25 },
  { left: '31%', size: 3.5, duration: '24s', delay: '-2s', opacity: 0.18 },
  { left: '40%', size: 2.5, duration: '17s', delay: '-11s', opacity: 0.24 },
  { left: '49%', size: 4, duration: '22s', delay: '-6s', opacity: 0.14 },
  { left: '58%', size: 3, duration: '19s', delay: '-14s', opacity: 0.2 },
  { left: '67%', size: 2.5, duration: '15s', delay: '-3s', opacity: 0.26 },
  { left: '76%', size: 3.5, duration: '23s', delay: '-8s', opacity: 0.16 },
  { left: '84%', size: 3, duration: '18s', delay: '-12s', opacity: 0.22 },
  { left: '92%', size: 4, duration: '20s', delay: '-5s', opacity: 0.15 },
];

export const AmbientParticles: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="apice-particle"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: p.opacity,
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
};
