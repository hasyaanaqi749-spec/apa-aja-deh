'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Eye,
  Heart,
  Loader2,
  Lock,
  Mail,
  MailOpen,
  MessageSquareHeart,
  RotateCcw,
  Send,
  Sparkles,
  Star,
  UserRound,
  UserX,
} from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { PageHeader } from '@/components/scrapbook/PageHeader';
import {
  EnvelopeDoodle,
  PaperclipAccent,
} from '@/components/scrapbook/ScrapbookDoodles';
import { ScrollReveal } from '@/components/scrapbook/ScrollReveal';
import {
  ScrapbookSticker,
  StickyNoteCard,
  WashiTape,
} from '@/components/scrapbook/ScrapbookPrimitives';
import type { PublicGuestbookLetter } from '@/lib/supabase/lettersQueries';
import type { PastelTone } from '@/types/content';

interface LettersGuestbookViewProps {
  letters: PublicGuestbookLetter[];
  loadError: string | null;
}

type StampKey = 'heart' | 'star' | 'sparkle';

const STAMP_OPTIONS: Array<{
  key: StampKey;
  labelEn: string;
  labelId: string;
  icon: typeof Heart;
  activeClass: string;
}> = [
  {
    key: 'heart',
    labelEn: 'Warm',
    labelId: 'Hangat',
    icon: Heart,
    activeClass: 'border-dusty-rose bg-blush text-dark-text',
  },
  {
    key: 'star',
    labelEn: 'Sweet',
    labelId: 'Manis',
    icon: Star,
    activeClass: 'border-dusty-rose bg-cream text-dark-text',
  },
  {
    key: 'sparkle',
    labelEn: 'Cozy',
    labelId: 'Gemes',
    icon: Sparkles,
    activeClass: 'border-dusty-rose bg-lavender text-dark-text',
  },
];

const STAMP_STORAGE_KEY = 'oniels-diary-letter-stamps';
const STAMP_EVENT = 'oniels-diary-letter-stamps-change';

function subscribeStamps(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(STAMP_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(STAMP_EVENT, callback);
  };
}

function getStampsSnapshot(): string {
  try {
    return window.localStorage.getItem(STAMP_STORAGE_KEY) ?? '{}';
  } catch {
    return '{}';
  }
}

function getStampsServerSnapshot(): string {
  return '{}';
}

function parseStampMap(raw: string): Record<string, StampKey[]> {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const clean: Record<string, StampKey[]> = {};
    for (const [letterId, list] of Object.entries(parsed)) {
      if (Array.isArray(list)) {
        clean[letterId] = list.filter(
          (item): item is StampKey =>
            item === 'heart' || item === 'star' || item === 'sparkle'
        );
      }
    }
    return clean;
  } catch {
    return {};
  }
}

const TONE_OPTIONS: Array<{
  value: PastelTone;
  labelEn: string;
  labelId: string;
  swatch: string;
  cardBg: string;
}> = [
  {
    value: 'blush',
    labelEn: 'Blush',
    labelId: 'Merah Muda',
    swatch: 'bg-blush',
    cardBg: 'bg-blush/40',
  },
  {
    value: 'lavender',
    labelEn: 'Lavender',
    labelId: 'Lavender',
    swatch: 'bg-lavender',
    cardBg: 'bg-lavender/40',
  },
  {
    value: 'baby-blue',
    labelEn: 'Sky Blue',
    labelId: 'Biru Langit',
    swatch: 'bg-baby-blue',
    cardBg: 'bg-baby-blue/40',
  },
  {
    value: 'sage',
    labelEn: 'Sage',
    labelId: 'Hijau Sage',
    swatch: 'bg-sage',
    cardBg: 'bg-sage/40',
  },
  {
    value: 'cream',
    labelEn: 'Cream',
    labelId: 'Krem',
    swatch: 'bg-cream',
    cardBg: 'bg-cream/60',
  },
];

function formatLetterDate(iso: string, isId: boolean): string {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat(isId ? 'id-ID' : 'en-US', {
      dateStyle: 'medium',
      timeZone: 'UTC',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function LettersGuestbookView({
  letters,
  loadError,
}: LettersGuestbookViewProps) {
  const { language } = useLanguage();
  const isId = language === 'id';

  const mountedAtRef = useRef<number>(0);
  useEffect(() => {
    mountedAtRef.current = Date.now();
  }, []);

  const rawStamps = useSyncExternalStore(
    subscribeStamps,
    getStampsSnapshot,
    getStampsServerSnapshot
  );
  const stampMap = useMemo(() => parseStampMap(rawStamps), [rawStamps]);

  const [isAnonymous, setIsAnonymous] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderRelation, setSenderRelation] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [stickerTone, setStickerTone] = useState<PastelTone>('blush');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sentEnvelope, setSentEnvelope] = useState<{
    isPrivate: boolean;
    tone: PastelTone;
    text: string;
  } | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [openReplies, setOpenReplies] = useState<Record<string, boolean>>({});

  const toggleStamp = (letterId: string, stamp: StampKey) => {
    const current = stampMap[letterId] ?? [];
    const exists = current.includes(stamp);
    const updatedForLetter = exists
      ? current.filter((item) => item !== stamp)
      : [...current, stamp];

    const nextMap: Record<string, StampKey[]> = {
      ...stampMap,
      [letterId]: updatedForLetter,
    };

    try {
      window.localStorage.setItem(STAMP_STORAGE_KEY, JSON.stringify(nextMap));
      window.dispatchEvent(new Event(STAMP_EVENT));
    } catch {
      // Abaikan jika localStorage diblokir browser
    }
  };

  const toggleReplyEnvelope = (letterId: string) => {
    setOpenReplies((prev) => ({
      ...prev,
      [letterId]: !prev[letterId],
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorText(null);

    const trimmedName = senderName.trim();
    const trimmedMessage = message.trim();

    if (!isAnonymous && trimmedName.length < 2) {
      setErrorText(
        isId
          ? 'Mohon isi nama atau nickname minimal 2 karakter (atau pilih Anonim).'
          : 'Please enter a name or nickname of at least 2 characters (or choose Anonymous).'
      );
      return;
    }

    if (trimmedMessage.length < 5) {
      setErrorText(
        isId
          ? 'Tulis pesan minimal 5 karakter ya.'
          : 'Please write a message of at least 5 characters.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const elapsedMs = mountedAtRef.current
        ? Date.now() - mountedAtRef.current
        : 2000;

      const response = await fetch('/api/letters/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isAnonymous,
          senderName: isAnonymous ? '' : trimmedName,
          senderRelation: isAnonymous ? '' : senderRelation.trim(),
          message: trimmedMessage,
          isPrivate,
          stickerTone,
          website: honeypot,
          elapsedMs,
        }),
      });

      const data = (await response.json()) as {
        success?: boolean;
        isPrivate?: boolean;
        error?: string;
      };

      if (!response.ok || !data.success) {
        setErrorText(
          data.error ??
            (isId
              ? 'Gagal mengirim surat. Silakan coba lagi.'
              : 'Failed to send your letter. Please try again.')
        );
        return;
      }

      const deliveredText = data.isPrivate
        ? isId
          ? 'Surat privatmu sudah disegel rapat dan dikirim aman! Hanya Oniel yang bisa membacanya.'
          : 'Your private letter has been sealed and delivered safely! Only Oniel can read it.'
        : isId
          ? 'Suratmu sudah masuk amplop dan menunggu persetujuan Oniel sebelum tampil di dinding publik.'
          : 'Your letter is tucked in its envelope and awaiting Oniel’s approval before appearing here.';

      setSentEnvelope({
        isPrivate: Boolean(data.isPrivate),
        tone: stickerTone,
        text: deliveredText,
      });

      setMessage('');
      setSenderRelation('');
      if (!isAnonymous) setSenderName('');
    } catch {
      setErrorText(
        isId
          ? 'Kesalahan jaringan saat mengirim surat.'
          : 'Network error while sending your letter.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        kicker={
          isId ? 'Bab 11 • Buku Tamu Hangat' : 'Chapter 11 • Cozy Guestbook'
        }
        title={isId ? 'Surat untuk Oniel' : 'Letters to Oniel'}
        subtitle={
          isId
            ? 'Titipkan catatan manis, salam hangat, atau pesan rahasia kecil untuk Oniel di sini.'
            : 'Leave a sweet note, warm greeting, or a quiet private letter for Oniel right here.'
        }
        backHref="/"
        backLabel={isId ? 'Kembali ke Beranda' : 'Back to Home'}
        tapeTone="cream"
      />

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Form Kirim Surat atau Kartu Amplop Terkirim */}
        <section className="lg:col-span-5">
          {sentEnvelope ? (
            <StickyNoteCard
              tone={sentEnvelope.tone}
              stitched
              clip="paperclip"
              className="scrapbook-fade-in text-center"
            >
              <div className="flex justify-center -mt-9 mb-3">
                <WashiTape tone="cream" className="-rotate-1" />
              </div>

              <div className="flex justify-center">
                <ScrapbookSticker
                  icon={sentEnvelope.isPrivate ? 'sparkle' : 'heart'}
                  tone="cream"
                  label={
                    sentEnvelope.isPrivate
                      ? isId
                        ? 'Segel Privat'
                        : 'Private Seal'
                      : isId
                        ? 'Amplop Terkirim'
                        : 'Letter Sealed'
                  }
                />
              </div>

              <div className="mt-4 flex justify-center">
                <EnvelopeDoodle />
              </div>

              <h2 className="mt-3 font-display text-2xl font-bold text-dark-text">
                {isId ? 'Surat Berhasil Dikirim!' : 'Letter Delivered!'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-dark-text/90">
                {sentEnvelope.text}
              </p>

              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setSentEnvelope(null);
                    setErrorText(null);
                  }}
                  className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-dusty-rose/40 bg-soft-white px-5 py-2.5 text-sm font-semibold text-dark-text shadow-xs hover:bg-cream active:scale-[0.97] transition-all duration-150 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4 text-dusty-rose" />
                  <span>
                    {isId ? 'Tulis Surat Lain' : 'Write Another Letter'}
                  </span>
                </button>
              </div>
            </StickyNoteCard>
          ) : (
            <div className="relative rounded-3xl border border-line-soft bg-soft-white p-6 paper-shadow">
              <PaperclipAccent className="absolute -top-3.5 right-6 rotate-6" />

              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blush text-dusty-rose">
                    <Mail className="h-4 w-4" />
                  </span>
                  <h2 className="font-display text-xl font-bold text-dark-text">
                    {isId ? 'Tulis Surat' : 'Write a Letter'}
                  </h2>
                </div>
                <WashiTape tone="blush" className="-rotate-2" />
              </div>

              {errorText ? (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2.5 rounded-2xl border border-line-soft bg-blush p-3.5 text-xs leading-relaxed text-dark-text sm:text-sm"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-dusty-rose" />
                  <span>{errorText}</span>
                </div>
              ) : null}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Jebakan bot tersembunyi (honeypot) */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="letter-website">Website</label>
                  <input
                    id="letter-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                {/* Pilihan Identitas: Bernama atau Anonim */}
                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-dark-text">
                    {isId ? 'Identitas Pengirim' : 'Sender Identity'}
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAnonymous(false)}
                      className={`flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border px-3 text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                        !isAnonymous
                          ? 'border-dusty-rose bg-blush/60 text-dark-text'
                          : 'border-line-soft bg-white text-warm-brown hover:bg-cream/60'
                      }`}
                    >
                      <UserRound className="h-3.5 w-3.5" />
                      <span>{isId ? 'Pakai Nama' : 'Use Name'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAnonymous(true)}
                      className={`flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border px-3 text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                        isAnonymous
                          ? 'border-dusty-rose bg-lavender/70 text-dark-text'
                          : 'border-line-soft bg-white text-warm-brown hover:bg-cream/60'
                      }`}
                    >
                      <UserX className="h-3.5 w-3.5" />
                      <span>{isId ? 'Anonim' : 'Anonymous'}</span>
                    </button>
                  </div>
                </div>

                {!isAnonymous ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="sender-name"
                        className="mb-1 block text-xs font-medium text-dark-text"
                      >
                        {isId ? 'Nama / Nickname *' : 'Name / Nickname *'}
                      </label>
                      <input
                        id="sender-name"
                        type="text"
                        required={!isAnonymous}
                        maxLength={60}
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        placeholder={isId ? 'mis. Mochi' : 'e.g. Mochi'}
                        className="min-h-11 w-full rounded-2xl border border-line-soft bg-white px-3.5 text-sm text-dark-text placeholder:text-warm-brown/60 focus:border-dusty-rose focus:outline-none focus:ring-2 focus:ring-blush"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="sender-relation"
                        className="mb-1 block text-xs font-medium text-dark-text"
                      >
                        {isId
                          ? 'Kenalan / Info Singkat'
                          : 'From / Note (Optional)'}
                      </label>
                      <input
                        id="sender-relation"
                        type="text"
                        maxLength={40}
                        value={senderRelation}
                        onChange={(e) => setSenderRelation(e.target.value)}
                        placeholder={isId ? 'mis. Teman' : 'e.g. Reader'}
                        className="min-h-11 w-full rounded-2xl border border-line-soft bg-white px-3.5 text-sm text-dark-text placeholder:text-warm-brown/60 focus:border-dusty-rose focus:outline-none focus:ring-2 focus:ring-blush"
                      />
                    </div>
                  </div>
                ) : null}

                {/* Pilihan Publik vs Privat */}
                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-dark-text">
                    {isId ? 'Visibilitas Surat' : 'Letter Visibility'}
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPrivate(false)}
                      className={`flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border px-3 text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                        !isPrivate
                          ? 'border-dusty-rose bg-sage/60 text-dark-text'
                          : 'border-line-soft bg-white text-warm-brown hover:bg-cream/60'
                      }`}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{isId ? 'Publik' : 'Public'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPrivate(true)}
                      className={`flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border px-3 text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                        isPrivate
                          ? 'border-dusty-rose bg-cream text-dark-text'
                          : 'border-line-soft bg-white text-warm-brown hover:bg-cream/60'
                      }`}
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span>{isId ? 'Privat (Oniel Saja)' : 'Private'}</span>
                    </button>
                  </div>
                  <p className="mt-1.5 text-[11px] text-warm-brown">
                    {isPrivate
                      ? isId
                        ? 'Pesan privat tidak akan pernah ditampilkan di dinding publik.'
                        : 'Private messages are strictly visible to Oniel only.'
                      : isId
                        ? 'Pesan publik akan diperiksa admin dulu sebelum muncul di dinding.'
                        : 'Public letters appear here once approved by the admin.'}
                  </p>
                </div>

                {/* Pilihan Warna Kertas Pastel */}
                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-dark-text">
                    {isId ? 'Warna Amplop & Kertas' : 'Envelope & Paper Color'}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {TONE_OPTIONS.map((tone) => {
                      const selected = stickerTone === tone.value;
                      return (
                        <button
                          key={tone.value}
                          type="button"
                          onClick={() => setStickerTone(tone.value)}
                          aria-pressed={selected}
                          className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-medium transition-all active:scale-[0.97] cursor-pointer ${
                            selected
                              ? 'border-dusty-rose bg-white text-dark-text shadow-xs'
                              : 'border-line-soft bg-white/70 text-warm-brown hover:bg-white'
                          }`}
                        >
                          <span
                            className={`h-3 w-3 rounded-full border border-line-soft ${tone.swatch}`}
                          />
                          <span>{isId ? tone.labelId : tone.labelEn}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Isi Pesan */}
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor="letter-message"
                      className="text-xs font-medium text-dark-text"
                    >
                      {isId ? 'Pesan untuk Oniel *' : 'Your Message *'}
                    </label>
                    <span className="text-[11px] text-warm-brown">
                      {message.length}/1000
                    </span>
                  </div>
                  <textarea
                    id="letter-message"
                    rows={4}
                    required
                    minLength={5}
                    maxLength={1000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      isId
                        ? 'Tulis sesuatu yang hangat untuk Oniel...'
                        : 'Write something warm for Oniel...'
                    }
                    className="w-full rounded-2xl border border-line-soft bg-white p-3.5 text-sm text-dark-text placeholder:text-warm-brown/60 focus:border-dusty-rose focus:outline-none focus:ring-2 focus:ring-blush"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-dusty-rose px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span>
                    {isSubmitting
                      ? isId
                        ? 'Menyegel & Mengirim...'
                        : 'Sealing & Sending...'
                      : isId
                        ? 'Segel & Kirim Surat'
                        : 'Seal & Send Letter'}
                  </span>
                </button>
              </form>
            </div>
          )}
        </section>

        {/* Dinding Surat Publik yang Disetujui */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-dark-text sm:text-2xl">
              {isId ? 'Dinding Surat Publik' : 'Public Letter Wall'}
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-line-soft bg-soft-white px-3 py-1 text-xs font-semibold text-warm-brown">
              <CheckCircle2 className="h-3.5 w-3.5 text-dusty-rose" />
              <span>
                {letters.length} {isId ? 'surat disetujui' : 'approved letters'}
              </span>
            </span>
          </div>

          {loadError ? (
            <div
              role="alert"
              className="rounded-2xl border border-line-soft bg-blush p-5 text-sm text-dark-text"
            >
              {loadError}
            </div>
          ) : letters.length === 0 ? (
            <StickyNoteCard
              tone="cream"
              stitched
              className="py-10 text-center"
            >
              <div className="mx-auto mb-3 flex justify-center">
                <EnvelopeDoodle />
              </div>
              <div className="mx-auto mb-2 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line-soft bg-soft-white text-dusty-rose">
                <MessageSquareHeart className="h-4 w-4" />
              </div>
              <h3 className="font-display text-lg font-bold text-dark-text">
                {isId
                  ? 'Belum ada surat publik yang tampil'
                  : 'No public letters displayed yet'}
              </h3>
              <p className="mx-auto mt-1.5 max-w-sm text-sm text-warm-brown">
                {isId
                  ? 'Jadilah yang pertama menitipkan catatan hangat di kotak sebelah kiri!'
                  : 'Be the first to leave a cozy little note using the letter box!'}
              </p>
            </StickyNoteCard>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {letters.map((letter, idx) => {
                const toneStyle =
                  TONE_OPTIONS.find((t) => t.value === letter.stickerTone)
                    ?.cardBg ?? 'bg-blush/40';
                const activeStamps = stampMap[letter.id] ?? [];
                const isReplyOpen = Boolean(openReplies[letter.id]);

                return (
                  <ScrollReveal
                    key={letter.id}
                    delayMs={Math.min(idx * 40, 200)}
                  >
                    <article
                      className={`group relative flex h-full flex-col justify-between rounded-3xl border border-line-soft ${toneStyle} p-5 pt-6 transition-all duration-200 hover:-translate-y-1 hover:border-dusty-rose/45 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0 paper-shadow`}
                    >
                      <WashiTape
                        tone={letter.stickerTone}
                        className="absolute -top-2.5 left-1/2 w-14 -translate-x-1/2 -rotate-2"
                      />

                      <div>
                        <div className="flex items-start justify-between gap-2 text-xs">
                          <div>
                            <p className="font-semibold text-dark-text">
                              {letter.isAnonymous
                                ? isId
                                  ? 'Pengirim Anonim'
                                  : 'Anonymous'
                                : letter.senderName ||
                                  (isId ? 'Pengunjung' : 'Visitor')}
                            </p>
                            {!letter.isAnonymous && letter.senderRelation ? (
                              <p className="text-[11px] text-warm-brown">
                                {letter.senderRelation}
                              </p>
                            ) : null}
                          </div>

                          <span
                            aria-hidden="true"
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line-soft bg-soft-white/90 text-dusty-rose"
                          >
                            <Heart className="h-3.5 w-3.5" />
                          </span>
                        </div>

                        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-dark-text">
                          {letter.message}
                        </p>

                        {/* Amplop Balasan Oniel yang Interaktif */}
                        {letter.adminReply ? (
                          <div className="mt-4">
                            <button
                              type="button"
                              onClick={() => toggleReplyEnvelope(letter.id)}
                              aria-expanded={isReplyOpen}
                              className="flex min-h-10 w-full items-center justify-between gap-2 rounded-2xl border border-dusty-rose/40 bg-soft-white/95 px-3.5 py-2 text-left text-xs font-semibold text-dark-text hover:bg-cream active:scale-[0.99] transition-all duration-150 cursor-pointer"
                            >
                              <span className="inline-flex items-center gap-1.5">
                                {isReplyOpen ? (
                                  <MailOpen className="h-3.5 w-3.5 text-dusty-rose" />
                                ) : (
                                  <Mail className="h-3.5 w-3.5 text-dusty-rose" />
                                )}
                                <span>
                                  {isReplyOpen
                                    ? isId
                                      ? 'Tutup Balasan Oniel'
                                      : "Close Oniel's Reply"
                                    : isId
                                      ? 'Buka Amplop Balasan Oniel'
                                      : "Open Oniel's Reply"}
                                </span>
                              </span>
                              <ChevronDown
                                className={`h-4 w-4 text-warm-brown transition-transform duration-200 ${
                                  isReplyOpen ? 'rotate-180' : ''
                                }`}
                              />
                            </button>

                            {isReplyOpen ? (
                              <div className="scrapbook-fade-in mt-2 rounded-2xl border border-dashed border-dusty-rose/45 bg-soft-white p-3.5 text-xs leading-relaxed text-dark-text shadow-2xs">
                                <p className="font-semibold text-dusty-rose">
                                  {isId
                                    ? 'Dari Meja Oniel:'
                                    : "From Oniel's Desk:"}
                                </p>
                                <p className="mt-1 whitespace-pre-wrap">
                                  {letter.adminReply}
                                </p>
                              </div>
                            ) : null}
                          </div>
                        ) : null}
                      </div>

                      {/* Stempel Reaksi & Tanggal */}
                      <div className="mt-4 border-t border-line-soft/80 pt-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {STAMP_OPTIONS.map((stamp) => {
                            const Icon = stamp.icon;
                            const isStamped = activeStamps.includes(stamp.key);
                            return (
                              <button
                                key={stamp.key}
                                type="button"
                                aria-pressed={isStamped}
                                onClick={() => toggleStamp(letter.id, stamp.key)}
                                className={`inline-flex min-h-8 items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition-all active:scale-90 motion-reduce:transition-none cursor-pointer ${
                                  isStamped
                                    ? `${stamp.activeClass} shadow-2xs`
                                    : 'border-line-soft bg-soft-white/80 text-warm-brown hover:bg-soft-white hover:text-dark-text'
                                }`}
                              >
                                <Icon
                                  className={`h-3 w-3 ${
                                    isStamped ? 'text-dusty-rose' : ''
                                  }`}
                                  aria-hidden="true"
                                />
                                <span>
                                  {isId ? stamp.labelId : stamp.labelEn}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {letter.createdAt ? (
                          <p className="mt-2.5 text-[11px] text-warm-brown">
                            {formatLetterDate(letter.createdAt, isId)}
                          </p>
                        ) : null}
                      </div>
                    </article>
                  </ScrollReveal>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}