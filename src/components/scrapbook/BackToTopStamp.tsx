'use client';

import { useEffect, useState } from 'react';
import { ArrowUp, Sparkles } from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';

export function BackToTopStamp() {
  const { language } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 320);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!visible) {
    return null;
  }

  const label = language === 'id' ? 'Ke Atas' : 'Top';
  const ariaLabel =
    language === 'id' ? 'Kembali ke atas halaman' : 'Back to top of page';

  const scrollToTop = () => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={ariaLabel}
      className="paper-shadow scrapbook-fade-in fixed right-4 bottom-5 z-30 inline-flex min-h-11 items-center gap-1.5 rounded-2xl border border-dusty-rose/50 bg-soft-white/95 px-3.5 py-2 text-xs font-semibold text-dark-text backdrop-blur-xs hover:-translate-y-0.5 hover:bg-blush/80 active:scale-[0.96] transition-all duration-150 motion-reduce:transition-none motion-reduce:hover:translate-y-0 cursor-pointer sm:right-6 sm:bottom-6"
    >
      <Sparkles className="h-3.5 w-3.5 text-dusty-rose" aria-hidden="true" />
      <span>{label}</span>
      <ArrowUp className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
    </button>
  );
}