'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { PWAInstallButton } from '@/components/pwa/PWAInstallButton';
import { WashiTape } from '@/components/scrapbook/ScrapbookPrimitives';

export function Footer() {
  const { t } = useLanguage();
  const quickLinks = t.nav.items.slice(0, 6);

  return (
    <footer className="mt-16 border-t border-line-soft bg-blush/35">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 rounded-2xl border border-line-soft bg-soft-white/90 p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-md space-y-2">
            <WashiTape tone="lavender" className="-rotate-1 mb-1" />
            <div className="flex items-center gap-2">
              <Heart
                className="h-4 w-4 text-dusty-rose"
                aria-hidden="true"
              />
              <p className="font-display text-lg font-semibold text-dark-text">
                {t.footer.title}
              </p>
            </div>
            <p className="text-sm leading-relaxed text-warm-brown">
              {t.footer.note}
            </p>
            <p className="text-xs text-warm-brown">{t.footer.subnote}</p>
            <PWAInstallButton />
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm sm:grid-cols-3">
            {quickLinks.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className="py-1 text-warm-brown underline-offset-4 transition-colors duration-150 hover:text-dark-text hover:underline"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-warm-brown">
          © 2026 {t.footer.title} · Ohyul Kwon
        </p>
      </div>
    </footer>
  );
}