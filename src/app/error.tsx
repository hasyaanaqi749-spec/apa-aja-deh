'use client';

import Link from 'next/link';
import { Home, RotateCcw } from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { DiaryCoverDoodle } from '@/components/scrapbook/ScrapbookDoodles';
import {
  StickyNoteCard,
  WashiTape,
} from '@/components/scrapbook/ScrapbookPrimitives';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ reset }: ErrorPageProps) {
  const { language } = useLanguage();

  const isId = language === 'id';
  const badge = isId ? 'Ada Sedikit Gangguan' : 'A Little Hiccup';
  const title = isId
    ? 'Halaman ini sempat terselip'
    : 'This diary page slipped out of place';
  const description = isId
    ? 'Koneksi atau server sedang butuh waktu sebentar. Coba muat ulang halaman ini atau kembali ke beranda.'
    : 'Something paused while loading this page. Try refreshing in a moment or head back to the home cover.';
  const retryLabel = isId ? 'Coba Muat Ulang' : 'Try Again';
  const homeLabel = isId ? 'Kembali ke Beranda' : 'Back to Home';

  return (
    <div className="mx-auto flex min-h-[65vh] w-full max-w-2xl items-center justify-center px-4 py-12 sm:px-6">
      <StickyNoteCard
        tone="blush"
        stitched
        className="w-full p-6 text-center sm:p-10"
      >
        <WashiTape
          tone="lavender"
          className="mx-auto -mt-9 mb-4 w-24 -rotate-2"
        />

        <div className="mx-auto mb-3 flex justify-center">
          <DiaryCoverDoodle />
        </div>

        <span className="inline-block rounded-xl border border-line-soft bg-soft-white px-3 py-1 text-xs font-semibold text-warm-brown">
          {badge}
        </span>

        <h1 className="mt-4 font-display text-2xl font-bold text-dark-text sm:text-3xl">
          {title}
        </h1>

        <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-warm-brown">
          {description}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-dusty-rose/50 bg-soft-white px-5 py-2.5 text-sm font-semibold text-dark-text transition-all duration-150 hover:bg-cream active:scale-[0.98]"
          >
            <RotateCcw className="h-4 w-4 text-dusty-rose" aria-hidden="true" />
            <span>{retryLabel}</span>
          </button>

          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-soft bg-cream px-5 py-2.5 text-sm font-semibold text-dark-text transition-all duration-150 hover:bg-soft-white active:scale-[0.98]"
          >
            <Home className="h-4 w-4 text-warm-brown" aria-hidden="true" />
            <span>{homeLabel}</span>
          </Link>
        </div>
      </StickyNoteCard>
    </div>
  );
}