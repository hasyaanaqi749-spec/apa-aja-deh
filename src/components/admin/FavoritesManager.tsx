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
  Heart,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { AdminFavoriteRecord } from '@/lib/supabase/adminFavorites';
import {
  deleteFavoriteAction,
  saveFavoriteAction,
  toggleFavoritePublishAction,
  type SaveFavoritePayload,
} from '@/app/admin/(dashboard)/favorites/actions';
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
import type { FavoriteCategory, PastelTone } from '@/types/content';

interface FavoritesManagerProps {
  initialItems: AdminFavoriteRecord[];
  loadError: string | null;
}

const CATEGORY_OPTIONS: Array<{
  value: Exclude<FavoriteCategory, 'music'>;
  label: string;
}> = [
  { value: 'movie', label: 'Movie' },
  { value: 'series', label: 'Series / Drama' },
  { value: 'anime', label: 'Anime' },
  { value: 'book', label: 'Book' },
  { value: 'game', label: 'Game' },
  { value: 'hobby', label: 'Hobby' },
  { value: 'other', label: 'Other' },
];

const TONE_OPTIONS: Array<{ value: PastelTone; label: string }> = [
  { value: 'blush', label: 'Blush Pink' },
  { value: 'lavender', label: 'Lavender' },
  { value: 'baby-blue', label: 'Baby Blue' },
  { value: 'sage', label: 'Sage Green' },
  { value: 'cream', label: 'Vanilla Cream' },
];

const EMPTY_FORM: SaveFavoritePayload = {
  category: 'movie',
  title: '',
  creatorOrArtist: '',
  noteEn: '',
  noteId: '',
  coverImageUrl: '',
  externalLink: '',
  tone: 'blush',
  sortOrder: 0,
  isPublished: true,
};

export function FavoritesManager({
  initialItems,
  loadError,
}: FavoritesManagerProps) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'published' | 'draft'
  >('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<SaveFavoritePayload>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<AdminFavoriteRecord | null>(
    null
  );

  const [isUploading, setIsUploading] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const filteredItems = initialItems.filter((item) => {
    if (statusFilter === 'published' && !item.isPublished) return false;
    if (statusFilter === 'draft' && item.isPublished) return false;
    if (categoryFilter !== 'all' && item.category !== categoryFilter) {
      return false;
    }

    const keyword = search.trim().toLowerCase();
    if (!keyword) return true;
    return (
      item.title.toLowerCase().includes(keyword) ||
      item.creatorOrArtist.toLowerCase().includes(keyword) ||
      item.noteEn.toLowerCase().includes(keyword) ||
      item.noteId.toLowerCase().includes(keyword)
    );
  });

  const openCreateModal = () => {
    setFeedback(null);
    setForm({
      ...EMPTY_FORM,
      sortOrder: initialItems.length + 1,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: AdminFavoriteRecord) => {
    setFeedback(null);
    setForm({
      id: item.id,
      category: item.category,
      title: item.title,
      creatorOrArtist: item.creatorOrArtist,
      noteEn: item.noteEn,
      noteId: item.noteId,
      coverImageUrl: item.coverImageUrl,
      externalLink: item.externalLink,
      tone: item.tone,
      sortOrder: item.sortOrder,
      isPublished: item.isPublished,
    });
    setIsModalOpen(true);
  };

  const handleCoverUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setFeedback(null);
    setIsUploading(true);

    const result = await compressAndUploadDiaryImage(file, 'favorites');
    setIsUploading(false);

    if (!result.ok) {
      setFeedback({
        variant: 'error',
        message: result.error,
      });
      return;
    }

    setForm((prev) => ({ ...prev, coverImageUrl: result.publicUrl }));
    const sizeInfo = result.wasCompressed
      ? ` (${formatFileSizeLabel(result.originalBytes)} → ${formatFileSizeLabel(result.uploadedBytes)})`
      : '';
    setFeedback({
      variant: 'success',
      message: `Gambar cover siap disimpan${sizeInfo}!`,
    });
  };

  const handleSubmitForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const result = await saveFavoriteAction(form);
      if (result.success) {
        setIsModalOpen(false);
        setFeedback({ variant: 'success', message: result.message });
        router.refresh();
      } else {
        setFeedback({ variant: 'error', message: result.message });
      }
    });
  };

  const handleTogglePublish = (item: AdminFavoriteRecord) => {
    setFeedback(null);
    startTransition(async () => {
      const result = await toggleFavoritePublishAction(
        item.id,
        !item.isPublished
      );
      setFeedback({
        variant: result.success ? 'success' : 'error',
        message: result.message,
      });
      if (result.success) router.refresh();
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    setFeedback(null);

    startTransition(async () => {
      const result = await deleteFavoriteAction(targetId);
      setDeleteTarget(null);
      setFeedback({
        variant: result.success ? 'success' : 'error',
        message: result.message,
      });
      if (result.success) router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Admin • Favorites Management"
        title="Kelola My Favorites"
        description="Tambah, edit, atau arsipkan film, buku, game, anime, dan hobi kesukaan Oniel. (Untuk lagu & playlist, kelola di menu Music Corner.)"
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/favorites"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl border border-[#E9DDF5] bg-white px-4 py-2 text-xs font-medium text-[#51454D] hover:bg-[#F8E8EE]/60"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Halaman Publik</span>
            </Link>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-2xl bg-[#C98FA6] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#B87D95]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Favorite</span>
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

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#806B70]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul, kreator, atau catatan..."
            className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white pl-10 pr-4 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
          />
        </div>

        <select
          aria-label="Filter kategori"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="min-h-11 rounded-2xl border border-[#E9DDF5] bg-white px-3 text-base font-medium text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-xs"
        >
          <option value="all">Semua Kategori</option>
          {CATEGORY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter status publikasi"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | 'published' | 'draft')
          }
          className="min-h-11 rounded-2xl border border-[#E9DDF5] bg-white px-3 text-base font-medium text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-xs"
        >
          <option value="all">Semua Status ({initialItems.length})</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* List Konten */}
      {filteredItems.length === 0 ? (
        <AdminEmptyState
          title="Belum ada item favorite"
          description={
            initialItems.length === 0
              ? 'Tambahkan film, buku, anime, game, atau hobi favorit pertama Oniel.'
              : 'Tidak ada item yang cocok dengan filter pencarian Anda.'
          }
          action={
            initialItems.length === 0 ? (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl bg-[#C98FA6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B87D95]"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Favorite Pertama</span>
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 paper-shadow"
            >
              <div>
                <div className="flex items-start gap-3.5">
                  <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#F8E8EE] bg-[#F8E8EE]/60">
                    {item.coverImageUrl ? (
                      <Image
                        src={item.coverImageUrl}
                        alt={item.title}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      <Heart className="h-6 w-6 text-[#C98FA6]" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-lg bg-[#E9DDF5]/70 px-2 py-0.5 text-[11px] font-semibold uppercase text-[#51454D]">
                        {item.category}
                      </span>
                      <span
                        className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold ${
                          item.isPublished
                            ? 'bg-[#E3EEDC] text-[#3F5E38]'
                            : 'bg-[#FFF2D9] text-[#8E6A38]'
                        }`}
                      >
                        {item.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <h2 className="mt-1.5 truncate font-serif text-base font-semibold text-[#51454D]">
                      {item.title}
                    </h2>
                    {item.creatorOrArtist ? (
                      <p className="truncate text-xs text-[#806B70]">
                        {item.creatorOrArtist}
                      </p>
                    ) : null}
                  </div>
                </div>

                {item.noteId || item.noteEn ? (
                  <p className="mt-3 line-clamp-2 text-xs text-[#806B70]">
                    {item.noteId || item.noteEn}
                  </p>
                ) : null}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F8E8EE] pt-3">
                <span className="text-[11px] text-[#806B70]">
                  Urutan #{item.sortOrder}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleTogglePublish(item)}
                    title={item.isPublished ? 'Jadikan Draft' : 'Publikasikan'}
                    className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-[#E9DDF5] bg-white px-2.5 py-1 text-xs font-medium text-[#51454D] hover:bg-[#FFF2D9]/60 disabled:opacity-50"
                  >
                    {item.isPublished ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                    <span>{item.isPublished ? 'Draft' : 'Publish'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => openEditModal(item)}
                    aria-label={`Edit ${item.title}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E9DDF5] bg-white text-[#51454D] hover:bg-[#E9DDF5]/60 disabled:opacity-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Hapus ${item.title}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#F8E8EE] bg-white text-[#B85C7E] hover:bg-[#F8E8EE] disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modal Tambah / Edit */}
      {isModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#51454D]/40 p-2 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <div className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 sm:p-6 paper-shadow">
            <div className="flex items-center justify-between border-b border-[#F8E8EE] pb-4">
              <h2 className="font-serif text-xl font-semibold text-[#51454D]">
                {form.id ? 'Edit Favorite' : 'Tambah Favorite Baru'}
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

            <form onSubmit={handleSubmitForm} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Kategori *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as Exclude<
                          FavoriteCategory,
                          'music'
                        >,
                      }))
                    }
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  >
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Judul *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="Contoh: Whisper of the Heart"
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Kreator / Penulis / Studio
                  </label>
                  <input
                    type="text"
                    value={form.creatorOrArtist}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        creatorOrArtist: e.target.value,
                      }))
                    }
                    placeholder="Contoh: Studio Ghibli"
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#51454D]">
                      Warna Kartu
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

              {/* Upload Cover */}
              <div className="space-y-3 rounded-2xl border border-[#F8E8EE] bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#51454D]">
                    Gambar Cover (Otomatis dikompres)
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#E9DDF5] px-3 py-1.5 text-xs font-semibold text-[#51454D] hover:bg-[#DECBF2]">
                      {isUploading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {isUploading ? 'Mengompres...' : 'Unggah Gambar'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverUpload}
                        disabled={isUploading || isPending}
                        className="sr-only"
                      />
                    </label>
                    {form.coverImageUrl ? (
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, coverImageUrl: '' }))
                        }
                        className="inline-flex min-h-10 items-center rounded-xl border border-[#F8E8EE] px-2.5 text-xs font-medium text-[#B85C7E] hover:bg-[#F8E8EE]"
                      >
                        Hapus
                      </button>
                    ) : null}
                  </div>
                </div>

                {form.coverImageUrl ? (
                  <div className="relative h-24 w-24 overflow-hidden rounded-2xl border border-[#E9DDF5] bg-[#F8E8EE]/40">
                    <Image
                      src={form.coverImageUrl}
                      alt="Preview gambar cover"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                ) : null}

                <input
                  type="url"
                  value={form.coverImageUrl}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      coverImageUrl: e.target.value,
                    }))
                  }
                  placeholder="https://... (otomatis terisi setelah upload)"
                  className="min-h-11 w-full rounded-xl border border-[#E9DDF5] px-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#51454D]">
                  Link Eksternal (Opsional)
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
                  placeholder="https://..."
                  className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Catatan (EN)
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
                    Catatan (ID)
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
                  <span>Publikasikan ke website (Published)</span>
                </label>

                <div className="flex w-full gap-2 sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    disabled={isPending}
                    className="min-h-11 flex-1 rounded-2xl border border-[#E9DDF5] bg-white px-4 py-2 text-xs font-medium text-[#51454D] hover:bg-[#F8E8EE]/50 sm:flex-none"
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
        title="Hapus Item Favorite?"
        description={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus "${deleteTarget.title}" secara permanen?`
            : ''
        }
        isLoading={isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}