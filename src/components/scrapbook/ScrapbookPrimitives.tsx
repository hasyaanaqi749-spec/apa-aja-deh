import type { ReactNode } from 'react';
import { Heart, Music2, Sparkles, Star, Sun } from 'lucide-react';
import { PaperclipAccent } from '@/components/scrapbook/ScrapbookDoodles';

export type PastelTone = 'blush' | 'lavender' | 'baby-blue' | 'sage' | 'cream';
export type StickerIcon = 'sparkle' | 'heart' | 'star' | 'music' | 'sun';

const TONE_BG: Record<PastelTone, string> = {
  blush: 'bg-blush',
  lavender: 'bg-lavender',
  'baby-blue': 'bg-baby-blue',
  sage: 'bg-sage',
  cream: 'bg-cream',
};

const TAPE_BG: Record<PastelTone, string> = {
  blush: 'bg-blush/90 border-dusty-rose/40',
  lavender: 'bg-lavender/90 border-warm-brown/20',
  'baby-blue': 'bg-baby-blue/90 border-warm-brown/20',
  sage: 'bg-sage/90 border-warm-brown/20',
  cream: 'bg-cream/95 border-warm-brown/20',
};

const STICKER_ICONS: Record<StickerIcon, typeof Sparkles> = {
  sparkle: Sparkles,
  heart: Heart,
  star: Star,
  music: Music2,
  sun: Sun,
};

export function WashiTape({
  tone = 'blush',
  className = '',
}: {
  tone?: PastelTone;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`washi-tape pointer-events-none inline-block h-5 w-24 rounded-xs border transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${TAPE_BG[tone]} ${className}`}
    />
  );
}

export function ScrapbookSticker({
  icon = 'sparkle',
  tone = 'cream',
  label,
  className = '',
}: {
  icon?: StickerIcon;
  tone?: PastelTone;
  label?: string;
  className?: string;
}) {
  const Icon = STICKER_ICONS[icon];
  return (
    <span
      aria-hidden={label ? undefined : true}
      className={`inline-flex items-center gap-1.5 rounded-xl border border-line-soft px-2.5 py-1 text-xs font-semibold text-dark-text shadow-xs transition-transform duration-200 hover:-rotate-3 hover:scale-105 motion-reduce:transition-none motion-reduce:hover:rotate-0 motion-reduce:hover:scale-100 ${TONE_BG[tone]} ${className}`}
    >
      <Icon className="h-3.5 w-3.5 text-dusty-rose shrink-0" aria-hidden="true" />
      {label ? <span>{label}</span> : null}
    </span>
  );
}

export function StickyNoteCard({
  tone = 'cream',
  interactive = false,
  stitched = false,
  clip = 'none',
  children,
  className = '',
}: {
  tone?: PastelTone;
  interactive?: boolean;
  stitched?: boolean;
  clip?: 'none' | 'paperclip' | 'corner-tape';
  children: ReactNode;
  className?: string;
}) {
  const interactiveClasses = interactive
    ? 'transition-all duration-200 hover:-translate-y-1 hover:border-dusty-rose/50 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0'
    : '';

  return (
    <div
      className={`paper-shadow relative rounded-2xl border border-line-soft p-5 sm:p-6 ${TONE_BG[tone]} ${interactiveClasses} ${className}`}
    >
      {clip === 'paperclip' ? (
        <PaperclipAccent className="absolute -top-3.5 right-5 rotate-6" />
      ) : null}
      {clip === 'corner-tape' ? (
        <WashiTape
          tone="cream"
          className="absolute -top-2.5 right-6 w-16 rotate-6"
        />
      ) : null}

      {stitched ? (
        <div className="h-full rounded-xl border border-dashed border-dusty-rose/35 p-3.5 sm:p-4">
          {children}
        </div>
      ) : (
        children
      )}
    </div>
  );
}

export function PolaroidFrame({
  caption,
  subcaption,
  tilt = 'none',
  tapeTone = 'blush',
  children,
  className = '',
}: {
  caption: string;
  subcaption?: string;
  tilt?: 'left' | 'right' | 'none';
  tapeTone?: PastelTone;
  children: ReactNode;
  className?: string;
}) {
  const tiltClass =
    tilt === 'left'
      ? '-rotate-1 hover:rotate-0'
      : tilt === 'right'
        ? 'rotate-1 hover:rotate-0'
        : 'hover:rotate-1';

  return (
    <figure
      className={`group paper-shadow relative rounded-2xl border border-line-soft bg-soft-white p-3.5 pb-5 transition-all duration-300 hover:-translate-y-1.5 hover:border-dusty-rose/50 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:rotate-0 sm:p-4 sm:pb-6 ${tiltClass} ${className}`}
    >
      <div className="flex justify-center -mt-6 mb-2">
        <WashiTape tone={tapeTone} className="-rotate-2 group-hover:rotate-0" />
      </div>
      <div className="overflow-hidden rounded-xl border border-line-soft bg-blush/40 [&_img]:transition-transform [&_img]:duration-500 group-hover:[&_img]:scale-[1.04] motion-reduce:[&_img]:transition-none motion-reduce:group-hover:[&_img]:scale-100">
        {children}
      </div>
      <figcaption className="mt-3.5 px-1 text-center">
        <p className="font-display text-base font-semibold text-dark-text">
          {caption}
        </p>
        {subcaption ? (
          <p className="mt-0.5 text-xs text-warm-brown">{subcaption}</p>
        ) : null}
      </figcaption>
    </figure>
  );
}