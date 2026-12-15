'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CloudRain,
  Disc3,
  ExternalLink,
  Headphones,
  Moon,
  Music2,
  Play,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { PageHeader } from '@/components/scrapbook/PageHeader';
import { ScrollReveal } from '@/components/scrapbook/ScrollReveal';
import {
  ScrapbookSticker,
  StickyNoteCard,
  WashiTape,
} from '@/components/scrapbook/ScrapbookPrimitives';
import type { MusicPlaylistCategory, MusicTrackItem } from '@/types/content';

type PlaylistFilter = 'all' | MusicPlaylistCategory;

const PLAYLIST_ORDER: PlaylistFilter[] = [
  'all',
  'morning-tea',
  'late-night',
  'rainy-day',
  'sunny-walk',
  'other',
];

const PLAYLIST_ICONS: Record<MusicPlaylistCategory, typeof Disc3> = {
  'morning-tea': Sun,
  'late-night': Moon,
  'rainy-day': CloudRain,
  'sunny-walk': Music2,
  other: Sparkles,
};

interface SafeMusicEmbed {
  provider: 'Spotify' | 'YouTube' | 'SoundCloud';
  embedUrl: string;
  heightClass: string;
}

function getSafeMusicEmbed(rawUrl: string | null): SafeMusicEmbed | null {
  if (!rawUrl) return null;

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase();

  if (host === 'open.spotify.com') {
    const match = parsed.pathname.match(
      /^\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode)\/([a-zA-Z0-9]+)/
    );
    if (match) {
      return {
        provider: 'Spotify',
        embedUrl: `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator`,
        heightClass: 'h-38',
      };
    }
  }

  if (
    host === 'www.youtube.com' ||
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'music.youtube.com'
  ) {
    const videoId = parsed.searchParams.get('v');
    if (videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      return {
        provider: 'YouTube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=0&rel=0`,
        heightClass: 'aspect-video',
      };
    }
  }

  if (host === 'youtu.be') {
    const shortId = parsed.pathname.replace(/^\/+/, '').split('/')[0];
    if (shortId && /^[a-zA-Z0-9_-]{11}$/.test(shortId)) {
      return {
        provider: 'YouTube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${shortId}?autoplay=0&rel=0`,
        heightClass: 'aspect-video',
      };
    }
  }

  if (host === 'soundcloud.com' || host === 'www.soundcloud.com') {
    if (/^\/[^/]+\/[^/]+/.test(parsed.pathname)) {
      return {
        provider: 'SoundCloud',
        embedUrl: `https://w.soundcloud.com/player/?url=${encodeURIComponent(
          parsed.href
        )}&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&visual=false`,
        heightClass: 'h-32',
      };
    }
  }

  return null;
}

const UI_TEXT = {
  en: {
    kicker: 'Chapter 05 · Soundtrack & Playlists',
    title: 'Music Corner',
    subtitle:
      'Oniel’s curated playlists, cherished songs, and cozy listening notes—with no autoplay.',
    backHome: 'Back to Home',
    featuredBadge: 'Featured on Desk',
    deskSticker: 'Cozy Listening',
    playlists: {
      all: 'All Tracks',
      'morning-tea': 'Morning Tea',
      'late-night': 'Late Night',
      'rainy-day': 'Rainy Day',
      'sunny-walk': 'Sunny Walk',
      other: 'Other',
    },
    searchPlaceholder: 'Search song title or artist...',
    artworkPlaceholder: 'Album artwork',
    listenOn: 'Listen on',
    defaultPlatform: 'Music Platform',
    noLinkLabel: 'Platform link not added yet',
    openPlayer: 'Mini Player',
    closePlayer: 'Close Player',
    playerNotice: 'Manual play only (no autoplay)',
    emptyTitle: 'No tracks in this playlist yet',
    emptyDesc:
      'Add Oniel’s favorite songs, album artwork, and streaming links here through the Admin Dashboard.',
    resetFilter: 'Show all tracks',
    prevMoodboard: 'Moodboard',
    nextMemories: 'Little Memories',
  },
  id: {
    kicker: 'Bab 05 · Daftar Putar & Lagu',
    title: 'Sudut Musik',
    subtitle:
      'Koleksi playlist pilihan, lagu kesukaan, dan catatan musik Oniel—tanpa pemutaran otomatis.',
    backHome: 'Kembali ke Beranda',
    featuredBadge: 'Pilihan di Meja',
    deskSticker: 'Dengar Santai',
    playlists: {
      all: 'Semua Lagu',
      'morning-tea': 'Teh Pagi',
      'late-night': 'Larut Malam',
      'rainy-day': 'Hari Hujan',
      'sunny-walk': 'Jalan Santai',
      other: 'Lainnya',
    },
    searchPlaceholder: 'Cari judul lagu atau artis...',
    artworkPlaceholder: 'Sampul album',
    listenOn: 'Dengar di',
    defaultPlatform: 'Platform Musik',
    noLinkLabel: 'Tautan platform belum diisi',
    openPlayer: 'Pemutar Mini',
    closePlayer: 'Tutup Pemutar',
    playerNotice: 'Diputar manual saja (tanpa autoplay)',
    emptyTitle: 'Belum ada lagu di playlist ini',
    emptyDesc:
      'Kamu bisa menambahkan judul lagu, sampul album, dan link platform musik lewat Admin Dashboard.',
    resetFilter: 'Tampilkan semua lagu',
    prevMoodboard: 'Moodboard',
    nextMemories: 'Kenangan Kecil',
  },
} as const;

function AlbumArtwork({
  artworkUrl,
  alt,
  sizeClass,
}: {
  artworkUrl: string | null;
  alt: string;
  sizeClass: string;
}) {
  const { language } = useLanguage();
  const copy = UI_TEXT[language];
  const [imageError, setImageError] = useState(false);

  const showImage = Boolean(artworkUrl) && !imageError;

  return (
    <div
      className={`group shrink-0 overflow-hidden rounded-xl border border-line-soft bg-soft-white shadow-xs ${sizeClass}`}
    >
      {showImage ? (
        <Image
          src={artworkUrl ?? ''}
          alt={alt}
          width={240}
          height={240}
          unoptimized
          onError={() => setImageError(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-linear-to-br from-blush/60 via-soft-white to-lavender/70 p-2 text-center">
          <Disc3
            className="h-7 w-7 text-dusty-rose transition-transform duration-500 group-hover:rotate-45 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
            aria-hidden="true"
          />
          <span className="mt-1 text-[11px] font-medium text-warm-brown">
            {copy.artworkPlaceholder}
          </span>
        </div>
      )}
    </div>
  );
}

function EmbedPlayerPanel({
  embed,
  title,
  notice,
}: {
  embed: SafeMusicEmbed;
  title: string;
  notice: string;
}) {
  return (
    <div className="scrapbook-fade-in mt-3 overflow-hidden rounded-xl border border-line-soft bg-soft-white/95 p-2.5">
      <iframe
        src={embed.embedUrl}
        title={`${title} — ${embed.provider}`}
        loading="lazy"
        allow="encrypted-media; clipboard-write"
        className={`w-full rounded-lg border-0 ${embed.heightClass}`}
      />
      <p className="mt-1.5 text-[11px] font-medium text-warm-brown">{notice}</p>
    </div>
  );
}

function TrackCard({ track }: { track: MusicTrackItem }) {
  const { language } = useLanguage();
  const copy = UI_TEXT[language];
  const PlaylistIcon = PLAYLIST_ICONS[track.playlistCategory];
  const [showPlayer, setShowPlayer] = useState(false);

  const safeEmbed = useMemo(
    () => getSafeMusicEmbed(track.externalLink),
    [track.externalLink]
  );

  return (
    <StickyNoteCard
      tone={track.tone}
      interactive
      className="group flex h-full flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-line-soft bg-soft-white/80 px-2.5 py-1 text-xs font-semibold text-warm-brown">
            <PlaylistIcon className="h-3.5 w-3.5 text-dusty-rose" aria-hidden="true" />
            <span>{copy.playlists[track.playlistCategory]}</span>
          </span>
          <WashiTape tone="cream" className="w-14 rotate-2" />
        </div>

        <div className="mt-3.5 flex items-start gap-4">
          <AlbumArtwork
            artworkUrl={track.artworkUrl}
            alt={track.title}
            sizeClass="h-20 w-20 sm:h-24 sm:w-24"
          />

          <div className="min-w-0 flex-1">
            <h3 className="font-display text-lg font-semibold leading-snug text-dark-text">
              {track.title}
            </h3>
            <p className="mt-0.5 text-sm font-medium text-warm-brown">
              {track.artist}
            </p>
            {track.albumOrRelease ? (
              <p className="mt-0.5 text-xs text-warm-brown/85">
                {track.albumOrRelease}
              </p>
            ) : null}
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-dark-text/90">
          {track.note[language]}
        </p>
      </div>

      <div className="mt-4 border-t border-line-soft pt-3">
        {track.externalLink ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={track.externalLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line-soft bg-soft-white/95 px-3.5 py-2 text-xs font-semibold text-dark-text hover:bg-soft-white active:scale-[0.98] transition-all duration-150 motion-reduce:transition-none"
              >
                <span>
                  {copy.listenOn} {track.platformName ?? copy.defaultPlatform}
                </span>
                <ExternalLink
                  className="h-3.5 w-3.5 text-warm-brown"
                  aria-hidden="true"
                />
              </a>

              {safeEmbed ? (
                <button
                  type="button"
                  onClick={() => setShowPlayer((prev) => !prev)}
                  aria-expanded={showPlayer}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-dusty-rose/40 bg-soft-white/90 px-3.5 py-2 text-xs font-semibold text-dark-text hover:bg-blush/70 active:scale-[0.98] transition-all duration-150 motion-reduce:transition-none cursor-pointer"
                >
                  {showPlayer ? (
                    <X className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5 text-dusty-rose" aria-hidden="true" />
                  )}
                  <span>{showPlayer ? copy.closePlayer : copy.openPlayer}</span>
                </button>
              ) : null}
            </div>

            {showPlayer && safeEmbed ? (
              <EmbedPlayerPanel
                embed={safeEmbed}
                title={track.title}
                notice={copy.playerNotice}
              />
            ) : null}
          </>
        ) : (
          <p className="text-xs text-warm-brown">{copy.noLinkLabel}</p>
        )}
      </div>
    </StickyNoteCard>
  );
}

export function MusicCornerView({ tracks }: { tracks: MusicTrackItem[] }) {
  const { language } = useLanguage();
  const copy = UI_TEXT[language];
  const [activePlaylist, setActivePlaylist] = useState<PlaylistFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFeaturedPlayer, setShowFeaturedPlayer] = useState(false);

  const featuredTrack = useMemo(
    () => tracks.find((track) => track.isFeatured) ?? tracks[0] ?? null,
    [tracks]
  );

  const featuredEmbed = useMemo(
    () => getSafeMusicEmbed(featuredTrack?.externalLink ?? null),
    [featuredTrack]
  );

  const counts = useMemo(() => {
    const map: Record<PlaylistFilter, number> = {
      all: tracks.length,
      'morning-tea': 0,
      'late-night': 0,
      'rainy-day': 0,
      'sunny-walk': 0,
      other: 0,
    };
    for (const track of tracks) {
      map[track.playlistCategory] += 1;
    }
    return map;
  }, [tracks]);

  const filteredTracks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tracks
      .filter(
        (track) =>
          activePlaylist === 'all' || track.playlistCategory === activePlaylist
      )
      .filter((track) => {
        if (!query) return true;
        return (
          track.title.toLowerCase().includes(query) ||
          track.artist.toLowerCase().includes(query) ||
          track.note[language].toLowerCase().includes(query)
        );
      });
  }, [tracks, activePlaylist, searchQuery, language]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        kicker={copy.kicker}
        title={copy.title}
        subtitle={copy.subtitle}
        backLabel={copy.backHome}
        tapeTone="lavender"
      />

      {/* Featured Track Spotlight (No Autoplay) */}
      {featuredTrack ? (
        <ScrollReveal className="mb-8">
          <StickyNoteCard tone="blush" interactive className="p-5 sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <AlbumArtwork
                artworkUrl={featuredTrack.artworkUrl}
                alt={featuredTrack.title}
                sizeClass="h-28 w-28 sm:h-32 sm:w-32"
              />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-warm-brown">
                    <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.featuredBadge}</span>
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <ScrapbookSticker
                      icon="music"
                      tone="cream"
                      label={copy.deskSticker}
                    />
                    <span className="text-xs font-medium text-warm-brown">
                      {copy.playlists[featuredTrack.playlistCategory]}
                    </span>
                  </div>
                </div>

                <h2 className="mt-2 font-display text-2xl font-bold text-dark-text sm:text-3xl">
                  {featuredTrack.title}
                </h2>
                <p className="mt-0.5 text-sm font-medium text-warm-brown">
                  {featuredTrack.artist}
                  {featuredTrack.albumOrRelease
                    ? ` · ${featuredTrack.albumOrRelease}`
                    : ''}
                </p>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-dark-text/90">
                  {featuredTrack.note[language]}
                </p>

                {featuredTrack.externalLink ? (
                  <div className="mt-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href={featuredTrack.externalLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line-soft bg-soft-white px-4 py-2 text-xs font-semibold text-dark-text hover:bg-cream active:scale-[0.98] transition-all duration-150 motion-reduce:transition-none"
                      >
                        <span>
                          {copy.listenOn}{' '}
                          {featuredTrack.platformName ?? copy.defaultPlatform}
                        </span>
                        <ExternalLink
                          className="h-3.5 w-3.5 text-warm-brown"
                          aria-hidden="true"
                        />
                      </a>

                      {featuredEmbed ? (
                        <button
                          type="button"
                          onClick={() => setShowFeaturedPlayer((prev) => !prev)}
                          aria-expanded={showFeaturedPlayer}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-dusty-rose/40 bg-soft-white px-4 py-2 text-xs font-semibold text-dark-text hover:bg-lavender/50 active:scale-[0.98] transition-all duration-150 motion-reduce:transition-none cursor-pointer"
                        >
                          {showFeaturedPlayer ? (
                            <X
                              className="h-3.5 w-3.5 text-warm-brown"
                              aria-hidden="true"
                            />
                          ) : (
                            <Play
                              className="h-3.5 w-3.5 text-dusty-rose"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            {showFeaturedPlayer
                              ? copy.closePlayer
                              : copy.openPlayer}
                          </span>
                        </button>
                      ) : null}
                    </div>

                    {showFeaturedPlayer && featuredEmbed ? (
                      <EmbedPlayerPanel
                        embed={featuredEmbed}
                        title={featuredTrack.title}
                        notice={copy.playerNotice}
                      />
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          </StickyNoteCard>
        </ScrollReveal>
      ) : null}

      {/* Filter Bar */}
      <ScrollReveal delayMs={60}>
        <section className="rounded-2xl border border-line-soft bg-soft-white/95 p-4 shadow-xs sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Music playlists"
              className="flex flex-wrap gap-2"
            >
              {PLAYLIST_ORDER.map((playlist) => {
                const isSelected = activePlaylist === playlist;
                const Icon =
                  playlist === 'all' ? Disc3 : PLAYLIST_ICONS[playlist];
                return (
                  <button
                    key={playlist}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActivePlaylist(playlist)}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 cursor-pointer ${
                      isSelected
                        ? 'border-dusty-rose/60 bg-lavender text-dark-text shadow-xs'
                        : 'border-line-soft bg-soft-white text-warm-brown hover:bg-cream/80 hover:text-dark-text'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{copy.playlists[playlist]}</span>
                    <span className="tabular-nums opacity-75">
                      ({counts[playlist]})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full shrink-0 lg:w-64">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-warm-brown"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                aria-label={copy.searchPlaceholder}
                className="min-h-11 w-full rounded-xl border border-line-soft bg-soft-white pr-3.5 pl-10 text-sm text-dark-text placeholder:text-warm-brown/70 focus:border-dusty-rose focus:outline-none"
              />
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Tracklist Grid or Empty State */}
      <section className="mt-8">
        {filteredTracks.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredTracks.map((track, idx) => (
              <ScrollReveal key={track.id} delayMs={Math.min(idx * 50, 250)}>
                <TrackCard track={track} />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <ScrollReveal>
            <StickyNoteCard
              tone="lavender"
              className="mx-auto max-w-xl py-10 text-center"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line-soft bg-soft-white">
                <Disc3 className="h-5 w-5 text-dusty-rose" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-semibold text-dark-text">
                {copy.emptyTitle}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-warm-brown">
                {copy.emptyDesc}
              </p>
              <button
                type="button"
                onClick={() => {
                  setActivePlaylist('all');
                  setSearchQuery('');
                }}
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border border-dusty-rose/40 bg-soft-white px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-blush/60 active:scale-[0.98] transition-all duration-150 cursor-pointer"
              >
                <span>{copy.resetFilter}</span>
              </button>
            </StickyNoteCard>
          </ScrollReveal>
        )}
      </section>

      {/* Bottom Chapter Links */}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-6">
        <Link
          href="/moodboard"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-soft bg-cream px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-blush/50 active:scale-[0.98] transition-all duration-150"
        >
          <ArrowLeft className="h-4 w-4 text-warm-brown" aria-hidden="true" />
          <span>{copy.prevMoodboard}</span>
        </Link>

        <Link
          href="/memories"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-dusty-rose/40 bg-blush px-5 py-2.5 text-sm font-semibold text-dark-text hover:bg-dusty-rose/30 active:scale-[0.98] transition-all duration-150"
        >
          <span>{copy.nextMemories}</span>
          <ArrowRight className="h-4 w-4 text-warm-brown" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}