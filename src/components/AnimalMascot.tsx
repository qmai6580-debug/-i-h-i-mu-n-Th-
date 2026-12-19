import { useState } from 'react';
import { getAnimalById } from '../data/animals';
import { Team } from '../types/game';

export type MascotMood = 'idle' | 'hop' | 'celebrate' | 'sad' | 'locked' | 'champion';

interface AnimalMascotProps {
  team: Team;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  mood?: MascotMood;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AnimalMascotProps['size']>, { box: string; emoji: string; badge: string }> = {
  xs: { box: 'w-8 h-8 rounded-xl', emoji: 'text-lg', badge: 'text-xs' },
  sm: { box: 'w-11 h-11 rounded-2xl', emoji: 'text-2xl', badge: 'text-xs' },
  md: { box: 'w-14 h-14 rounded-2xl', emoji: 'text-3xl', badge: 'text-sm' },
  lg: { box: 'w-20 h-20 rounded-3xl', emoji: 'text-5xl', badge: 'text-base' },
  xl: { box: 'w-28 h-28 rounded-[2rem]', emoji: 'text-6xl', badge: 'text-xl' },
};

const MOOD_ANIM: Record<MascotMood, string> = {
  idle: '',
  hop: 'anim-hop',
  celebrate: 'anim-celebrate',
  sad: 'anim-sad',
  locked: 'scale-95 opacity-85',
  champion: 'anim-celebrate',
};

export function AnimalMascot({ team, size = 'md', mood = 'idle', className = '' }: AnimalMascotProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const preset = getAnimalById(team.animalId);
  const s = SIZE_CLASSES[size];

  const showCustomImage = Boolean(team.customImageUrl && !imgFailed);

  return (
    <div
      className={`relative shrink-0 inline-flex items-center justify-center overflow-hidden select-none border-2 shadow-sm transition-transform duration-200 ${s.box} ${MOOD_ANIM[mood]} ${className}`}
      style={{
        backgroundColor: preset.bgColor,
        borderColor: mood === 'celebrate' || mood === 'champion' ? '#22C55E' : mood === 'sad' ? '#EF4444' : preset.borderColor,
      }}
      title={team.customAnimalName || preset.name}
    >
      {showCustomImage ? (
        <img
          src={team.customImageUrl}
          alt={team.customAnimalName || preset.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span className={`${s.emoji} leading-none drop-shadow-sm`} role="img" aria-label={preset.name}>
          {preset.emoji}
        </span>
      )}
      {mood === 'celebrate' && (
        <span className="absolute -top-1 -right-1 text-base anim-star pointer-events-none" aria-hidden="true">
          ⭐
        </span>
      )}
      {mood === 'sad' && (
        <span className="absolute -top-0.5 -right-0.5 text-sm pointer-events-none" aria-hidden="true">
          💧
        </span>
      )}
    </div>
  );
}
