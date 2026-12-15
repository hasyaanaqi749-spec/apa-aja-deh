'use client';

import Link from 'next/link';
import { ArrowLeft, BookOpen, Mail } from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { EnvelopeDoodle } from '@/components/scrapbook/ScrapbookDoodles';
import {
  ScrapbookSticker,
  StickyNoteCard,
  WashiTape,
} from '@/components/scrapbook/ScrapbookPrimitives';

export default function NotFoundPage() {
  const { language } = useLanguage();

  const copy =
    language === 'id'
      ? {
          badge: '404 · Halaman Kosong',
          title: 'Halaman diary ini belum ditulis',
          desc: 'Sepertinya alamat halaman yang kamu cari terselip atau belum ada di buku harian Oniel.',
          backHome: 'Kembali ke Beranda',
          openLetters: 'Tulis Surat untuk Oniel',
        }
      : {
          badge: '404 · Blank Page',
          title: 'This diary page hasn’t been written yet',
          desc: 'It looks like the page you were looking for was tucked away or doesn’t exist in Oniel’s Diary.',
          backHome: 'Back to Home',
          openLetters: 'Write a Letter',
        };

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-2xl items-center justify-center px-4 py-12 sm:px-6">
      <StickyNoteCard
        tone="blush"
        stitched
        clip="paperclip"
        className="w-full text-center"
      >
        <div className="flex justify-center -mt-9 mb-3">
          <WashiTape tone="lavender" className="-rotate-2" />
        </div>

        <div className="flex justify-center">
          <ScrapbookSticker icon="sparkle" tone="cream" label={copy.badge} />
        </div>

        <div className="mt-5 flex justify-center">
          <EnvelopeDoodle />
        </div>

        <h1 className="mt-4 font-display text-3xl font-bold text-dark-text sm:text-4xl">
          {copy.title}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-warm-brown sm:text-base">
          {copy.desc}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-dusty-rose/40 bg-soft-white px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-cream active:scale-[0.98] transition-all duration-150"
          >
            <ArrowLeft className="h-4 w-4 text-warm-brown" aria-hidden="true" />
            <span>{copy.backHome}</span>
          </Link>

          <Link
            href="/letters"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-soft bg-cream px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-lavender/60 active:scale-[0.98] transition-all duration-150"
          >
            <Mail className="h-4 w-4 text-warm-brown" aria-hidden="true" />
            <span>{copy.openLetters}</span>
          </Link>

          <Link
            href="/memories"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-soft bg-soft-white/90 px-4 py-2.5 text-sm font-semibold text-warm-brown hover:text-dark-text active:scale-[0.98] transition-all duration-150"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>{language === 'id' ? 'Kenangan' : 'Memories'}</span>
          </Link>
        </div>
      </StickyNoteCard>
    </div>
  );
}