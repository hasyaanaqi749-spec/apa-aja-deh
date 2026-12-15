'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowRight,
  BookHeart,
  Camera,
  HeartHandshake,
  Mail,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { PageHeader } from '@/components/scrapbook/PageHeader';
import { QueryErrorNotice } from '@/components/scrapbook/QueryErrorNotice';
import {
  StitchDivider,
  TeaCupDoodle,
} from '@/components/scrapbook/ScrapbookDoodles';
import { ScrollReveal } from '@/components/scrapbook/ScrollReveal';
import {
  PolaroidFrame,
  ScrapbookSticker,
  StickyNoteCard,
  WashiTape,
} from '@/components/scrapbook/ScrapbookPrimitives';
import type { AboutProfileData } from '@/types/content';

const UI_TEXT = {
  en: {
    kicker: 'Chapter 02 · Personal Profile',
    title: 'About Me',
    subtitle: 'Getting to know Ohyul Kwon, warmly known as Oniel.',
    backHome: 'Back to Home',
    photoPlaceholderTitle: 'No Profile Photo Yet',
    photoPlaceholderHint: 'Upload Oniel’s portrait later via Admin Dashboard',
    introHeading: 'Profile Introduction',
    stickerNote: 'Character Sheet',
    quickLabels: {
      birthday: 'Birthday',
      mbti: 'MBTI',
      zodiac: 'Zodiac',
      note: 'Profile Note',
    },
    descriptionHeading: 'Personal Description',
    personalityHeading: 'Personality',
    backgroundHeading: 'Personal Background',
    extraHeading: 'Additional Notes',
    extraSubtitle:
      'Flexible profile details from Supabase—easy to add, edit, or remove from the Admin Dashboard.',
    emptyExtra: 'No additional profile details published yet.',
    emptyProfileTitle: 'Profile not published yet',
    emptyProfileDesc:
      'Ohyul Kwon’s profile is currently empty or saved as a draft. Publish it from the Admin Dashboard to show it here.',
    nextFavorites: 'Explore My Favorites',
    nextLetters: 'Leave a Letter',
  },
  id: {
    kicker: 'Bab 02 · Profil Personal',
    title: 'Tentang Aku',
    subtitle: 'Mengenal lebih dekat Ohyul Kwon, yang akrab dipanggil Oniel.',
    backHome: 'Kembali ke Beranda',
    photoPlaceholderTitle: 'Belum Ada Foto Profil',
    photoPlaceholderHint: 'Unggah foto Oniel nanti melalui Admin Dashboard',
    introHeading: 'Perkenalan Profil',
    stickerNote: 'Lembar Profil',
    quickLabels: {
      birthday: 'Ulang Tahun',
      mbti: 'MBTI',
      zodiac: 'Zodiak',
      note: 'Catatan Profil',
    },
    descriptionHeading: 'Deskripsi Diri',
    personalityHeading: 'Kepribadian',
    backgroundHeading: 'Latar Belakang',
    extraHeading: 'Informasi Tambahan',
    extraSubtitle:
      'Detail profil fleksibel dari Supabase yang mudah ditambah, diubah, atau dihapus lewat Admin Dashboard.',
    emptyExtra: 'Belum ada informasi tambahan yang dipublikasikan.',
    emptyProfileTitle: 'Profil belum dipublikasikan',
    emptyProfileDesc:
      'Data profil Ohyul Kwon masih kosong atau masih berstatus draft. Publikasikan melalui Admin Dashboard agar tampil di sini.',
    nextFavorites: 'Lihat Favoritku',
    nextLetters: 'Tulis Surat',
  },
} as const;

export function AboutView({
  profile,
  error = null,
}: {
  profile: AboutProfileData | null;
  error?: string | null;
}) {
  const { language } = useLanguage();
  const copy = UI_TEXT[language];
  const [imageError, setImageError] = useState(false);

  if (!profile) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <PageHeader
          kicker={copy.kicker}
          title={copy.title}
          subtitle={copy.subtitle}
          backLabel={copy.backHome}
          tapeTone="lavender"
        />
        <QueryErrorNotice error={error} />
        <StickyNoteCard
          tone="blush"
          stitched
          className="mx-auto max-w-xl py-10 text-center"
        >
          <div className="mx-auto flex justify-center">
            <TeaCupDoodle />
          </div>
          <h2 className="mt-4 font-display text-2xl font-semibold text-dark-text">
            {copy.emptyProfileTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-warm-brown">
            {copy.emptyProfileDesc}
          </p>
        </StickyNoteCard>
      </div>
    );
  }

  const showPhoto = Boolean(profile.avatarUrl) && !imageError;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        kicker={copy.kicker}
        title={copy.title}
        subtitle={copy.subtitle}
        backLabel={copy.backHome}
        tapeTone="lavender"
      />
      <QueryErrorNotice error={error} />

      <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
        <ScrollReveal className="mx-auto w-full max-w-sm lg:col-span-5 lg:max-w-none">
          <PolaroidFrame
            caption={`${profile.fullName} · ${profile.nickname}`}
            subcaption={profile.tagline[language]}
            tilt="left"
            tapeTone="lavender"
          >
            {showPhoto ? (
              <Image
                src={profile.avatarUrl ?? ''}
                alt={`${profile.fullName} (${profile.nickname})`}
                width={600}
                height={600}
                unoptimized
                onError={() => setImageError(true)}
                className="aspect-square w-full object-cover"
              />
            ) : (
              <div className="flex aspect-square w-full flex-col items-center justify-center bg-linear-to-br from-blush via-cream to-lavender p-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-line-soft bg-soft-white/90 shadow-xs">
                  <Camera className="h-7 w-7 text-dusty-rose" aria-hidden="true" />
                </div>
                <p className="mt-4 font-display text-base font-semibold text-dark-text">
                  {copy.photoPlaceholderTitle}
                </p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-warm-brown">
                  {copy.photoPlaceholderHint}
                </p>
              </div>
            )}
          </PolaroidFrame>
        </ScrollReveal>

        <ScrollReveal delayMs={60} className="min-w-0 space-y-6 lg:col-span-7">
          <StickyNoteCard tone="blush" clip="paperclip" interactive>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-warm-brown">
                <UserRound className="h-4 w-4 text-dusty-rose" aria-hidden="true" />
                <span>{copy.introHeading}</span>
              </div>
              <ScrapbookSticker
                icon="sparkle"
                tone="cream"
                label={copy.stickerNote}
              />
            </div>

            <h2 className="mt-2 font-display text-2xl font-bold text-dark-text sm:text-3xl">
              {profile.fullName}{' '}
              <span className="font-normal italic text-warm-brown">
                ({profile.nickname})
              </span>
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-dark-text sm:text-base">
              {profile.introduction[language]}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-line-soft pt-5 sm:grid-cols-2">
              <div className="rounded-xl border border-line-soft bg-soft-white/90 p-3.5">
                <p className="text-xs font-medium text-warm-brown">
                  {copy.quickLabels.birthday}
                </p>
                <p className="mt-1 text-sm font-semibold text-dark-text">
                  {profile.quickFacts.birthday[language]}
                </p>
              </div>

              <div className="rounded-xl border border-line-soft bg-soft-white/90 p-3.5">
                <p className="text-xs font-medium text-warm-brown">
                  {copy.quickLabels.mbti}
                </p>
                <p className="mt-1 text-sm font-semibold text-dark-text">
                  {profile.quickFacts.mbti[language]}
                </p>
              </div>

              <div className="rounded-xl border border-line-soft bg-soft-white/90 p-3.5">
                <p className="text-xs font-medium text-warm-brown">
                  {copy.quickLabels.zodiac}
                </p>
                <p className="mt-1 text-sm font-semibold text-dark-text">
                  {profile.quickFacts.zodiac[language]}
                </p>
              </div>

              <div className="rounded-xl border border-line-soft bg-soft-white/90 p-3.5">
                <p className="text-xs font-medium text-warm-brown">
                  {copy.quickLabels.note}
                </p>
                <p className="mt-1 text-sm font-semibold text-dark-text">
                  {profile.quickFacts.roleNote[language]}
                </p>
              </div>
            </div>
          </StickyNoteCard>
        </ScrollReveal>
      </section>

      <section className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ScrollReveal delayMs={40}>
          <StickyNoteCard
            tone="cream"
            stitched
            interactive
            className="flex h-full flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BookHeart
                    className="h-4 w-4 text-dusty-rose"
                    aria-hidden="true"
                  />
                  <h2 className="font-display text-xl font-semibold text-dark-text sm:text-2xl">
                    {copy.descriptionHeading}
                  </h2>
                </div>
                <WashiTape tone="sage" className="-rotate-2" />
              </div>

              <p className="mt-4 text-sm leading-relaxed text-dark-text sm:text-base">
                {profile.personalDescription[language]}
              </p>
            </div>
          </StickyNoteCard>
        </ScrollReveal>

        <ScrollReveal delayMs={90}>
          <StickyNoteCard
            tone="lavender"
            clip="corner-tape"
            interactive
            className="h-full"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HeartHandshake
                  className="h-4 w-4 text-dusty-rose"
                  aria-hidden="true"
                />
                <h2 className="font-display text-xl font-semibold text-dark-text sm:text-2xl">
                  {copy.personalityHeading}
                </h2>
              </div>
              <WashiTape tone="blush" className="rotate-2" />
            </div>

            <p className="mt-4 text-sm leading-relaxed text-dark-text sm:text-base">
              {profile.personalitySummary[language]}
            </p>

            {profile.personalityTraits.length > 0 ? (
              <div className="mt-5 space-y-3">
                {profile.personalityTraits.map((trait) => (
                  <div
                    key={trait.id}
                    className="rounded-xl border border-line-soft bg-soft-white/90 p-3.5"
                  >
                    <p className="text-sm font-semibold text-dark-text">
                      {trait.title[language]}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-warm-brown sm:text-sm">
                      {trait.description[language]}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}
          </StickyNoteCard>
        </ScrollReveal>
      </section>

      <ScrollReveal className="mt-6" delayMs={60}>
        <StickyNoteCard tone="baby-blue" stitched interactive>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold text-dark-text sm:text-2xl">
              {copy.backgroundHeading}
            </h2>
            <WashiTape tone="cream" className="-rotate-1" />
          </div>

          <p className="mt-4 max-w-4xl text-sm leading-relaxed text-dark-text sm:text-base">
            {profile.personalBackground[language]}
          </p>
        </StickyNoteCard>
      </ScrollReveal>

      <StitchDivider className="mt-10" />

      <section className="mt-8">
        <ScrollReveal>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-dusty-rose" aria-hidden="true" />
              <h2 className="font-display text-2xl font-semibold text-dark-text">
                {copy.extraHeading}
              </h2>
            </div>
            <p className="max-w-2xl text-sm text-warm-brown">
              {copy.extraSubtitle}
            </p>
          </div>
        </ScrollReveal>

        {profile.extraDetails.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {profile.extraDetails.map((detail, idx) => (
              <ScrollReveal key={detail.id} delayMs={Math.min(idx * 40, 200)}>
                <StickyNoteCard
                  tone="sage"
                  interactive
                  clip={idx % 2 === 0 ? 'corner-tape' : 'none'}
                  className="h-full"
                >
                  <p className="text-xs font-semibold text-warm-brown">
                    {detail.label[language]}
                  </p>
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-dark-text">
                    {detail.value[language]}
                  </p>
                </StickyNoteCard>
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <StickyNoteCard
            tone="sage"
            stitched
            className="mt-5 py-8 text-center"
          >
            <div className="mx-auto flex justify-center">
              <TeaCupDoodle />
            </div>
            <p className="mt-3 text-sm text-warm-brown">{copy.emptyExtra}</p>
          </StickyNoteCard>
        )}
      </section>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-6">
        <Link
          href="/favorites"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-dusty-rose/40 bg-blush px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-dusty-rose/30 active:scale-[0.98] transition-all duration-150"
        >
          <span>{copy.nextFavorites}</span>
          <ArrowRight className="h-4 w-4 text-warm-brown" aria-hidden="true" />
        </Link>

        <Link
          href="/letters"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-soft bg-cream px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-lavender/60 active:scale-[0.98] transition-all duration-150"
        >
          <Mail className="h-4 w-4 text-warm-brown" aria-hidden="true" />
          <span>{copy.nextLetters}</span>
        </Link>
      </div>
    </div>
  );
}