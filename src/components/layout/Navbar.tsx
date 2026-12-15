'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe, Menu, Sparkles, X } from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import type { NavRouteKey } from '@/lib/i18n/translations';

const PRIMARY_DESKTOP_KEYS: NavRouteKey[] = [
  'home',
  'about',
  'favorites',
  'memories',
  'letters',
];

const MORE_DESKTOP_KEYS: NavRouteKey[] = [
  'moodboard',
  'music',
  'funFacts',
  'currently',
  'timeline',
  'quiz',
];

const MOBILE_GROUPS: Array<{
  groupKey: 'about' | 'tastes' | 'stories';
  keys: NavRouteKey[];
}> = [
  { groupKey: 'about', keys: ['home', 'about', 'currently', 'funFacts'] },
  { groupKey: 'tastes', keys: ['favorites', 'music', 'moodboard'] },
  { groupKey: 'stories', keys: ['memories', 'timeline', 'quiz', 'letters'] },
];

export function Navbar() {
  const pathname = usePathname();
  const { t, toggleLanguage } = useLanguage();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
        setMoreOpen(false);
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setMoreOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const navByKey = new Map(t.nav.items.map((item) => [item.key, item]));
  const primaryItems = PRIMARY_DESKTOP_KEYS.map((key) => navByKey.get(key)!);
  const moreItems = MORE_DESKTOP_KEYS.map((key) => navByKey.get(key)!);
  const isMoreActive = moreItems.some((item) => item.href === pathname);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-line-soft bg-soft-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:gap-8">
          {/* Brand Title */}
          <Link
            href="/"
            onClick={() => {
              setDrawerOpen(false);
              setMoreOpen(false);
            }}
            className="group inline-flex min-h-10 min-w-0 items-center gap-2 rounded-xl px-1 font-display text-lg font-semibold tracking-tight text-dark-text whitespace-nowrap transition-transform duration-150 active:scale-[0.98] motion-reduce:transition-none sm:text-xl"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-dusty-rose/40 bg-blush text-dark-text transition-transform duration-200 group-hover:rotate-12 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
            >
              <Sparkles className="h-3.5 w-3.5 text-warm-brown" />
            </span>
            <span className="truncate">{t.brand}</span>
          </Link>

          {/* Desktop Horizontal Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-4"
          >
            {primaryItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex min-h-10 items-center whitespace-nowrap shrink-0 rounded-xl px-3 py-1.5 text-sm font-medium transition-all duration-150 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 ${
                    isActive
                      ? 'border border-dusty-rose/40 bg-blush text-dark-text shadow-xs'
                      : 'border border-transparent text-warm-brown hover:bg-blush/50 hover:text-dark-text'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* More Pages Dropdown */}
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((prev) => !prev)}
                className={`inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border px-3 py-1.5 text-sm font-medium transition-all duration-150 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 cursor-pointer ${
                  isMoreActive || moreOpen
                    ? 'border-dusty-rose/40 bg-lavender text-dark-text shadow-xs'
                    : 'border-transparent text-warm-brown hover:bg-lavender/50 hover:text-dark-text'
                }`}
              >
                <span>{t.nav.moreLabel}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-150 motion-reduce:transition-none ${
                    moreOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {moreOpen ? (
                <div className="paper-shadow scrapbook-fade-in absolute right-0 mt-2 w-64 rounded-2xl border border-line-soft bg-soft-white p-2">
                  {moreItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.key}
                        href={item.href}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => setMoreOpen(false)}
                        className={`block rounded-xl px-3 py-2.5 transition-all duration-150 active:scale-[0.99] motion-reduce:transition-none ${
                          isActive
                            ? 'bg-blush/80 text-dark-text'
                            : 'hover:bg-cream/80 text-dark-text'
                        }`}
                      >
                        <p className="text-sm font-semibold leading-snug">
                          {item.label}
                        </p>
                        <p className="mt-0.5 text-xs text-warm-brown">
                          {item.shortDesc}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </nav>

          {/* Right Actions: Language Switcher & Mobile Hamburger */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={t.switchAriaLabel}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-line-soft bg-cream px-3 py-1.5 text-xs font-semibold text-dark-text whitespace-nowrap shrink-0 hover:bg-blush/70 active:scale-[0.97] transition-all duration-150 motion-reduce:transition-none motion-reduce:active:scale-100 cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
              <span>{t.languageLabel}</span>
              <span className="text-warm-brown" aria-hidden="true">
                /
              </span>
              <span className="text-warm-brown">{t.switchToLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={t.nav.openMenu}
              aria-expanded={drawerOpen}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line-soft bg-blush/60 text-dark-text hover:bg-blush active:scale-[0.96] transition-all duration-150 motion-reduce:transition-none cursor-pointer lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {drawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex justify-end lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          {/* Backdrop */}
          <button
            type="button"
            aria-label={t.nav.closeMenu}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-dark-text/30 backdrop-blur-xs"
          />

          {/* Drawer Panel */}
          <div className="scrapbook-fade-in relative z-10 flex h-full w-[86vw] max-w-xs flex-col overflow-y-auto border-l border-line-soft bg-soft-white p-5 shadow-xl">
            <div className="flex items-center justify-between gap-3 border-b border-line-soft pb-4">
              <span className="font-display text-lg font-semibold text-dark-text">
                {t.brand}
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={t.nav.closeMenu}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line-soft bg-blush/50 text-dark-text hover:bg-blush active:scale-[0.96] transition-all duration-150 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 flex-1 space-y-6">
              {MOBILE_GROUPS.map((group) => (
                <div key={group.groupKey}>
                  <p className="px-2 text-xs font-semibold text-warm-brown">
                    {t.nav.groups[group.groupKey]}
                  </p>
                  <div className="mt-2 space-y-1">
                    {group.keys.map((key) => {
                      const item = navByKey.get(key)!;
                      const isActive = pathname === item.href;
                      return (
                        <Link
                          key={item.key}
                          href={item.href}
                          aria-current={isActive ? 'page' : undefined}
                          onClick={() => setDrawerOpen(false)}
                          className={`flex min-h-11 items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-all duration-150 active:scale-[0.98] motion-reduce:transition-none ${
                            isActive
                              ? 'bg-blush text-dark-text font-semibold'
                              : 'text-dark-text hover:bg-cream/80'
                          }`}
                        >
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-line-soft pt-4">
              <button
                type="button"
                onClick={toggleLanguage}
                aria-label={t.switchAriaLabel}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-line-soft bg-cream px-4 py-2.5 text-sm font-semibold text-dark-text hover:bg-blush/60 active:scale-[0.98] transition-all duration-150 cursor-pointer"
              >
                <Globe className="h-4 w-4 text-warm-brown" aria-hidden="true" />
                <span>
                  {t.languageLabel} → {t.switchToLabel}
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}