'use client';

import {
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ExternalLink,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Music,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { AdminMusicRecord } from '@/lib/supabase/adminMusicAndMoodboard';
import {
  deleteMusicTrackAction,
  saveMusicTrackAction,
  toggleMusicFeaturedAction,
  toggleMusicPublishAction,
  type SaveMusicPayload,
} from '@/app/admin/(dashboard)/music/actions';
import {
  AdminConfirmDialog,
  AdminEmptyState,
  AdminNotice,
  AdminPageHeader,
} from '@/components/admin/AdminUiPrimitives';
import {
  compressAndUploadDiaryImage,
  formatFileSizeLabel,
} from '@/lib/utils/uploadAdminImage';
import type { MusicPlaylistCategory, PastelTone } from '@/types/content';

interface MusicManagerProps {
  initialItems: AdminMusicRecord[];
  loadError: string | null;
}

const PLAYLIST_OPTIONS: Array<{
  value: MusicPlaylistCategory;
  label: string;
}> = [
  { value: 'morning-tea', label: 'Morning Tea' },
  { value: 'late-night', label: 'Late Night' },
  { value: 'rainy-day', label: 'Rainy Day' },
  { value: 'sunny-walk', label: 'Sunny Walk' },
  { value: 'other', label: 'Other' },
];

const TONE_OPTIONS: Array<{ value: PastelTone; label: string }> = [
  { value: 'lavender', label: 'Lavender' },
  { value: 'blush', label: 'Blush Pink' },
  { value: 'baby-blue', label: 'Baby Blue' },
  { value: 'sage', label: 'Sage Green' },
  { value: 'cream', label: 'Vanilla Cream' },
];

const EMPTY_FORM: SaveMusicPayload = {
  title: '',
  artist: '',
  albumOrRelease: '',
  playlistCategory: 'late-night',
  platformName: 'Spotify',
  noteEn: '',
  noteId: '',
  artworkUrl: '',
  externalLink: '',
  isFeatured: false,
  tone: 'lavender',
  sortOrder: 0,
  isPublished: true,
};

export function MusicManager({ initialItems, loadError }: MusicManagerProps) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [playlistFilter, setPlaylistFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<SaveMusicPayload>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<AdminMusicRecord | null>(
    null
  );

  const [isUploading, setIsUploading] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const filtered = initialItems.filter((item) => {
    if (playlistFilter !== 'all' && item.playlistCategory !== playlistFilter) {
      return false;
    }
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.artist.toLowerCase().includes(q) ||
      item.albumOrRelease.toLowerCase().includes(q)
    );
  });

  const openCreate = () => {
    setFeedback(null);
    setForm({ ...EMPTY_FORM, sortOrder: initialItems.length + 1 });
    setIsModalOpen(true);
  };

  const openEdit = (item: AdminMusicRecord) => {
    setFeedback(null);
    setForm({
      id: item.id,
      title: item.title,
      artist: item.artist,
      albumOrRelease: item.albumOrRelease,
      playlistCategory: item.playlistCategory,
      platformName: item.platformName,
      noteEn: item.noteEn,
      noteId: item.noteId,
      artworkUrl: item.artworkUrl,
      externalLink: item.externalLink,
      isFeatured: item.isFeatured,
      tone: item.tone,
      sortOrder: item.sortOrder,
      isPublished: item.isPublished,
    });
    setIsModalOpen(true);
  };

  const handleArtworkUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setFeedback(null);
    setIsUploading(true);

    const result = await compressAndUploadDiaryImage(file, 'music');
    setIsUploading(false);

    if (!result.ok) {
      setFeedback({
        variant: 'error',
        message: result.error,
      });
      return;
    }

    setForm((prev) => ({ ...prev, artworkUrl: result.publicUrl }));
    const sizeInfo = result.wasCompressed
      ? ` (${formatFileSizeLabel(result.originalBytes)} → ${formatFileSizeLabel(result.uploadedBytes)})`
      : '';
    setFeedback({
      variant: 'success',
      message: `Album artwork siap disimpan${sizeInfo}!`,
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await saveMusicTrackAction(form);
      if (res.success) {
        setIsModalOpen(false);
        setFeedback({ variant: 'success', message: res.message });
        router.refresh();
      } else {
        setFeedback({ variant: 'error', message: res.message });
      }
    });
  };

  const handleTogglePublish = (item: AdminMusicRecord) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleMusicPublishAction(item.id, !item.isPublished);
      setFeedback({
        variant: res.success ? 'success' : 'error',
        message: res.message,
      });
      if (res.success) router.refresh();
    });
  };

  const handleToggleFeatured = (item: AdminMusicRecord) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleMusicFeaturedAction(item.id, !item.isFeatured);
      setFeedback({
        variant: res.success ? 'success' : 'error',
        message: res.message,
      });
      if (res.success) router.refresh();
    });
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    startTransition(async () => {
      const res = await deleteMusicTrackAction(id);
      setDeleteTarget(null);
      setFeedback({
        variant: res.success ? 'success' : 'error',
        message: res.message,
      });
      if (res.success) router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Admin • Music Management"
        title="Kelola Music Corner"
        description="Atur lagu unggulan, playlist mood, album artwork, dan tautan musik Oniel."
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/music"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl border border-[#E9DDF5] bg-white px-4 py-2 text-xs font-medium text-[#51454D] hover:bg-[#F8E8EE]/60"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Halaman Publik</span>
            </Link>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-2xl bg-[#C98FA6] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#B87D95]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Lagu</span>
            </button>
          </div>
        }
      />

      {loadError ? (
        <AdminNotice
          variant="error"
          title="Gagal memuat data"
          message={loadError}
        />
      ) : null}

      {feedback && !isModalOpen ? (
        <AdminNotice variant={feedback.variant} message={feedback.message} />
      ) : null}

      <div className="flex flex-col gap-3 rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#806B70]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul lagu, artis, atau album..."
            className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white pl-10 pr-4 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
          />
        </div>

        <select
          aria-label="Filter playlist"
          value={playlistFilter}
          onChange={(e) => setPlaylistFilter(e.target.value)}
          className="min-h-11 rounded-2xl border border-[#E9DDF5] bg-white px-3 text-base font-medium text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-xs"
        >
          <option value="all">Semua Playlist ({initialItems.length})</option>
          {PLAYLIST_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState
          title="Belum ada lagu di Music Corner"
          description="Tambahkan lagu atau playlist favorit Oniel beserta album artwork-nya."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl bg-[#C98FA6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B87D95]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Lagu Pertama</span>
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 paper-shadow"
            >
              <div>
                <div className="flex items-start gap-3.5">
                  <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E9DDF5] bg-[#E9DDF5]/50">
                    {item.artworkUrl ? (
                      <Image
                        src={item.artworkUrl}
                        alt={item.title}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      <Music className="h-6 w-6 text-[#7B6296]" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {item.isFeatured ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFF2D9] px-2 py-0.5 text-[11px] font-semibold text-[#8E6A38]">
                          <Star className="h-3 w-3 fill-current" />
                          Featured
                        </span>
                      ) : null}
                      <span
                        className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold ${
                          item.isPublished
                            ? 'bg-[#E3EEDC] text-[#3F5E38]'
                            : 'bg-[#F8E8EE] text-[#806B70]'
                        }`}
                      >
                        {item.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </div>

                    <h2 className="mt-1.5 truncate font-serif text-base font-semibold text-[#51454D]">
                      {item.title}
                    </h2>
                    <p className="truncate text-xs text-[#806B70]">
                      {item.artist}
                      {item.albumOrRelease ? ` • ${item.albumOrRelease}` : ''}
                    </p>
                  </div>
                </div>

                {item.noteId || item.noteEn ? (
                  <p className="mt-3 line-clamp-2 text-xs text-[#806B70]">
                    {item.noteId || item.noteEn}
                  </p>
                ) : null}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F8E8EE] pt-3">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleToggleFeatured(item)}
                  className={`inline-flex min-h-10 items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-medium transition-colors ${
                    item.isFeatured
                      ? 'border-[#F2D3A0] bg-[#FFF2D9] text-[#8E6A38]'
                      : 'border-[#E9DDF5] bg-white text-[#806B70] hover:bg-[#FFF2D9]/60'
                  }`}
                >
                  <Star
                    className={`h-3.5 w-3.5 ${
                      item.isFeatured ? 'fill-current' : ''
                    }`}
                  />
                  <span>
                    {item.isFeatured ? 'Unggulan' : 'Jadikan Featured'}
                  </span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleTogglePublish(item)}
                    aria-label={item.isPublished ? 'Set Draft' : 'Publish'}
                    className="inline-flex h-10 items-center gap-1 rounded-xl border border-[#E9DDF5] bg-white px-2.5 text-xs font-medium text-[#51454D] hover:bg-[#FFF2D9]/60"
                  >
                    {item.isPublished ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => openEdit(item)}
                    aria-label={`Edit ${item.title}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E9DDF5] bg-white text-[#51454D] hover:bg-[#E9DDF5]/60"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Hapus ${item.title}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#F8E8EE] bg-white text-[#B85C7E] hover:bg-[#F8E8EE]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modal Tambah / Edit Lagu */}
      {isModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#51454D]/40 p-2 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <div className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 sm:p-6 paper-shadow">
            <div className="flex items-center justify-between border-b border-[#F8E8EE] pb-4">
              <h2 className="font-serif text-xl font-semibold text-[#51454D]">
                {form.id ? 'Edit Lagu' : 'Tambah Lagu Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Tutup modal"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#806B70] hover:bg-[#F8E8EE]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {feedback ? (
              <div className="mt-4">
                <AdminNotice
                  variant={feedback.variant}
                  message={feedback.message}
                />
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Judul Lagu *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Artis / Penyanyi *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.artist}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, artist: e.target.value }))
                    }
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Album / Rilis
                  </label>
                  <input
                    type="text"
                    value={form.albumOrRelease}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        albumOrRelease: e.target.value,
                      }))
                    }
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Playlist Mood
                  </label>
                  <select
                    value={form.playlistCategory}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        playlistCategory: e.target
                          .value as MusicPlaylistCategory,
                      }))
                    }
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  >
                    {PLAYLIST_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Platform (mis. Spotify)
                  </label>
                  <input
                    type="text"
                    value={form.platformName}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        platformName: e.target.value,
                      }))
                    }
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#51454D]">
                      Warna
                    </label>
                    <select
                      value={form.tone}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          tone: e.target.value as PastelTone,
                        }))
                      }
                      className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                    >
                      {TONE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#51454D]">
                      Urutan
                    </label>
                    <input
                      type="number"
                      value={form.sortOrder}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          sortOrder: Number(e.target.value) || 0,
                        }))
                      }
                      className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-[#F8E8EE] bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#51454D]">
                    Album Artwork (Otomatis dikompres)
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#E9DDF5] px-3 py-1.5 text-xs font-semibold text-[#51454D] hover:bg-[#DECBF2]">
                      {isUploading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {isUploading ? 'Mengompres...' : 'Unggah Artwork'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleArtworkUpload}
                        disabled={isUploading || isPending}
                        className="sr-only"
                      />
                    </label>
                    {form.artworkUrl ? (
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, artworkUrl: '' }))
                        }
                        className="inline-flex min-h-10 items-center rounded-xl border border-[#F8E8EE] px-2.5 text-xs font-medium text-[#B85C7E] hover:bg-[#F8E8EE]"
                      >
                        Hapus
                      </button>
                    ) : null}
                  </div>
                </div>

                {form.artworkUrl ? (
                  <div className="relative h-24 w-24 overflow-hidden rounded-2xl border border-[#E9DDF5] bg-[#E9DDF5]/40">
                    <Image
                      src={form.artworkUrl}
                      alt="Preview album artwork"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                ) : null}

                <input
                  type="url"
                  value={form.artworkUrl}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, artworkUrl: e.target.value }))
                  }
                  placeholder="https://..."
                  className="min-h-11 w-full rounded-xl border border-[#E9DDF5] px-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#51454D]">
                  Link Dengarkan Lagu (Opsional)
                </label>
                <input
                  type="url"
                  value={form.externalLink}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      externalLink: e.target.value,
                    }))
                  }
                  placeholder="https://open.spotify.com/..."
                  className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Catatan Lagu (EN)
                  </label>
                  <textarea
                    rows={3}
                    value={form.noteEn}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, noteEn: e.target.value }))
                    }
                    className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Catatan Lagu (ID)
                  </label>
                  <textarea
                    rows={3}
                    value={form.noteId}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, noteId: e.target.value }))
                    }
                    className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F8E8EE] pt-4">
                <div className="flex flex-wrap gap-4">
                  <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-xs font-semibold text-[#51454D]">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          isFeatured: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[#C98FA6]"
                    />
                    <span>Lagu Unggulan (Featured)</span>
                  </label>

                  <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-xs font-semibold text-[#51454D]">
                    <input
                      type="checkbox"
                      checked={form.isPublished}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          isPublished: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[#C98FA6]"
                    />
                    <span>Published</span>
                  </label>
                </div>

                <div className="flex w-full gap-2 sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="min-h-11 flex-1 rounded-2xl border border-[#E9DDF5] bg-white px-4 py-2 text-xs font-medium text-[#51454D] sm:flex-none"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isPending || isUploading}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#C98FA6] px-5 py-2 text-xs font-semibold text-white hover:bg-[#B87D95] disabled:opacity-60 sm:flex-none"
                  >
                    {isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : null}
                    <span>{isPending ? 'Menyimpan...' : 'Simpan'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Lagu?"
        description={
          deleteTarget
            ? `Hapus lagu "${deleteTarget.title}" dari Music Corner?`
            : ''
        }
        isLoading={isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}