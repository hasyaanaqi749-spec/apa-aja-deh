'use client';

import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Shuffle } from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { PageHeader } from '@/components/scrapbook/PageHeader';
import { TeaCupDoodle } from '@/components/scrapbook/ScrapbookDoodles';
import { ScrollReveal } from '@/components/scrapbook/ScrollReveal';
import {
  ScrapbookSticker,
  StickyNoteCard,
  WashiTape,
} from '@/components/scrapbook/ScrapbookPrimitives';
import type { FunFactCategory, FunFactItem } from '@/types/content';

type FactFilter = 'all' | FunFactCategory;

const FILTER_ORDER: FactFilter[] = ['all', 'habit', 'likes', 'quirk', 'other'];

const UI_TEXT = {
  en: {
    kicker: 'Chapter 07 · Sweet Trivia',
    title: 'Fun Facts',
    subtitle:
      'Little habits, lighthearted trivia, and tiny details that make Ohyul Kwon uniquely Oniel.',
    backHome: 'Back to Home',
    categories: {
      all: 'All Facts',
      habit: 'Daily Habits',
      likes: 'Little Likes',
      quirk: 'Quirks',
      other: 'Other',
    },
    shuffleButton: 'Highlight a Random Fact',
    highlightedLabel: 'Highlighted Note',
    emptyTitle: 'No fun facts in this category yet',
    emptyDesc:
      'You can add cute trivia and daily habits for Oniel here anytime from the Admin Dashboard.',
    resetFilter: 'Show all facts',
    prevMemories: 'Little Memories',
    nextCurrently: 'Currently',
  },
  id: {
    kicker: 'Bab 07 · Trivia Manis',
    title: 'Fakta Unik',
    subtitle:
      'Kebiasaan kecil, trivia ringan, dan detail manis yang membuat Ohyul Kwon terasa sangat Oniel.',
    backHome: 'Kembali ke Beranda',
    categories: {
      all: 'Semua Fakta',
      habit: 'Kebiasaan',
      likes: 'Kesukaan',
      quirk: 'Keunikan',
      other: 'Lainnya',
    },
    shuffleButton: 'Acak Satu Fakta',
    highlightedLabel: 'Fakta Sorotan',
    emptyTitle: 'Belum ada fakta di kategori ini',
    emptyDesc:
      'Kamu dapat menambahkan trivia manis dan kebiasaan unik Oniel lewat Admin Dashboard.',
    resetFilter: 'Tampilkan semua fakta',
    prevMemories: 'Kenangan Kecil',
    nextCurrently: 'Saat Ini',
  },
} as const;

export function FunFactsView({ facts }: { facts: FunFactItem[] }) {
  const { language } = useLanguage();
  const copy = UI_TEXT[language];
  const [activeCategory, setActiveCategory] = useState<FactFilter>('all');
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const counts = useMemo(() => {
    const map: Record<FactFilter, number> = {
      all: facts.length,
      habit: 0,
      likes: 0,
      quirk: 0,
      other: 0,
    };
    for (const fact of facts) {
      map[fact.category] += 1;
    }
    return map;
  }, [facts]);

  const filteredFacts = useMemo(() => {
    if (activeCategory === 'all') return facts;
    return facts.filter((fact) => fact.category === activeCategory);
  }, [facts, activeCategory]);

  const handlePickRandom = () => {
    if (filteredFacts.length === 0) return;
    const candidates =
      filteredFacts.length === 1
        ? filteredFacts
        : filteredFacts.filter((item) => item.id !== highlightedId);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    setHighlightedId(chosen.id);

    const targetEl = cardRefs.current.get(chosen.id);
    if (targetEl) {
      const prefersReduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      targetEl.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'center',
      });
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        kicker={copy.kicker}
        title={copy.title}
        subtitle={copy.subtitle}
        backLabel={copy.backHome}
        tapeTone="sage"
      />

      {/* Filter & Random Highlight Bar */}
      <ScrollReveal>
        <section className="rounded-2xl border border-line-soft bg-soft-white/95 p-4 shadow-xs sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Fun fact categories"
              className="flex flex-wrap gap-2"
            >
              {FILTER_ORDER.map((category) => {
                const isSelected = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setActiveCategory(category);
                      setHighlightedId(null);
                    }}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 active:scale-[0.97] motion-reduce:transition-none cursor-pointer ${
                      isSelected
                        ? 'border-dusty-rose/60 bg-sage text-dark-text shadow-xs'
                        : 'border-line-soft bg-soft-white text-warm-brown hover:bg-cream/80 hover:text-dark-text'
                    }`}
                  >
                    <span>{copy.categories[category]}</span>
                    <span className="tabular-nums opacity-75">
                      ({counts[category]})
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={filteredFacts.length === 0}
              onClick={handlePickRandom}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-dusty-rose/50 bg-blush px-4 py-2 text-xs font-semibold text-dark-text hover:bg-dusty-rose/30 active:scale-[0.97] disabled:opacity-50 transition-all duration-150 cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
              <span>{copy.shuffleButton}</span>
            </button>
          </div>
        </section>
      </ScrollReveal>

      {/* Facts Grid or Empty State */}
      <section className="mt-8">
        {filteredFacts.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredFacts.map((item, idx) => {
              const isHighlighted = item.id === highlightedId;
              const numberLabel = String(idx + 1).padStart(2, '0');
              return (
                <ScrollReveal key={item.id} delayMs={Math.min(idx * 40, 200)}>
                  <div
                    ref={(el) => {
                      if (el) cardRefs.current.set(item.id, el);
                      else cardRefs.current.delete(item.id);
                    }}
                    className="h-full"
                  >
                    <StickyNoteCard
                      tone={item.tone}
                      interactive
                      clip={idx % 3 === 0 ? 'paperclip' : 'none'}
                      className={`h-full ${
                        isHighlighted ? 'ring-2 ring-dusty-rose shadow-md' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold tabular-nums text-warm-brown">
                          {numberLabel}. {item.stickerLabel[language]}
                        </span>
                        {isHighlighted ? (
                          <ScrapbookSticker
                            icon="sparkle"
                            tone="cream"
                            label={copy.highlightedLabel}
                          />
                        ) : (
                          <WashiTape tone="cream" className="w-14 rotate-1" />
                        )}
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-dark-text sm:text-base">
                        {item.fact[language]}
                      </p>
                    </StickyNoteCard>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        ) : (
          <ScrollReveal>
            <StickyNoteCard
              tone="sage"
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
                onClick={() => setActiveCategory('all')}
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border border-dusty-rose/40 bg-soft-white px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-cream active:scale-[0.98] transition-all duration-150 cursor-pointer"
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
          href="/memories"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-soft bg-cream px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-blush/50 active:scale-[0.98] transition-all duration-150"
        >
          <ArrowLeft className="h-4 w-4 text-warm-brown" aria-hidden="true" />
          <span>{copy.prevMemories}</span>
        </Link>

        <Link
          href="/currently"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-dusty-rose/40 bg-cream px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-blush/60 active:scale-[0.98] transition-all duration-150"
        >
          <span>{copy.nextCurrently}</span>
          <ArrowRight className="h-4 w-4 text-warm-brown" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}