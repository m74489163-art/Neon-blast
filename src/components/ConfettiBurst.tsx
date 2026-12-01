import React, { useMemo } from 'react';
import { generateConfettiParticles } from '../game/confetti';

interface ConfettiBurstProps {
  count?: number;
}

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ count = 44 }) => {
  const particles = useMemo(() => generateConfettiParticles(count), [count]);

  return (
    <div
      data-testid="confetti-burst"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {particles.map((p) => {
        const sizeClass =
          p.shape === 'ribbon'
            ? 'h-3.5 w-1.5 rounded-full'
            : p.shape === 'square'
              ? 'h-2.5 w-2.5 rounded-[3px]'
              : 'h-2 w-3.5 rounded-[3px]';

        return (
          <span
            key={p.id}
            className={`confetti-particle absolute block ${sizeClass}`}
            style={
              {
                left: `${p.originXPercent}%`,
                top: `${p.originYPercent}%`,
                backgroundColor: p.color,
                boxShadow: `0 0 8px ${p.color}88`,
                '--tx': `${p.txPx}px`,
                '--peak-y': `${p.peakYPx}px`,
                '--end-y': `${p.endYPx}px`,
                '--rx': p.rx,
                '--ry': p.ry,
                '--rz': `${p.rzDeg}deg`,
                animationDelay: `${p.delayMs}ms`,
                animationDuration: `${p.durationMs}ms`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
};
