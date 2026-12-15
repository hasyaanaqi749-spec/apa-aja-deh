'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CloudSun,
  Coffee,
  ImageIcon,
  Palette,
  Shirt,
  Sparkles,
  X,
} from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { PageHeader } from '@/components/scrapbook/PageHeader';
import { TeaCupDoodle } from '@/components/scrapbook/ScrapbookDoodles';
import { ScrollReveal } from '@/components/scrapbook/ScrollReveal';
import {
  StickyNoteCard,
  WashiTape,
} from '@/components/scrapbook/ScrapbookPrimitives';
import type {
  MoodboardCollection,
  MoodboardFrameSize,
  MoodboardItem,
  PastelTone,
} from '@/types/content';

type CollectionFilter = 'all' | MoodboardCollection;

const COLLECTION_ORDER: CollectionFilter[] = [
  'all',
  'cozy-desk',
  'pastel-skies',
  'soft-wardrobe',
  'cafe-moments',
  'other',
];

const FRAME_ASPECT: Record<MoodboardFrameSize, string> = {
  portrait: 'aspect-3/4',
  landscape: 'aspect-4/3',
  square: 'aspect-square',
};

const TONE_SURFACE: Record<PastelTone, string> = {
  blush: 'bg-blush',
  lavender: 'bg-lavender',
  'baby-blue': 'bg-baby-blue',
  sage: 'bg-sage',
  cream: 'bg-cream',
};

const TONE_PLACEHOLDER_GRADIENT: Record<PastelTone, string> = {
  blush: 'from-blush via-soft-white to-cream',
  lavender: 'from-lavender via-soft-white to-blush',
  'baby-blue': 'from-baby-blue via-soft-white to-lavender',
  sage: 'from-sage via-soft-white to-cream',
  cream: 'from-cream via-soft-white to-blush',
};

const COLLECTION_ICONS: Record<MoodboardCollection, typeof ImageIcon> = {
  'cozy-desk': Palette,
  'pastel-skies': CloudSun,
  'soft-wardrobe': Shirt,
  'cafe-moments': Coffee,
  other: Sparkles,
};

const UI_TEXT = {
  en: {
    kicker: 'Chapter 04 · Visual Collage',
    title: 'Moodboard',
    subtitle:
      'A pastel scrapbook collage of visual inspirations, soft palettes, and cozy moments that reflect Oniel.',
    backHome: 'Back to Home',
    collections: {
      all: 'All Frames',
      'cozy-desk': 'Cozy Desk',
      'pastel-skies': 'Pastel Skies',
      'soft-wardrobe': 'Soft Wardrobe',
      'cafe-moments': 'Café Moments',
      other: 'Other',
    },
    imagePlaceholder: 'Upload photo via Admin',
    tapToView: 'Click frame to enlarge',
    closeModal: 'Close preview',
    prevFrame: 'Previous frame',
    nextFrame: 'Next frame',
    emptyTitle: 'No collage frames in this collection yet',
    emptyDesc:
      'You can pin new moodboard photos, captions, and pastel frames here anytime from the Admin Dashboard.',
    resetCollection: 'Show all frames',
    prevFavorites: 'My Favorites',
    nextMusic: 'Music Corner',
  },
  id: {
    kicker: 'Bab 04 · Kolase Visual',
    title: 'Moodboard',
    subtitle:
      'Kolase scrapbook bernuansa pastel berisi gambar inspirasi, palet lembut, dan suasana hangat khas Oniel.',
    backHome: 'Kembali ke Beranda',
    collections: {
      all: 'Semua Bingkai',
      'cozy-desk': 'Meja Nyaman',
      'pastel-skies': 'Langit Pastel',
      'soft-wardrobe': 'Gaya Lembut',
      'cafe-moments': 'Sudut Kafe',
      other: 'Lainnya',
    },
    imagePlaceholder: 'Unggah foto lewat Admin',
    tapToView: 'Klik bingkai untuk memperbesar',
    closeModal: 'Tutup pratinjau',
    prevFrame: 'Bingkai sebelumnya',
    nextFrame: 'Bingkai berikutnya',
    emptyTitle: 'Belum ada kolase di koleksi ini',
    emptyDesc:
      'Kamu bisa menempelkan foto moodboard, caption, dan pilihan warna bingkai kapan saja melalui Admin Dashboard.',
    resetCollection: 'Tampilkan semua bingkai',
    prevFavorites: 'Favoritku',
    nextMusic: 'Sudut Musik',
  },
} as const;

function MoodboardTile({
  item,
  index,
  onSelect,
}: {
  item: MoodboardItem;
  index: number;
  onSelect: (item: MoodboardItem) => void;
}) {
  const { language } = useLanguage();
  const copy = UI_TEXT[language];
  const [imageError, setImageError] = useState(false);

  const Icon = COLLECTION_ICONS[item.collection];
  const showImage = Boolean(item.imageUrl) && !imageError;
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
      className={`paper-shadow group block w-full rounded-2xl border border-line-soft p-3.5 text-left transition-all duration-200 hover:rotate-0 hover:-translate-y-1.5 hover:border-dusty-rose/50 hover:shadow-lg active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:rotate-0 cursor-pointer ${TONE_SURFACE[item.paletteTone]} ${tiltClass}`}
    >
      <div className="flex items-center justify-between gap-2 pb-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-line-soft bg-soft-white/80 px-2.5 py-1 text-xs font-semibold text-warm-brown">
          <Icon className="h-3.5 w-3.5 text-dusty-rose" aria-hidden="true" />
          <span>{copy.collections[item.collection]}</span>
        </span>
        <WashiTape tone="cream" className="w-14 -rotate-2" />
      </div>

      <div className="overflow-hidden rounded-xl border border-line-soft bg-soft-white">
        {showImage ? (
          <Image
            src={item.imageUrl ?? ''}
            alt={item.title[language]}
            width={600}
            height={600}
            unoptimized
            onError={() => setImageError(true)}
            className={`${FRAME_ASPECT[item.frameSize]} w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100`}
          />
        ) : (
          <div
            className={`${FRAME_ASPECT[item.frameSize]} flex w-full flex-col items-center justify-center bg-linear-to-br p-5 text-center ${TONE_PLACEHOLDER_GRADIENT[item.paletteTone]}`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-line-soft bg-soft-white/90 shadow-xs">
              <ImageIcon className="h-5 w-5 text-dusty-rose" aria-hidden="true" />
            </div>
            <p className="mt-3 text-xs font-medium text-warm-brown">
              {copy.imagePlaceholder}
            </p>
          </div>
        )}
      </div>

      <div className="mt-3 px-0.5">
        <h2 className="font-display text-lg font-semibold text-dark-text">
          {item.title[language]}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-warm-brown sm:text-sm">
          {item.caption[language]}
        </p>
        <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-dark-text/85 group-hover:underline underline-offset-4">
          <span>{copy.tapToView}</span>
          <ArrowRight
            className="h-3.5 w-3.5 text-warm-brown transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </p>
      </div>
    </button>
  );
}

function MoodboardLightboxPhoto({
  imageUrl,
  title,
  tone,
  placeholderText,
}: {
  imageUrl: string | null;
  title: string;
  tone: PastelTone;
  placeholderText: string;
}) {
  const [imageError, setImageError] = useState(false);

  if (imageUrl && !imageError) {
    return (
      <Image
        src={imageUrl}
        alt={title}
        width={960}
        height={720}
        unoptimized
        onError={() => setImageError(true)}
        className="max-h-[62vh] w-full bg-soft-white object-contain"
      />
    );
  }

  return (
    <div
      className={`flex aspect-4/3 w-full flex-col items-center justify-center bg-linear-to-br p-6 text-center ${TONE_PLACEHOLDER_GRADIENT[tone]}`}
    >
      <ImageIcon className="h-8 w-8 text-dusty-rose" aria-hidden="true" />
      <p className="mt-3 text-xs font-medium text-warm-brown">
        {placeholderText}
      </p>
    </div>
  );
}

export function MoodboardView({ items }: { items: MoodboardItem[] }) {
  const { language } = useLanguage();
  const copy = UI_TEXT[language];
  const [activeCollection, setActiveCollection] =
    useState<CollectionFilter>('all');
  const [selectedItem, setSelectedItem] = useState<MoodboardItem | null>(null);

  const counts = useMemo(() => {
    const map: Record<CollectionFilter, number> = {
      all: items.length,
      'cozy-desk': 0,
      'pastel-skies': 0,
      'soft-wardrobe': 0,
      'cafe-moments': 0,
      other: 0,
    };
    for (const item of items) {
      map[item.collection] += 1;
    }
    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    if (activeCollection === 'all') return items;
    return items.filter((item) => item.collection === activeCollection);
  }, [items, activeCollection]);

  const selectedIndex = useMemo(() => {
    if (!selectedItem) return -1;
    return filteredItems.findIndex((item) => item.id === selectedItem.id);
  }, [filteredItems, selectedItem]);

  useEffect(() => {
    if (!selectedItem) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedItem(null);
      } else if (event.key === 'ArrowLeft' && filteredItems.length > 1) {
        const idx = filteredItems.findIndex(
          (item) => item.id === selectedItem.id
        );
        if (idx !== -1) {
          const prevIdx =
            (idx - 1 + filteredItems.length) % filteredItems.length;
          setSelectedItem(filteredItems[prevIdx]);
        }
      } else if (event.key === 'ArrowRight' && filteredItems.length > 1) {
        const idx = filteredItems.findIndex(
          (item) => item.id === selectedItem.id
        );
        if (idx !== -1) {
          const nextIdx = (idx + 1) % filteredItems.length;
          setSelectedItem(filteredItems[nextIdx]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItem, filteredItems]);

  const handlePrev = () => {
    if (selectedIndex === -1 || filteredItems.length <= 1) return;
    const prevIdx =
      (selectedIndex - 1 + filteredItems.length) % filteredItems.length;
    setSelectedItem(filteredItems[prevIdx]);
  };

  const handleNext = () => {
    if (selectedIndex === -1 || filteredItems.length <= 1) return;
    const nextIdx = (selectedIndex + 1) % filteredItems.length;
    setSelectedItem(filteredItems[nextIdx]);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        kicker={copy.kicker}
        title={copy.title}
        subtitle={copy.subtitle}
        backLabel={copy.backHome}
        tapeTone="baby-blue"
      />

      {/* Collection Tabs */}
      <ScrollReveal>
        <section className="rounded-2xl border border-line-soft bg-soft-white/95 p-4 shadow-xs sm:p-5">
          <div
            role="tablist"
            aria-label="Moodboard collections"
            className="flex flex-wrap gap-2"
          >
            {COLLECTION_ORDER.map((collection) => {
              const isSelected = activeCollection === collection;
              const Icon =
                collection === 'all' ? ImageIcon : COLLECTION_ICONS[collection];
              return (
                <button
                  key={collection}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCollection(collection)}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 active:scale-[0.97] motion-reduce:transition-none cursor-pointer ${
                    isSelected
                      ? 'border-dusty-rose/60 bg-lavender text-dark-text shadow-xs'
                      : 'border-line-soft bg-soft-white text-warm-brown hover:bg-cream/80 hover:text-dark-text'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{copy.collections[collection]}</span>
                  <span className="tabular-nums opacity-75">
                    ({counts[collection]})
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </ScrollReveal>

      {/* Masonry Scrapbook Collage or Empty State */}
      <section className="mt-8">
        {filteredItems.length > 0 ? (
          <div className="columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
            {filteredItems.map((item, idx) => (
              <ScrollReveal
                key={item.id}
                delayMs={Math.min(idx * 40, 200)}
                className="break-inside-avoid"
              >
                <MoodboardTile
                  item={item}
                  index={idx}
                  onSelect={(chosen) => setSelectedItem(chosen)}
                />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <ScrollReveal>
            <StickyNoteCard
              tone="lavender"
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
                onClick={() => setActiveCollection('all')}
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border border-dusty-rose/40 bg-soft-white px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-blush/60 active:scale-[0.98] transition-all duration-150 cursor-pointer"
              >
                <span>{copy.resetCollection}</span>
              </button>
            </StickyNoteCard>
          </ScrollReveal>
        )}
      </section>

      {/* Bottom Chapter Links */}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-6">
        <Link
          href="/favorites"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-soft bg-cream px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-blush/50 active:scale-[0.98] transition-all duration-150"
        >
          <ArrowLeft className="h-4 w-4 text-warm-brown" aria-hidden="true" />
          <span>{copy.prevFavorites}</span>
        </Link>

        <Link
          href="/music"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-dusty-rose/40 bg-baby-blue px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-lavender/70 active:scale-[0.98] transition-all duration-150"
        >
          <span>{copy.nextMusic}</span>
          <ArrowRight className="h-4 w-4 text-warm-brown" aria-hidden="true" />
        </Link>
      </div>

      {/* Polaroid Lightbox Modal */}
      {selectedItem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title[language]}
          className="fixed inset-0 z-50 flex items-center justify-center bg-dark-text/50 p-4 backdrop-blur-xs"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className={`paper-shadow scrapbook-fade-in relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-line-soft p-5 sm:p-6 ${TONE_SURFACE[selectedItem.paletteTone]}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-warm-brown">
                <span>{copy.collections[selectedItem.collection]}</span>
                {selectedIndex !== -1 && filteredItems.length > 1 ? (
                  <span className="rounded-lg border border-line-soft bg-soft-white/80 px-2 py-0.5 tabular-nums">
                    {selectedIndex + 1} / {filteredItems.length}
                  </span>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label={copy.closeModal}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line-soft bg-soft-white text-dark-text hover:bg-blush active:scale-[0.96] transition-all duration-150 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-line-soft bg-soft-white p-2 shadow-xs">
              <MoodboardLightboxPhoto
                key={selectedItem.id}
                imageUrl={selectedItem.imageUrl}
                title={selectedItem.title[language]}
                tone={selectedItem.paletteTone}
                placeholderText={copy.imagePlaceholder}
              />
            </div>

            <div className="mt-4">
              <h2 className="font-display text-2xl font-semibold text-dark-text">
                {selectedItem.title[language]}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-dark-text/90">
                {selectedItem.caption[language]}
              </p>
            </div>

            {filteredItems.length > 1 && selectedIndex !== -1 ? (
              <div className="mt-5 flex items-center justify-between gap-3 border-t border-line-soft pt-4">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line-soft bg-soft-white px-4 py-2 text-xs font-semibold text-dark-text hover:bg-cream active:scale-[0.97] transition-all duration-150 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4 text-warm-brown" aria-hidden="true" />
                  <span>{copy.prevFrame}</span>
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line-soft bg-soft-white px-4 py-2 text-xs font-semibold text-dark-text hover:bg-cream active:scale-[0.97] transition-all duration-150 cursor-pointer"
                >
                  <span>{copy.nextFrame}</span>
                  <ArrowRight className="h-4 w-4 text-warm-brown" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}