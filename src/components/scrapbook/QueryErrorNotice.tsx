'use client';

import { AlertCircle } from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';

export function QueryErrorNotice({ error }: { error: string | null }) {
  const { language } = useLanguage();
  if (!error) return null;

  const heading =
    language === 'id'
      ? 'Gagal memuat sebagian data dari database'
      : 'Could not load some data from the database';

  return (
    <div
      role="alert"
      className="mx-auto mb-6 flex max-w-6xl items-start gap-3 rounded-2xl border border-dusty-rose/60 bg-blush/60 px-4 py-3 text-sm text-dark-text"
    >
      <AlertCircle
        className="mt-0.5 h-4 w-4 shrink-0 text-warm-brown"
        aria-hidden="true"
      />
      <div>
        <p className="font-semibold">{heading}</p>
        <p className="mt-0.5 text-xs text-warm-brown">{error}</p>
      </div>
    </div>
  );
}