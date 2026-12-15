'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Disc3,
  ExternalLink,
  Film,
  Gamepad2,
  Heart,
  Palette,
  Search,
  Sparkles,
  Tv,
} from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { PageHeader } from '@/components/scrapbook/PageHeader';
import { CassetteDoodle } from '@/components/scrapbook/ScrapbookDoodles';
import { ScrollReveal } from '@/components/scrapbook/ScrollReveal';
import {
  StickyNoteCard,
  WashiTape,
} from '@/components/scrapbook/ScrapbookPrimitives';
import type { FavoriteCategory, FavoriteItem } from '@/types/content';

type FilterTab = 'all' | FavoriteCategory;

const CATEGORY_TONES: Record<
  FavoriteCategory,
  'blush' | 'lavender' | 'baby-blue' | 'sage' | 'cream'
> = {
  music: 'lavender',
  movie: 'blush',
  series: 'baby-blue',
  anime: 'cream',
  book: 'sage',
  game: 'baby-blue',
  hobby: 'blush',
  other: 'cream',
};

const CATEGORY_ICONS: Record<FavoriteCategory, typeof Heart> = {
  music: Disc3,
  movie: Film,
  series: Tv,
  anime: Sparkles,
  book: BookOpen,
  game: Gamepad2,
  hobby: Palette,
  other: Heart,
};

const UI_TEXT = {
  en: {
    kicker: 'Chapter 03 · Curated Tastes',
    title: 'My Favorites',
    subtitle:
      'A cozy shelf of Oniel’s favorite music, films, series, anime, books, games, and small hobbies.',
    backHome: 'Back to Home',
    searchPlaceholder: 'Search favorite title or creator...',
    categories: {
      all: 'All',
      music: 'Music',
      movie: 'Movies',
      series: 'TV Series',
      anime: 'Anime',
      book: 'Books',
      game: 'Games',
      hobby: 'Hobbies',
      other: 'Other',
    },
    coverPlaceholder: 'Cover artwork placeholder',
    openLink: 'Open link',
    emptyTitle: 'Nothing pinned in this tab yet',
    emptyDesc:
      'No favorite items match this category or search yet. You can add items anytime from the Admin Dashboard.',
    resetFilter: 'Show all favorites',
    prevAbout: 'About Me',
    nextMoodboard: 'Explore Moodboard',
  },
  id: {
    kicker: 'Bab 03 · Koleksi Kesukaan',
    title: 'Favoritku',
    subtitle:
      'Rak hangat berisi musik, film, serial TV, anime, buku, game, hobi, dan hal favorit Oniel lainnya.',
    backHome: 'Kembali ke Beranda',
    searchPlaceholder: 'Cari judul favorit atau kreator...',
    categories: {
      all: 'Semua',
      music: 'Musik',
      movie: 'Film',
      series: 'Serial TV',
      anime: 'Anime',
      book: 'Buku',
      game: 'Game',
      hobby: 'Hobi',
      other: 'Lainnya',
    },
    coverPlaceholder: 'Placeholder sampul karya',
    openLink: 'Buka tautan',
    emptyTitle: 'Belum ada item di kategori ini',
    emptyDesc:
      'Belum ada koleksi favorit yang cocok dengan kategori atau pencarian ini. Kamu bisa menambahkannya langsung dari Admin Dashboard.',
    resetFilter: 'Tampilkan semua favorit',
    prevAbout: 'Tentang Aku',
    nextMoodboard: 'Lihat Moodboard',
  },
} as const;

const TAB_ORDER: FilterTab[] = [
  'all',
  'music',
  'movie',
  'series',
  'anime',
  'book',
  'game',
  'hobby',
  'other',
];

function FavoriteCard({ item }: { item: FavoriteItem }) {
  const { language } = useLanguage();
  const copy = UI_TEXT[language];
  const [imageError, setImageError] = useState(false);

  const Icon = CATEGORY_ICONS[item.category];
  const tone = CATEGORY_TONES[item.category];
  const showImage = Boolean(item.coverImageUrl) && !imageError;

  return (
    <StickyNoteCard
      tone={tone}
      interactive
      className="group flex h-full flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-line-soft bg-soft-white/85 px-2.5 py-1 text-xs font-semibold text-warm-brown">
            <Icon className="h-3.5 w-3.5 text-dusty-rose" aria-hidden="true" />
            <span>{copy.categories[item.category]}</span>
          </span>
          <WashiTape tone="cream" className="w-14 rotate-2" />
        </div>

        <div className="mt-3 overflow-hidden rounded-xl border border-line-soft bg-soft-white/90">
          {showImage ? (
            <Image
              src={item.coverImageUrl ?? ''}
              alt={item.title}
              width={480}
              height={320}
              unoptimized
              onError={() => setImageError(true)}
              className="aspect-4/3 w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          ) : (
            <div className="flex aspect-4/3 w-full flex-col items-center justify-center bg-soft-white/75 p-4 text-center">
              <Icon className="h-7 w-7 text-dusty-rose" aria-hidden="true" />
              <p className="mt-2 text-xs text-warm-brown">
                {copy.coverPlaceholder}
              </p>
            </div>
          )}
        </div>

        <h2 className="mt-4 font-display text-xl font-semibold text-dark-text">
          {item.title}
        </h2>

        {item.creatorOrArtist ? (
          <p className="mt-1 text-xs font-medium text-warm-brown">
            {item.creatorOrArtist}
          </p>
        ) : null}

        <p className="mt-2.5 text-sm leading-relaxed text-dark-text/90">
          {item.note[language]}
        </p>
      </div>

      {item.externalLink ? (
        <div className="mt-4 border-t border-line-soft pt-3">
          <a
            href={item.externalLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line-soft bg-soft-white/90 px-3.5 py-1.5 text-xs font-semibold text-dark-text hover:bg-soft-white active:scale-[0.98] transition-all duration-150"
          >
            <span>{copy.openLink}</span>
            <ExternalLink className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
          </a>
        </div>
      ) : null}
    </StickyNoteCard>
  );
}

export function FavoritesView({ items }: { items: FavoriteItem[] }) {
  const { language } = useLanguage();
  const copy = UI_TEXT[language];
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const counts = useMemo(() => {
    const map: Record<FilterTab, number> = {
      all: items.length,
      music: 0,
      movie: 0,
      series: 0,
      anime: 0,
      book: 0,
      game: 0,
      hobby: 0,
      other: 0,
    };
    for (const item of items) {
      map[item.category] += 1;
    }
    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return items
      .filter((item) => activeTab === 'all' || item.category === activeTab)
      .filter((item) => {
        if (!normalizedQuery) return true;
        return (
          item.title.toLowerCase().includes(normalizedQuery) ||
          (item.creatorOrArtist ?? '').toLowerCase().includes(normalizedQuery) ||
          item.note[language].toLowerCase().includes(normalizedQuery)
        );
      });
  }, [items, activeTab, searchQuery, language]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        kicker={copy.kicker}
        title={copy.title}
        subtitle={copy.subtitle}
        backLabel={copy.backHome}
        tapeTone="cream"
      />

      {/* Filter Bar: Category Tabs + Search */}
      <ScrollReveal>
        <section className="rounded-2xl border border-line-soft bg-soft-white/95 p-4 shadow-xs sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Favorite categories"
              className="flex flex-wrap gap-2"
            >
              {TAB_ORDER.map((tab) => {
                const isSelected = activeTab === tab;
                const Icon = tab === 'all' ? Heart : CATEGORY_ICONS[tab];
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTab(tab)}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 active:scale-[0.97] motion-reduce:transition-none cursor-pointer ${
                      isSelected
                        ? 'border-dusty-rose/60 bg-blush text-dark-text shadow-xs'
                        : 'border-line-soft bg-soft-white text-warm-brown hover:bg-cream/80 hover:text-dark-text'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{copy.categories[tab]}</span>
                    <span className="tabular-nums opacity-75">
                      ({counts[tab]})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full shrink-0 lg:w-64">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-warm-brown"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                aria-label={copy.searchPlaceholder}
                className="min-h-11 w-full rounded-xl border border-line-soft bg-soft-white pr-3.5 pl-10 text-sm text-dark-text placeholder:text-warm-brown/70 focus:border-dusty-rose focus:outline-none"
              />
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Favorites Grid or Empty State */}
      <section className="mt-8">
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item, idx) => (
              <ScrollReveal key={item.id} delayMs={Math.min(idx * 40, 200)}>
                <FavoriteCard item={item} />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <ScrollReveal>
            <StickyNoteCard
              tone="cream"
              stitched
              className="mx-auto max-w-xl py-10 text-center"
            >
              <div className="mx-auto flex justify-center">
                <CassetteDoodle />
              </div>
              <h2 className="mt-4 font-display text-2xl font-semibold text-dark-text">
                {copy.emptyTitle}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-warm-brown">
                {copy.emptyDesc}
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('all');
                  setSearchQuery('');
                }}
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border border-dusty-rose/40 bg-blush px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-dusty-rose/30 active:scale-[0.98] transition-all duration-150 cursor-pointer"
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
          href="/about"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-soft bg-cream px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-blush/50 active:scale-[0.98] transition-all duration-150"
        >
          <ArrowLeft className="h-4 w-4 text-warm-brown" aria-hidden="true" />
          <span>{copy.prevAbout}</span>
        </Link>

        <Link
          href="/moodboard"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-dusty-rose/40 bg-lavender px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-lavender/70 active:scale-[0.98] transition-all duration-150"
        >
          <span>{copy.nextMoodboard}</span>
          <ArrowRight className="h-4 w-4 text-warm-brown" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}