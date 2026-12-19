import { useMemo } from 'react';

interface ConfettiBurstProps {
  active: boolean;
  count?: number;
  className?: string;
}

const COLORS = ['#FACC15', '#F97316', '#22C55E', '#0EA5E9', '#EC4899', '#A855F7'];

export function ConfettiBurst({ active, count = 28, className = '' }: ConfettiBurstProps) {
  const pieces = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const left = 8 + ((i * 37) % 84);
      const tx = ((i % 2 === 0 ? 1 : -1) * (24 + ((i * 19) % 110)));
      const ty = 140 + ((i * 29) % 180);
      const rot = (i % 2 === 0 ? 1 : -1) * (260 + ((i * 43) % 420));
      const dur = 1.0 + ((i % 5) * 0.18);
      const delay = (i % 6) * 0.05;
      const color = COLORS[i % COLORS.length];
      const w = 8 + (i % 5);
      const h = i % 3 === 0 ? w : Math.round(w * 0.55);
      return { id: i, left, tx, ty, rot, dur, delay, color, w, h };
    });
  }, [count]);

  if (!active) return null;

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden z-30 ${className}`} aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece rounded-xs"
          style={{
            left: `${p.left}%`,
            top: '8%',
            width: `${p.w}px`,
            height: `${p.h}px`,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            ['--tx' as string]: `${p.tx}px`,
            ['--ty' as string]: `${p.ty}px`,
            ['--rot' as string]: `${p.rot}deg`,
            ['--dur' as string]: `${p.dur}s`,
          }}
        />
      ))}
    </div>
  );
}
