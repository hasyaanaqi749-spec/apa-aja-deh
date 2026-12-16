'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarHeart,
} from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { PageHeader } from '@/components/scrapbook/PageHeader';
import { EnvelopeDoodle } from '@/components/scrapbook/ScrapbookDoodles';
import { ScrollReveal } from '@/components/scrapbook/ScrollReveal';
import {
  StickyNoteCard,
  WashiTape,
} from '@/components/scrapbook/ScrapbookPrimitives';
import type { TimelineEventItem } from '@/types/content';

const UI_TEXT = {
  en: {
    kicker: 'Chapter 09 · Milestones',
    title: 'Little Timeline',
    subtitle:
      'Important dates, gentle chapters, and turning points along Ohyul Kwon’s journey.',
    backHome: 'Back to Home',
    viewMemory: 'Open related memory in Little Memories',
    emptyTitle: 'No timeline milestones added yet',
    emptyDesc:
      'Add Oniel’s milestones, dates, and linked memories here anytime from the Admin Dashboard.',
    prevCurrently: 'Currently',
    nextQuiz: 'Take the Quiz',
  },
  id: {
    kicker: 'Bab 09 · Jejak Momen',
    title: 'Linimasa Kecil',
    subtitle:
      'Tanggal penting, babak berkesan, dan momen perjalanan cerita Ohyul Kwon dari waktu ke waktu.',
    backHome: 'Kembali ke Beranda',
    viewMemory: 'Buka kenangan terkait di Kenangan Kecil',
    emptyTitle: 'Belum ada momen di linimasa',
    emptyDesc:
      'Kamu bisa menambahkan tanggal penting, cerita singkat, dan tautan kenangan kapan saja lewat Admin Dashboard.',
    prevCurrently: 'Saat Ini',
    nextQuiz: 'Ikuti Kuis',
  },
} as const;

export function TimelineView({ events }: { events: TimelineEventItem[] }) {
  const { language } = useLanguage();
  const copy = UI_TEXT[language];

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        kicker={copy.kicker}
        title={copy.title}
        subtitle={copy.subtitle}
        backLabel={copy.backHome}
        tapeTone="lavender"
      />

      {events.length > 0 ? (
        <ol className="relative space-y-6 before:absolute before:top-3 before:bottom-3 before:left-4 before:border-l-2 before:border-dashed before:border-dusty-rose/40 sm:before:left-5">
          {events.map((event, idx) => {
            const memoryHref = event.linkedMemoryId
              ? `/memories?memory=${encodeURIComponent(event.linkedMemoryId)}`
              : '/memories';

            return (
              <li key={event.id} className="relative pl-11 sm:pl-14">
                {/* Timeline Pin Marker */}
                <span
                  aria-hidden="true"
                  className="paper-shadow absolute top-6 left-1 flex h-6 w-6 items-center justify-center rounded-full border border-dusty-rose/60 bg-blush text-[11px] font-bold tabular-nums text-dark-text sm:left-2"
                >
                  {idx + 1}
                </span>

                <ScrollReveal delayMs={Math.min(idx * 45, 220)}>
                  <StickyNoteCard
                    tone={event.tone}
                    interactive
                    clip={idx % 2 === 0 ? 'corner-tape' : 'paperclip'}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-line-soft bg-soft-white/85 px-2.5 py-1 text-xs font-semibold text-warm-brown">
                        <CalendarHeart
                          className="h-3.5 w-3.5 text-dusty-rose"
                          aria-hidden="true"
                        />
                        <span>{event.dateLabel[language]}</span>
                      </span>
                      <WashiTape tone="cream" className="w-14 rotate-1" />
                    </div>

                    <h2 className="mt-2.5 font-display text-xl font-semibold text-dark-text sm:text-2xl">
                      {event.title[language]}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-dark-text/90 sm:text-base">
                      {event.description[language]}
                    </p>

                    {event.hasLinkedMemory ? (
                      <div className="mt-4 border-t border-line-soft pt-3">
                        <Link
                          href={memoryHref}
                          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-soft bg-soft-white/90 px-3.5 py-1.5 text-xs font-semibold text-dark-text transition-all duration-150 hover:border-dusty-rose/50 hover:bg-soft-white active:scale-[0.98]"
                        >
                          <BookOpen
                            className="h-3.5 w-3.5 text-dusty-rose"
                            aria-hidden="true"
                          />
                          <span>{copy.viewMemory}</span>
                          <ArrowRight
                            className="h-3.5 w-3.5 text-warm-brown"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    ) : null}
                  </StickyNoteCard>
                </ScrollReveal>
              </li>
            );
          })}
        </ol>
      ) : (
        <ScrollReveal>
          <StickyNoteCard
            tone="lavender"
            stitched
            className="mx-auto max-w-xl py-10 text-center"
          >
            <div className="mx-auto flex justify-center">
              <EnvelopeDoodle />
            </div>
            <h2 className="mt-4 font-display text-2xl font-semibold text-dark-text">
              {copy.emptyTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-warm-brown">
              {copy.emptyDesc}
            </p>
          </StickyNoteCard>
        </ScrollReveal>
      )}

      {/* Bottom Chapter Links */}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-6">
        <Link
          href="/currently"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-soft bg-cream px-5 py-2.5 text-sm font-semibold text-dark-text transition-all duration-150 hover:bg-blush/50 active:scale-[0.98]"
        >
          <ArrowLeft className="h-4 w-4 text-warm-brown" aria-hidden="true" />
          <span>{copy.prevCurrently}</span>
        </Link>

        <Link
          href="/quiz"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-dusty-rose/40 bg-baby-blue px-5 py-2.5 text-sm font-semibold text-dark-text transition-all duration-150 hover:bg-lavender/70 active:scale-[0.98]"
        >
          <span>{copy.nextQuiz}</span>
          <ArrowRight className="h-4 w-4 text-warm-brown" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}