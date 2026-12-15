'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Coffee,
  Headphones,
  Heart,
  Sparkles,
  Tv,
} from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { PageHeader } from '@/components/scrapbook/PageHeader';
import { TeaCupDoodle } from '@/components/scrapbook/ScrapbookDoodles';
import { ScrollReveal } from '@/components/scrapbook/ScrollReveal';
import {
  StickyNoteCard,
  WashiTape,
} from '@/components/scrapbook/ScrapbookPrimitives';
import type { CurrentlyActivityType, CurrentlyItem } from '@/types/content';

type ActivityFilter = 'all' | CurrentlyActivityType;

const ACTIVITY_ORDER: ActivityFilter[] = [
  'all',
  'listening',
  'watching',
  'reading',
  'doing',
  'feeling',
];

const ACTIVITY_ICONS: Record<CurrentlyActivityType, typeof Headphones> = {
  listening: Headphones,
  watching: Tv,
  reading: BookOpen,
  doing: Coffee,
  feeling: Heart,
};

const UI_TEXT = {
  en: {
    kicker: 'Chapter 08 · On Oniel’s Desk',
    title: 'Currently',
    subtitle:
      'A gentle snapshot of what Oniel is currently listening to, watching, reading, and enjoying.',
    backHome: 'Back to Home',
    activities: {
      all: 'All',
      listening: 'Listening',
      watching: 'Watching',
      reading: 'Reading',
      doing: 'Doing',
      feeling: 'Feeling',
    },
    emptyTitle: 'No activity logged for this mood yet',
    emptyDesc:
      'Update what Oniel is currently reading, watching, listening to, or feeling anytime via the Admin Dashboard.',
    resetFilter: 'Show all updates',
    prevFunFacts: 'Fun Facts',
    nextTimeline: 'Little Timeline',
  },
  id: {
    kicker: 'Bab 08 · Di Meja Oniel Saat Ini',
    title: 'Saat Ini',
    subtitle:
      'Gambaran hangat tentang apa yang sedang didengarkan, ditonton, dibaca, dan dilakukan Oniel akhir-akhir ini.',
    backHome: 'Kembali ke Beranda',
    activities: {
      all: 'Semua',
      listening: 'Mendengar',
      watching: 'Menonton',
      reading: 'Membaca',
      doing: 'Melakukan',
      feeling: 'Merasakan',
    },
    emptyTitle: 'Belum ada catatan untuk aktivitas ini',
    emptyDesc:
      'Kamu dapat memperbarui aktivitas yang sedang Oniel baca, tonton, dengar, atau rasakan kapan saja lewat Admin Dashboard.',
    resetFilter: 'Tampilkan semua aktivitas',
    prevFunFacts: 'Fakta Unik',
    nextTimeline: 'Linimasa Kecil',
  },
} as const;

export function CurrentlyView({ items }: { items: CurrentlyItem[] }) {
  const { language } = useLanguage();
  const copy = UI_TEXT[language];
  const [activeType, setActiveType] = useState<ActivityFilter>('all');

  const counts = useMemo(() => {
    const map: Record<ActivityFilter, number> = {
      all: items.length,
      listening: 0,
      watching: 0,
      reading: 0,
      doing: 0,
      feeling: 0,
    };
    for (const item of items) {
      map[item.activityType] += 1;
    }
    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    if (activeType === 'all') return items;
    return items.filter((item) => item.activityType === activeType);
  }, [items, activeType]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        kicker={copy.kicker}
        title={copy.title}
        subtitle={copy.subtitle}
        backLabel={copy.backHome}
        tapeTone="cream"
      />

      {/* Activity Tabs */}
      <ScrollReveal>
        <section className="rounded-2xl border border-line-soft bg-soft-white/95 p-4 shadow-xs sm:p-5">
          <div
            role="tablist"
            aria-label="Currently activity types"
            className="flex flex-wrap gap-2"
          >
            {ACTIVITY_ORDER.map((activity) => {
              const isSelected = activeType === activity;
              const Icon =
                activity === 'all' ? Sparkles : ACTIVITY_ICONS[activity];
              return (
                <button
                  key={activity}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveType(activity)}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 active:scale-[0.97] motion-reduce:transition-none cursor-pointer ${
                    isSelected
                      ? 'border-dusty-rose/60 bg-cream text-dark-text shadow-xs'
                      : 'border-line-soft bg-soft-white text-warm-brown hover:bg-blush/40 hover:text-dark-text'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{copy.activities[activity]}</span>
                  <span className="tabular-nums opacity-75">
                    ({counts[activity]})
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </ScrollReveal>

      {/* Currently Cards or Empty State */}
      <section className="mt-8">
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {filteredItems.map((item, idx) => {
              const Icon = ACTIVITY_ICONS[item.activityType];
              return (
                <ScrollReveal key={item.id} delayMs={Math.min(idx * 45, 220)}>
                  <StickyNoteCard
                    tone={item.tone}
                    interactive
                    clip={idx % 2 === 0 ? 'paperclip' : 'none'}
                    className="h-full"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-line-soft bg-soft-white/85 px-2.5 py-1 text-xs font-semibold text-warm-brown">
                        <Icon
                          className="h-3.5 w-3.5 text-dusty-rose"
                          aria-hidden="true"
                        />
                        <span>{copy.activities[item.activityType]}</span>
                      </span>
                      <WashiTape tone="blush" className="w-14 -rotate-1" />
                    </div>

                    <h2 className="mt-3 font-display text-xl font-semibold text-dark-text">
                      {item.title[language]}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-dark-text/90">
                      {item.detail[language]}
                    </p>
                  </StickyNoteCard>
                </ScrollReveal>
              );
            })}
          </div>
        ) : (
          <ScrollReveal>
            <StickyNoteCard
              tone="cream"
              stitched
              className="mx-auto max-w-xl py-10 text-center"
            >
              <div className="mx-auto flex justify-center">
                <TeaCupDoodle />
              </div>
              <h2 className="mt-4 font-display text-2xl font-semibold text-dark-text">
                {copy.emptyTitle}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-warm-brown">
                {copy.emptyDesc}
              </p>
              <button
                type="button"
                onClick={() => setActiveType('all')}
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border border-dusty-rose/40 bg-soft-white px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-blush/50 active:scale-[0.98] transition-all duration-150 cursor-pointer"
              >
                <span>{copy.resetFilter}</span>
              </button>
            </StickyNoteCard>
          </ScrollReveal>
        )}
      </section>

      {/* Bottom Chapter Links */}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-6">
        <Link
          href="/fun-facts"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-soft bg-cream px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-blush/50 active:scale-[0.98] transition-all duration-150"
        >
          <ArrowLeft className="h-4 w-4 text-warm-brown" aria-hidden="true" />
          <span>{copy.prevFunFacts}</span>
        </Link>

        <Link
          href="/timeline"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-dusty-rose/40 bg-sage px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-sage/75 active:scale-[0.98] transition-all duration-150"
        >
          <span>{copy.nextTimeline}</span>
          <ArrowRight className="h-4 w-4 text-warm-brown" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}