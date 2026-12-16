'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CalendarHeart,
  Coffee,
  Disc3,
  Heart,
  Images,
  Mail,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import {
  CassetteDoodle,
  DiaryCoverDoodle,
  EnvelopeDoodle,
  StitchDivider,
  TeaCupDoodle,
} from '@/components/scrapbook/ScrapbookDoodles';
import { ScrollReveal } from '@/components/scrapbook/ScrollReveal';
import {
  PolaroidFrame,
  ScrapbookSticker,
  StickyNoteCard,
  WashiTape,
  type PastelTone,
} from '@/components/scrapbook/ScrapbookPrimitives';
import type { NavRouteKey } from '@/lib/i18n/translations';
import type { HomeContentOverrides } from '@/lib/supabase/queries';
import type {
  AboutProfileData,
  CurrentlyItem,
  FavoriteItem,
  MemoryItem,
  MusicTrackItem,
} from '@/types/content';

const FEATURED_CARD_KEYS: NavRouteKey[] = [
  'about',
  'favorites',
  'music',
  'moodboard',
  'memories',
  'funFacts',
  'currently',
  'timeline',
  'quiz',
  'letters',
];

const CARD_ICONS: Record<NavRouteKey, typeof Sparkles> = {
  home: Sparkles,
  about: UserRound,
  favorites: Heart,
  moodboard: Images,
  music: Disc3,
  memories: BookOpen,
  funFacts: Sparkles,
  currently: Coffee,
  timeline: CalendarHeart,
  quiz: Sparkles,
  letters: Mail,
};

const TAPE_ACCENTS: PastelTone[] = [
  'cream',
  'lavender',
  'blush',
  'sage',
  'baby-blue',
];

interface HomeViewProps {
  memories: MemoryItem[];
  favorites: FavoriteItem[];
  currently: CurrentlyItem[];
  tracks?: MusicTrackItem[];
  profile?: AboutProfileData | null;
  homeConfig?: HomeContentOverrides;
}

export function HomeView({
  memories,
  favorites,
  currently,
  tracks = [],
  profile = null,
  homeConfig,
}: HomeViewProps) {
  const { language, t } = useLanguage();
  const navByKey = new Map(t.nav.items.map((item) => [item.key, item]));
  const sectionCards = FEATURED_CARD_KEYS.map((key) => navByKey.get(key)!);

  const pickText = (
    override: { en: string; id: string } | undefined,
    fallback: string
  ) => {
    if (!override) return fallback;
    const preferred =
      language === 'id'
        ? override.id || override.en
        : override.en || override.id;
    return preferred.trim() || fallback;
  };

  const profileTagline =
    (language === 'id'
      ? profile?.tagline.id || profile?.tagline.en
      : profile?.tagline.en || profile?.tagline.id
    )?.trim() ?? '';

  const profileIntro =
    (language === 'id'
      ? profile?.introduction.id || profile?.introduction.en
      : profile?.introduction.en || profile?.introduction.id
    )?.trim() ?? '';

  const profileNicknameFallback = profile?.nickname?.trim()
    ? language === 'id'
      ? `Atau akrab disapa ${profile.nickname.trim()}`
      : `Usually called ${profile.nickname.trim()}`
    : t.home.nicknameLine;

  const greetingBadge = pickText(
    homeConfig?.greetingBadge,
    t.home.greetingBadge
  );
  const characterName = pickText(
    homeConfig?.characterName,
    profile?.fullName?.trim() || t.home.characterName
  );
  const nicknameLine = pickText(
    homeConfig?.nicknameLine,
    profileNicknameFallback
  );
  const tagline = pickText(
    homeConfig?.tagline,
    profileTagline || t.home.tagline
  );
  const intro = pickText(homeConfig?.intro, profileIntro || t.home.intro);

  const polaroidImageUrl =
    homeConfig?.polaroidImageUrl?.trim() || profile?.avatarUrl?.trim() || '';
  const polaroidCaption = pickText(
    homeConfig?.polaroidCaption,
    t.home.polaroidCaption
  );
  const polaroidSubcaption = pickText(
    homeConfig?.polaroidSubcaption,
    t.home.polaroidSubcaption
  );

  const exploreTitle = pickText(homeConfig?.exploreTitle, t.home.exploreTitle);
  const exploreSubtitle = pickText(
    homeConfig?.exploreSubtitle,
    t.home.exploreSubtitle
  );
  const previewTitle = pickText(homeConfig?.previewTitle, t.home.previewTitle);
  const previewSubtitle = pickText(
    homeConfig?.previewSubtitle,
    t.home.previewSubtitle
  );
  const primaryCta = pickText(homeConfig?.ctaPrimary, t.home.primaryCta);
  const secondaryCta = pickText(homeConfig?.ctaSecondary, t.home.secondaryCta);

  const featuredTrack =
    tracks.find((track) => track.isFeatured) ?? tracks[0] ?? null;
  const currentMood = currently[0] ?? null;

  const emptyPreviewText =
    language === 'id'
      ? 'Belum ada catatan yang dipublikasikan.'
      : 'No published entries yet.';

  const deskLabel =
    language === 'id' ? 'Di Meja Oniel Hari Ini' : "On Oniel's Desk Today";
  const deskStickerLabel =
    language === 'id' ? 'Edisi Buku Harian' : 'Scrapbook Edition';
  const moodLabel = language === 'id' ? 'Sedang Sibuk' : 'Currently Into';
  const trackLabel = language === 'id' ? 'Lagu Pilihan' : 'Desk Track';
  const funPromptTitle =
    language === 'id'
      ? 'Sudah siap mengetes seberapa kenal kamu dengan Oniel?'
      : 'Ready to see how well you know Oniel?';
  const funPromptDesc =
    language === 'id'
      ? 'Jawab kuis interaktif singkat atau titipkan surat hangat di guestbook.'
      : 'Try the interactive quiz or leave a cozy little note in the guestbook.';
  const takeQuizLabel = language === 'id' ? 'Mulai Kuis' : 'Play Quiz';

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:py-14">
      {/* Hero Cover Section */}
      <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="min-w-0 space-y-5 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-xl border border-line-soft bg-blush px-3.5 py-1.5 text-xs font-semibold text-dark-text">
              <Sparkles
                className="h-3.5 w-3.5 text-warm-brown"
                aria-hidden="true"
              />
              <span>{greetingBadge}</span>
            </div>
            <ScrapbookSticker
              icon="star"
              tone="cream"
              label={deskStickerLabel}
            />
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-4xl font-bold tracking-tight text-dark-text sm:text-5xl lg:text-6xl">
              {characterName}
            </h1>
            <p className="font-display text-xl italic text-warm-brown sm:text-2xl">
              {nicknameLine}
            </p>
          </div>

          <p className="font-display text-lg font-medium text-dark-text sm:text-xl">
            “{tagline}”
          </p>

          <p className="max-w-xl text-sm leading-relaxed text-warm-brown sm:text-base">
            {intro}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/about"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-dusty-rose/50 bg-blush px-5 py-2.5 text-sm font-semibold text-dark-text transition-all duration-150 hover:bg-dusty-rose/30 active:scale-[0.98]"
            >
              <span>{primaryCta}</span>
              <ArrowRight
                className="h-4 w-4 text-warm-brown"
                aria-hidden="true"
              />
            </Link>

            <Link
              href="/letters"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-soft bg-cream px-5 py-2.5 text-sm font-semibold text-dark-text transition-all duration-150 hover:bg-lavender/60 active:scale-[0.98]"
            >
              <Mail className="h-4 w-4 text-warm-brown" aria-hidden="true" />
              <span>{secondaryCta}</span>
            </Link>
          </div>
        </div>

        {/* Hero Polaroid + Desk Memo Widget */}
        <div className="mx-auto w-full max-w-sm space-y-4 lg:col-span-5 lg:max-w-none">
          <PolaroidFrame
            caption={polaroidCaption}
            subcaption={polaroidSubcaption}
            tilt="right"
            tapeTone="lavender"
          >
            {polaroidImageUrl ? (
              <div className="relative aspect-4/3 w-full overflow-hidden bg-blush/30">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={polaroidImageUrl}
                  alt={characterName}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              </div>
            ) : (
              <div className="relative flex aspect-4/3 w-full flex-col items-center justify-center overflow-hidden bg-linear-to-br from-blush/70 via-soft-white to-baby-blue/70 p-4 text-center">
                <DiaryCoverDoodle />
                <p className="mt-1 font-display text-base font-semibold text-dark-text">
                  {t.brand}
                </p>
                <p className="mt-0.5 max-w-xs text-xs leading-relaxed text-warm-brown">
                  {tagline}
                </p>
              </div>
            )}
          </PolaroidFrame>

          {/* Mini Desk Note: Current Mood & Track */}
          {currentMood || featuredTrack ? (
            <StickyNoteCard
              tone="cream"
              clip="paperclip"
              interactive
              className="p-4 sm:p-5"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wide text-warm-brown">
                {deskLabel}
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {currentMood ? (
                  <Link
                    href="/currently"
                    className="rounded-xl border border-line-soft bg-soft-white/90 px-3 py-2.5 transition-colors hover:border-dusty-rose/50"
                  >
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-warm-brown">
                      <Coffee
                        className="h-3 w-3 text-dusty-rose"
                        aria-hidden="true"
                      />
                      <span>{moodLabel}</span>
                    </span>
                    <p className="mt-0.5 truncate text-xs font-semibold text-dark-text">
                      {currentMood.title[language]}
                    </p>
                  </Link>
                ) : null}

                {featuredTrack ? (
                  <Link
                    href="/music"
                    className="rounded-xl border border-line-soft bg-soft-white/90 px-3 py-2.5 transition-colors hover:border-dusty-rose/50"
                  >
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-warm-brown">
                      <Disc3
                        className="h-3 w-3 text-dusty-rose"
                        aria-hidden="true"
                      />
                      <span>{trackLabel}</span>
                    </span>
                    <p className="mt-0.5 truncate text-xs font-semibold text-dark-text">
                      {featuredTrack.title} · {featuredTrack.artist}
                    </p>
                  </Link>
                ) : null}
              </div>
            </StickyNoteCard>
          ) : null}
        </div>
      </section>

      <StitchDivider className="mt-14 sm:mt-16" />

      {/* Explore Chapters */}
      <section className="mt-10 sm:mt-12">
        <ScrollReveal>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-semibold text-dark-text sm:text-3xl">
                {exploreTitle}
              </h2>
              <p className="max-w-2xl text-sm text-warm-brown sm:text-base">
                {exploreSubtitle}
              </p>
            </div>
            <WashiTape
              tone="sage"
              className="hidden rotate-1 sm:inline-block"
            />
          </div>
        </ScrollReveal>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {sectionCards.map((item, idx) => {
            const Icon = CARD_ICONS[item.key];
            const tapeTone = TAPE_ACCENTS[idx % TAPE_ACCENTS.length];
            return (
              <ScrollReveal key={item.key} delayMs={Math.min(idx * 35, 240)}>
                <Link
                  href={item.href}
                  className="group block h-full min-w-0 rounded-2xl transition-transform duration-150 active:scale-[0.98]"
                >
                  <StickyNoteCard
                    tone={item.tone}
                    interactive
                    className="flex h-full flex-col justify-between pt-6"
                  >
                    <WashiTape
                      tone={tapeTone}
                      className="absolute -top-2.5 left-1/2 w-16 -translate-x-1/2 -rotate-2"
                    />
                    <div>
                      <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line-soft bg-soft-white/90 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3 motion-reduce:transition-none">
                        <Icon
                          className="h-4 w-4 text-warm-brown"
                          aria-hidden="true"
                        />
                      </div>
                      <h3 className="mt-3 font-display text-lg font-semibold text-dark-text">
                        {item.label}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-warm-brown">
                        {item.shortDesc}
                      </p>
                    </div>

                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-dark-text underline-offset-4 group-hover:underline">
                      <span>{t.home.openSection}</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
                        aria-hidden="true"
                      />
                    </span>
                  </StickyNoteCard>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      <StitchDivider className="mt-14 sm:mt-16" />

      {/* Preview Cards */}
      <section className="mt-10 sm:mt-12">
        <ScrollReveal>
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold text-dark-text sm:text-3xl">
              {previewTitle}
            </h2>
            <p className="max-w-2xl text-sm text-warm-brown sm:text-base">
              {previewSubtitle}
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Preview Little Memories */}
          <ScrollReveal delayMs={40}>
            <StickyNoteCard
              tone="blush"
              interactive
              clip="corner-tape"
              className="flex h-full flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold text-dark-text">
                    {t.home.memoriesPreview.label}
                  </h3>
                  <BookOpen
                    className="h-4 w-4 text-warm-brown"
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-4 space-y-3">
                  {memories.length > 0 ? (
                    memories.slice(0, 2).map((memory) => (
                      <div
                        key={memory.id}
                        className="rounded-xl border border-line-soft bg-soft-white/90 p-3.5"
                      >
                        <p className="text-xs font-medium text-warm-brown">
                          {memory.dateLabel[language]}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-dark-text">
                          {memory.title[language]}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-warm-brown">
                          {memory.story[language]}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center rounded-xl border border-dashed border-line-soft bg-soft-white/80 p-4 text-center">
                      <EnvelopeDoodle className="h-12 w-16" />
                      <p className="mt-2 text-xs text-warm-brown">
                        {emptyPreviewText}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <Link
                href="/memories"
                className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-dark-text underline-offset-4 hover:underline"
              >
                <span>{t.home.memoriesPreview.viewAll}</span>
                <ArrowRight
                  className="h-4 w-4 text-warm-brown"
                  aria-hidden="true"
                />
              </Link>
            </StickyNoteCard>
          </ScrollReveal>

          {/* Preview My Favorites */}
          <ScrollReveal delayMs={90}>
            <StickyNoteCard
              tone="lavender"
              interactive
              clip="paperclip"
              className="flex h-full flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold text-dark-text">
                    {t.home.favoritesPreview.label}
                  </h3>
                  <Heart
                    className="h-4 w-4 text-warm-brown"
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-4 space-y-3">
                  {favorites.length > 0 ? (
                    favorites.slice(0, 3).map((fav) => (
                      <div
                        key={fav.id}
                        className="rounded-xl border border-line-soft bg-soft-white/90 p-3.5"
                      >
                        <p className="text-xs font-medium uppercase text-warm-brown">
                          {fav.category}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-dark-text">
                          {fav.title}
                        </p>
                        <p className="mt-1 line-clamp-1 text-xs text-warm-brown">
                          {fav.note[language]}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center rounded-xl border border-dashed border-line-soft bg-soft-white/80 p-4 text-center">
                      <CassetteDoodle className="h-12 w-16" />
                      <p className="mt-2 text-xs text-warm-brown">
                        {emptyPreviewText}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <Link
                href="/favorites"
                className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-dark-text underline-offset-4 hover:underline"
              >
                <span>{t.home.favoritesPreview.viewAll}</span>
                <ArrowRight
                  className="h-4 w-4 text-warm-brown"
                  aria-hidden="true"
                />
              </Link>
            </StickyNoteCard>
          </ScrollReveal>

          {/* Preview Currently */}
          <ScrollReveal delayMs={140}>
            <StickyNoteCard
              tone="cream"
              interactive
              stitched
              className="flex h-full flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold text-dark-text">
                    {t.home.currentlyPreview.label}
                  </h3>
                  <Coffee
                    className="h-4 w-4 text-warm-brown"
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-4">
                  {currently.length > 0 ? (
                    <div className="divide-y divide-line-soft rounded-xl border border-line-soft bg-soft-white/90 px-3.5">
                      {currently.slice(0, 4).map((item) => (
                        <div key={item.id} className="py-3">
                          <p className="text-xs font-medium uppercase text-warm-brown">
                            {item.activityType}
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-dark-text">
                            {item.title[language]}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center rounded-xl border border-dashed border-line-soft bg-soft-white/80 p-4 text-center">
                      <TeaCupDoodle />
                      <p className="mt-2 text-xs text-warm-brown">
                        {emptyPreviewText}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <Link
                href="/currently"
                className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-dark-text underline-offset-4 hover:underline"
              >
                <span>{t.home.currentlyPreview.viewAll}</span>
                <ArrowRight
                  className="h-4 w-4 text-warm-brown"
                  aria-hidden="true"
                />
              </Link>
            </StickyNoteCard>
          </ScrollReveal>
        </div>
      </section>

      {/* Interactive Callout Strip */}
      <ScrollReveal className="mt-12" delayMs={80}>
        <StickyNoteCard tone="sage" stitched className="p-5 sm:p-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="hidden shrink-0 sm:block">
                <TeaCupDoodle className="h-12 w-14" />
              </div>
              <div>
                <h2 className="font-display text-xl font-semibold text-dark-text">
                  {funPromptTitle}
                </h2>
                <p className="mt-1 text-sm text-warm-brown">{funPromptDesc}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/quiz"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-dusty-rose/40 bg-soft-white px-4 py-2 text-sm font-semibold text-dark-text transition-all duration-150 hover:bg-blush/60 active:scale-[0.98]"
              >
                <Sparkles
                  className="h-4 w-4 text-dusty-rose"
                  aria-hidden="true"
                />
                <span>{takeQuizLabel}</span>
              </Link>
              <Link
                href="/letters"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line-soft bg-cream px-4 py-2 text-sm font-semibold text-dark-text transition-all duration-150 hover:bg-soft-white active:scale-[0.98]"
              >
                <Mail className="h-4 w-4 text-warm-brown" aria-hidden="true" />
                <span>{secondaryCta}</span>
              </Link>
            </div>
          </div>
        </StickyNoteCard>
      </ScrollReveal>
    </div>
  );
}