'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Camera,
  Check,
  MapPin,
  Search,
  Share2,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { PageHeader } from '@/components/scrapbook/PageHeader';
import { EnvelopeDoodle } from '@/components/scrapbook/ScrapbookDoodles';
import { ScrollReveal } from '@/components/scrapbook/ScrollReveal';
import {
  StickyNoteCard,
  WashiTape,
} from '@/components/scrapbook/ScrapbookPrimitives';
import type { MemoryCategory, MemoryItem, PastelTone } from '@/types/content';

type MemoryFilter = 'all' | MemoryCategory;

const CATEGORY_ORDER: MemoryFilter[] = [
  'all',
  'everyday',
  'friends',
  'travel',
  'milestones',
  'other',
];

const TONE_SURFACE: Record<PastelTone, string> = {
  blush: 'bg-blush',
  lavender: 'bg-lavender',
  'baby-blue': 'bg-baby-blue',
  sage: 'bg-sage',
  cream: 'bg-cream',
};

const TONE_GRADIENT: Record<PastelTone, string> = {
  blush: 'from-blush via-soft-white to-cream',
  lavender: 'from-lavender via-soft-white to-blush',
  'baby-blue': 'from-baby-blue via-soft-white to-lavender',
  sage: 'from-sage via-soft-white to-cream',
  cream: 'from-cream via-soft-white to-blush',
};

const CATEGORY_ICONS: Record<MemoryCategory, typeof BookOpen> = {
  everyday: BookOpen,
  friends: Users,
  travel: MapPin,
  milestones: Sparkles,
  other: Camera,
};

const UI_TEXT = {
  en: {
    kicker: 'Chapter 06 · Keepsake Journal',
    title: 'Little Memories',
    subtitle:
      'Polaroid snapshots, dates, and heartfelt little stories tucked neatly inside Oniel’s diary.',
    backHome: 'Back to Home',
    categories: {
      all: 'All Memories',
      everyday: 'Everyday',
      friends: 'With Friends',
      travel: 'Little Trips',
      milestones: 'Milestones',
      other: 'Other',
    },
    searchPlaceholder: 'Search memory title or story...',
    photoPlaceholder: 'Memory photo placeholder',
    readMore: 'Open polaroid',
    closeModal: 'Close memory',
    copyLink: 'Copy link',
    linkCopied: 'Link copied!',
    prevMemory: 'Previous memory',
    nextMemory: 'Next memory',
    emptyTitle: 'No memories saved in this category yet',
    emptyDesc:
      'Add polaroid photos, dates, and short stories here anytime from the Admin Dashboard.',
    resetFilter: 'Show all memories',
    prevMusic: 'Music Corner',
    nextSupporting: 'Fun Facts',
  },
  id: {
    kicker: 'Bab 06 · Jurnal Kenangan',
    title: 'Kenangan Kecil',
    subtitle:
      'Potongan foto polaroid, tanggal berkesan, dan cerita singkat hangat yang tersimpan di dalam diary Oniel.',
    backHome: 'Kembali ke Beranda',
    categories: {
      all: 'Semua Kenangan',
      everyday: 'Keseharian',
      friends: 'Bersama Teman',
      travel: 'Jalan-Jalan',
      milestones: 'Momen Spesial',
      other: 'Lainnya',
    },
    searchPlaceholder: 'Cari judul atau cerita kenangan...',
    photoPlaceholder: 'Placeholder foto kenangan',
    readMore: 'Buka polaroid',
    closeModal: 'Tutup kenangan',
    copyLink: 'Salin link',
    linkCopied: 'Link tersalin!',
    prevMemory: 'Kenangan sebelumnya',
    nextMemory: 'Kenangan berikutnya',
    emptyTitle: 'Belum ada kenangan di kategori ini',
    emptyDesc:
      'Kamu dapat menambahkan foto kenangan, tanggal, dan ceritanya kapan saja melalui Admin Dashboard.',
    resetFilter: 'Tampilkan semua kenangan',
    prevMusic: 'Sudut Musik',
    nextSupporting: 'Fakta Unik',
  },
} as const;

function MemoryCard({
  item,
  index,
  onSelect,
}: {
  item: MemoryItem;
  index: number;
  onSelect: (memory: MemoryItem) => void;
}) {
  const { language } = useLanguage();
  const copy = UI_TEXT[language];
  const [imageError, setImageError] = useState(false);

  const Icon = CATEGORY_ICONS[item.category];
  const showPhoto = Boolean(item.photoUrl) && !imageError;
  const tiltClass =
    index % 3 === 0
      ? '-rotate-1'
      : index % 3 === 1
        ? 'rotate-1'
        : 'rotate-0';

  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className={`paper-shadow group flex h-full w-full cursor-pointer flex-col justify-between rounded-2xl border border-line-soft p-4 text-left transition-all duration-200 hover:-translate-y-1.5 hover:rotate-0 hover:border-dusty-rose/50 hover:shadow-lg active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:rotate-0 ${TONE_SURFACE[item.tone]} ${tiltClass}`}
    >
      <div className="w-full">
        <div className="flex items-center justify-between gap-2 pb-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-line-soft bg-soft-white/80 px-2.5 py-1 text-xs font-semibold text-warm-brown">
            <Icon className="h-3.5 w-3.5 text-dusty-rose" aria-hidden="true" />
            <span>{copy.categories[item.category]}</span>
          </span>
          <WashiTape tone="cream" className="w-14 rotate-1" />
        </div>

        <div className="overflow-hidden rounded-xl border border-line-soft bg-soft-white">
          {showPhoto ? (
            <Image
              src={item.photoUrl ?? ''}
              alt={item.title[language]}
              width={600}
              height={450}
              unoptimized
              onError={() => setImageError(true)}
              className="aspect-4/3 w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          ) : (
            <div
              className={`flex aspect-4/3 w-full flex-col items-center justify-center bg-linear-to-br p-5 text-center ${TONE_GRADIENT[item.tone]}`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-line-soft bg-soft-white/90 shadow-xs">
                <Camera className="h-5 w-5 text-dusty-rose" aria-hidden="true" />
              </div>
              <p className="mt-2.5 text-xs font-medium text-warm-brown">
                {copy.photoPlaceholder}
              </p>
            </div>
          )}
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-warm-brown">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{item.dateLabel[language]}</span>
          </span>
          {item.location ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.location}</span>
              </span>
            </>
          ) : null}
        </div>

        <h2 className="mt-2 font-display text-xl font-semibold text-dark-text">
          {item.title[language]}
        </h2>
        <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-dark-text/90">
          {item.story[language]}
        </p>
      </div>

      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-dark-text underline-offset-4 group-hover:underline">
        <span>{copy.readMore}</span>
        <ArrowRight
          className="h-3.5 w-3.5 text-warm-brown transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </span>
    </button>
  );
}

function LightboxPhoto({
  photoUrl,
  title,
  tone,
  placeholderText,
}: {
  photoUrl: string | null;
  title: string;
  tone: PastelTone;
  placeholderText: string;
}) {
  const [imageError, setImageError] = useState(false);

  if (photoUrl && !imageError) {
    return (
      <Image
        src={photoUrl}
        alt={title}
        width={960}
        height={720}
        unoptimized
        onError={() => setImageError(true)}
        className="max-h-[60vh] w-full bg-soft-white object-contain"
      />
    );
  }

  return (
    <div
      className={`flex aspect-4/3 w-full flex-col items-center justify-center bg-linear-to-br p-6 text-center ${TONE_GRADIENT[tone]}`}
    >
      <Camera className="h-8 w-8 text-dusty-rose" aria-hidden="true" />
      <p className="mt-2.5 text-xs font-medium text-warm-brown">
        {placeholderText}
      </p>
    </div>
  );
}

export function MemoriesView({ memories }: { memories: MemoryItem[] }) {
  const { language } = useLanguage();
  const copy = UI_TEXT[language];
  const searchParams = useSearchParams();

  const [activeCategory, setActiveCategory] = useState<MemoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMemory, setSelectedMemory] = useState<MemoryItem | null>(
    () => {
      const targetId = searchParams.get('memory');
      if (!targetId) return null;
      return memories.find((item) => item.id === targetId) ?? null;
    }
  );
  const [copiedLink, setCopiedLink] = useState(false);

  const counts = useMemo(() => {
    const map: Record<MemoryFilter, number> = {
      all: memories.length,
      everyday: 0,
      friends: 0,
      travel: 0,
      milestones: 0,
      other: 0,
    };
    for (const memory of memories) {
      map[memory.category] += 1;
    }
    return map;
  }, [memories]);

  const filteredMemories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return memories
      .filter(
        (memory) =>
          activeCategory === 'all' || memory.category === activeCategory
      )
      .filter((memory) => {
        if (!query) return true;
        return (
          memory.title[language].toLowerCase().includes(query) ||
          memory.story[language].toLowerCase().includes(query) ||
          (memory.location ?? '').toLowerCase().includes(query)
        );
      });
  }, [memories, activeCategory, searchQuery, language]);

  const selectedIndex = useMemo(() => {
    if (!selectedMemory) return -1;
    return filteredMemories.findIndex((item) => item.id === selectedMemory.id);
  }, [filteredMemories, selectedMemory]);

  const openMemory = (memory: MemoryItem) => {
    setCopiedLink(false);
    setSelectedMemory(memory);
  };

  const closeModal = () => {
    setCopiedLink(false);
    setSelectedMemory(null);
    if (typeof window !== 'undefined' && window.location.search) {
      window.history.replaceState(null, '', '/memories');
    }
  };

  useEffect(() => {
    if (!selectedMemory) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCopiedLink(false);
        setSelectedMemory(null);
        if (window.location.search) {
          window.history.replaceState(null, '', '/memories');
        }
      } else if (event.key === 'ArrowLeft' && filteredMemories.length > 1) {
        const idx = filteredMemories.findIndex(
          (item) => item.id === selectedMemory.id
        );
        if (idx !== -1) {
          const prevIdx =
            (idx - 1 + filteredMemories.length) % filteredMemories.length;
          setCopiedLink(false);
          setSelectedMemory(filteredMemories[prevIdx]);
        }
      } else if (event.key === 'ArrowRight' && filteredMemories.length > 1) {
        const idx = filteredMemories.findIndex(
          (item) => item.id === selectedMemory.id
        );
        if (idx !== -1) {
          const nextIdx = (idx + 1) % filteredMemories.length;
          setCopiedLink(false);
          setSelectedMemory(filteredMemories[nextIdx]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedMemory, filteredMemories]);

  const handlePrev = () => {
    if (selectedIndex === -1 || filteredMemories.length <= 1) return;
    const prevIdx =
      (selectedIndex - 1 + filteredMemories.length) % filteredMemories.length;
    setCopiedLink(false);
    setSelectedMemory(filteredMemories[prevIdx]);
  };

  const handleNext = () => {
    if (selectedIndex === -1 || filteredMemories.length <= 1) return;
    const nextIdx = (selectedIndex + 1) % filteredMemories.length;
    setCopiedLink(false);
    setSelectedMemory(filteredMemories[nextIdx]);
  };

  const handleCopyLink = async () => {
    if (!selectedMemory || typeof window === 'undefined') return;
    const shareUrl = `${window.location.origin}/memories?memory=${encodeURIComponent(
      selectedMemory.id
    )}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        kicker={copy.kicker}
        title={copy.title}
        subtitle={copy.subtitle}
        backLabel={copy.backHome}
        tapeTone="blush"
      />

      {/* Category Tabs & Search */}
      <ScrollReveal>
        <section className="rounded-2xl border border-line-soft bg-soft-white/95 p-4 shadow-xs sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Memory categories"
              className="flex flex-wrap gap-2"
            >
              {CATEGORY_ORDER.map((category) => {
                const isSelected = activeCategory === category;
                const Icon =
                  category === 'all' ? Camera : CATEGORY_ICONS[category];
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(category)}
                    className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 active:scale-[0.97] motion-reduce:transition-none ${
                      isSelected
                        ? 'border-dusty-rose/60 bg-blush text-dark-text shadow-xs'
                        : 'border-line-soft bg-soft-white text-warm-brown hover:bg-cream/80 hover:text-dark-text'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{copy.categories[category]}</span>
                    <span className="tabular-nums opacity-75">
                      ({counts[category]})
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

      {/* Memories Grid or Empty State */}
      <section className="mt-8">
        {filteredMemories.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredMemories.map((memory, idx) => (
              <ScrollReveal key={memory.id} delayMs={Math.min(idx * 45, 220)}>
                <MemoryCard
                  item={memory}
                  index={idx}
                  onSelect={(chosen) => openMemory(chosen)}
                />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <ScrollReveal>
            <StickyNoteCard
              tone="blush"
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
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className="mt-6 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-dusty-rose/40 bg-soft-white px-5 py-2.5 text-sm font-semibold text-dark-text transition-all duration-150 hover:bg-cream active:scale-[0.98]"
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
          href="/music"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-soft bg-cream px-5 py-2.5 text-sm font-semibold text-dark-text transition-all duration-150 hover:bg-blush/50 active:scale-[0.98]"
        >
          <ArrowLeft className="h-4 w-4 text-warm-brown" aria-hidden="true" />
          <span>{copy.prevMusic}</span>
        </Link>

        <Link
          href="/fun-facts"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-dusty-rose/40 bg-sage px-5 py-2.5 text-sm font-semibold text-dark-text transition-all duration-150 hover:bg-sage/75 active:scale-[0.98]"
        >
          <span>{copy.nextSupporting}</span>
          <ArrowRight className="h-4 w-4 text-warm-brown" aria-hidden="true" />
        </Link>
      </div>

      {/* Polaroid Lightbox Modal */}
      {selectedMemory ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedMemory.title[language]}
          className="fixed inset-0 z-50 flex items-center justify-center bg-dark-text/50 p-4 backdrop-blur-xs"
          onClick={closeModal}
        >
          <div
            className={`paper-shadow scrapbook-fade-in relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-line-soft p-5 sm:p-6 ${TONE_SURFACE[selectedMemory.tone]}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-warm-brown">
                <span>
                  {copy.categories[selectedMemory.category]} ·{' '}
                  {selectedMemory.dateLabel[language]}
                </span>
                {selectedIndex !== -1 && filteredMemories.length > 1 ? (
                  <span className="rounded-lg border border-line-soft bg-soft-white/80 px-2 py-0.5 tabular-nums">
                    {selectedIndex + 1} / {filteredMemories.length}
                  </span>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-line-soft bg-soft-white px-3 py-2 text-xs font-semibold text-dark-text transition-all duration-150 hover:bg-cream active:scale-[0.96]"
                >
                  {copiedLink ? (
                    <Check
                      className="h-4 w-4 text-[#4A7843]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Share2
                      className="h-4 w-4 text-warm-brown"
                      aria-hidden="true"
                    />
                  )}
                  <span>{copiedLink ? copy.linkCopied : copy.copyLink}</span>
                </button>

                <button
                  type="button"
                  onClick={closeModal}
                  aria-label={copy.closeModal}
                  className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-xl border border-line-soft bg-soft-white text-dark-text transition-all duration-150 hover:bg-blush active:scale-[0.96]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-xl border border-line-soft bg-soft-white p-2 shadow-xs">
              <LightboxPhoto
                key={selectedMemory.id}
                photoUrl={selectedMemory.photoUrl}
                title={selectedMemory.title[language]}
                tone={selectedMemory.tone}
                placeholderText={copy.photoPlaceholder}
              />
            </div>

            <div className="mt-4">
              <h2 className="font-display text-2xl font-semibold text-dark-text">
                {selectedMemory.title[language]}
              </h2>
              {selectedMemory.location ? (
                <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-warm-brown">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{selectedMemory.location}</span>
                </p>
              ) : null}
              <p className="mt-3 text-sm leading-relaxed text-dark-text/95">
                {selectedMemory.story[language]}
              </p>
            </div>

            {filteredMemories.length > 1 && selectedIndex !== -1 ? (
              <div className="mt-5 flex items-center justify-between gap-3 border-t border-line-soft pt-4">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-line-soft bg-soft-white px-4 py-2 text-xs font-semibold text-dark-text transition-all duration-150 hover:bg-cream active:scale-[0.97]"
                >
                  <ArrowLeft
                    className="h-4 w-4 text-warm-brown"
                    aria-hidden="true"
                  />
                  <span>{copy.prevMemory}</span>
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-line-soft bg-soft-white px-4 py-2 text-xs font-semibold text-dark-text transition-all duration-150 hover:bg-cream active:scale-[0.97]"
                >
                  <span>{copy.nextMemory}</span>
                  <ArrowRight
                    className="h-4 w-4 text-warm-brown"
                    aria-hidden="true"
                  />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}