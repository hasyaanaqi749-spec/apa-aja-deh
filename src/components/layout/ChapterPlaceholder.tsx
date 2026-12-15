'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import {
  StickyNoteCard,
  WashiTape,
} from '@/components/scrapbook/ScrapbookPrimitives';
import type { NavRouteKey } from '@/lib/i18n/translations';

export function ChapterPlaceholder({ routeKey }: { routeKey: NavRouteKey }) {
  const { t } = useLanguage();
  const pageInfo = t.nav.items.find((item) => item.key === routeKey);

  if (!pageInfo) return null;

  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <StickyNoteCard tone={pageInfo.tone} className="p-6 sm:p-10">
        <div className="flex justify-start -mt-9 mb-4">
          <WashiTape tone="cream" className="-rotate-2" />
        </div>

        <p className="text-xs font-semibold text-warm-brown">
          {t.placeholderPage.comingSoonTitle}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-dark-text sm:text-4xl">
          {pageInfo.label}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-dark-text/90">
          {pageInfo.shortDesc}
        </p>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-warm-brown">
          {t.placeholderPage.comingSoonBody}
        </p>

        <div className="mt-8">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-soft bg-soft-white px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-blush/50 transition-colors duration-150"
          >
            <ArrowLeft className="h-4 w-4 text-warm-brown" aria-hidden="true" />
            <span>{t.placeholderPage.backHome}</span>
          </Link>
        </div>
      </StickyNoteCard>
    </section>
  );
}