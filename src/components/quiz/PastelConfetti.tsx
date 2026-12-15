'use client';

import { useEffect, useState, type CSSProperties } from 'react';

interface ConfettiPiece {
  left: string;
  delay: string;
  duration: string;
  driftX: string;
  sizeClass: string;
  colorClass: string;
}

const CONFETTI_PIECES: ConfettiPiece[] = [
  { left: '6%', delay: '0ms', duration: '2400ms', driftX: '18px', sizeClass: 'h-3 w-2 rounded-xs', colorClass: 'bg-dusty-rose' },
  { left: '12%', delay: '140ms', duration: '2700ms', driftX: '-22px', sizeClass: 'h-2.5 w-2.5 rounded-full', colorClass: 'bg-lavender' },
  { left: '18%', delay: '60ms', duration: '2500ms', driftX: '24px', sizeClass: 'h-3.5 w-2 rounded-xs', colorClass: 'bg-cream' },
  { left: '24%', delay: '220ms', duration: '2800ms', driftX: '-16px', sizeClass: 'h-2.5 w-2.5 rounded-full', colorClass: 'bg-baby-blue' },
  { left: '31%', delay: '90ms', duration: '2600ms', driftX: '20px', sizeClass: 'h-3 w-2 rounded-xs', colorClass: 'bg-sage' },
  { left: '38%', delay: '180ms', duration: '2450ms', driftX: '-26px', sizeClass: 'h-2.5 w-2.5 rounded-full', colorClass: 'bg-blush' },
  { left: '44%', delay: '30ms', duration: '2750ms', driftX: '14px', sizeClass: 'h-3.5 w-2 rounded-xs', colorClass: 'bg-dusty-rose' },
  { left: '51%', delay: '250ms', duration: '2550ms', driftX: '-18px', sizeClass: 'h-2.5 w-2.5 rounded-full', colorClass: 'bg-cream' },
  { left: '58%', delay: '110ms', duration: '2850ms', driftX: '22px', sizeClass: 'h-3 w-2 rounded-xs', colorClass: 'bg-lavender' },
  { left: '64%', delay: '40ms', duration: '2400ms', driftX: '-20px', sizeClass: 'h-2.5 w-2.5 rounded-full', colorClass: 'bg-sage' },
  { left: '71%', delay: '200ms', duration: '2650ms', driftX: '16px', sizeClass: 'h-3.5 w-2 rounded-xs', colorClass: 'bg-baby-blue' },
  { left: '77%', delay: '80ms', duration: '2500ms', driftX: '-24px', sizeClass: 'h-2.5 w-2.5 rounded-full', colorClass: 'bg-dusty-rose' },
  { left: '84%', delay: '160ms', duration: '2750ms', driftX: '18px', sizeClass: 'h-3 w-2 rounded-xs', colorClass: 'bg-blush' },
  { left: '90%', delay: '50ms', duration: '2600ms', driftX: '-15px', sizeClass: 'h-2.5 w-2.5 rounded-full', colorClass: 'bg-cream' },
  { left: '95%', delay: '240ms', duration: '2800ms', driftX: '-22px', sizeClass: 'h-3 w-2 rounded-xs', colorClass: 'bg-lavender' },
  { left: '15%', delay: '320ms', duration: '2700ms', driftX: '12px', sizeClass: 'h-2.5 w-2.5 rounded-full', colorClass: 'bg-sage' },
  { left: '47%', delay: '360ms', duration: '2650ms', driftX: '24px', sizeClass: 'h-3 w-2 rounded-xs', colorClass: 'bg-baby-blue' },
  { left: '74%', delay: '300ms', duration: '2750ms', driftX: '-14px', sizeClass: 'h-2.5 w-2.5 rounded-full', colorClass: 'bg-blush' },
];

export function PastelConfetti({ active }: { active: boolean }) {
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => {
      setFinished(true);
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [active]);

  if (!active || finished) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden motion-reduce:hidden"
    >
      {CONFETTI_PIECES.map((piece, idx) => (
        <span
          key={idx}
          style={
            {
              left: piece.left,
              top: '-16px',
              animationDelay: piece.delay,
              animationDuration: piece.duration,
              '--confetti-x': piece.driftX,
            } as CSSProperties
          }
          className={`pastel-confetti-piece absolute border border-soft-white/60 shadow-2xs ${piece.sizeClass} ${piece.colorClass}`}
        />
      ))}
    </div>
  );
}