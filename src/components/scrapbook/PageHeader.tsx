import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { WashiTape } from '@/components/scrapbook/ScrapbookPrimitives';

interface PageHeaderProps {
  kicker: string;
  title: string;
  subtitle: string;
  backHref?: string;
  backLabel?: string;
  tapeTone?: 'blush' | 'lavender' | 'baby-blue' | 'sage' | 'cream';
}

export function PageHeader({
  kicker,
  title,
  subtitle,
  backHref = '/',
  backLabel = 'Back to Home',
  tapeTone = 'blush',
}: PageHeaderProps) {
  return (
    <header className="mb-10 rounded-2xl border border-line-soft bg-soft-white/95 p-6 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-line-soft bg-cream px-3.5 py-1.5 text-xs font-semibold text-dark-text hover:bg-blush/60 transition-colors duration-150"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>
        <WashiTape tone={tapeTone} className="rotate-1" />
      </div>

      <p className="mt-5 text-xs font-semibold text-warm-brown">{kicker}</p>
      <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-dark-text sm:text-4xl">
        {title}
      </h1>
      <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-warm-brown sm:text-base">
        {subtitle}
      </p>
    </header>
  );
}