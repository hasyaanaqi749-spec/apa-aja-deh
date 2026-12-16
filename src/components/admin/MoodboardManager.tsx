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
  Images,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { AdminMoodboardRecord } from '@/lib/supabase/adminMusicAndMoodboard';
import {
  deleteMoodboardAction,
  saveMoodboardAction,
  toggleMoodboardPublishAction,
  type SaveMoodboardPayload,
} from '@/app/admin/(dashboard)/moodboard/actions';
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
import type {
  MoodboardCollection,
  MoodboardFrameSize,
  PastelTone,
} from '@/types/content';

interface MoodboardManagerProps {
  initialItems: AdminMoodboardRecord[];
  loadError: string | null;
}

const COLLECTION_OPTIONS: Array<{
  value: MoodboardCollection;
  label: string;
}> = [
  { value: 'cozy-desk', label: 'Cozy Desk' },
  { value: 'pastel-skies', label: 'Pastel Skies' },
  { value: 'soft-wardrobe', label: 'Soft Wardrobe' },
  { value: 'cafe-moments', label: 'Cafe Moments' },
  { value: 'other', label: 'Other' },
];

const FRAME_OPTIONS: Array<{ value: MoodboardFrameSize; label: string }> = [
  { value: 'square', label: 'Square (1:1)' },
  { value: 'portrait', label: 'Portrait (3:4)' },
  { value: 'landscape', label: 'Landscape (4:3)' },
];

const TONE_OPTIONS: Array<{ value: PastelTone; label: string }> = [
  { value: 'blush', label: 'Blush Pink' },
  { value: 'lavender', label: 'Lavender' },
  { value: 'baby-blue', label: 'Baby Blue' },
  { value: 'sage', label: 'Sage Green' },
  { value: 'cream', label: 'Vanilla Cream' },
];

const EMPTY_FORM: SaveMoodboardPayload = {
  titleEn: '',
  titleId: '',
  captionEn: '',
  captionId: '',
  imageUrl: '',
  collection: 'cozy-desk',
  paletteTone: 'blush',
  frameSize: 'square',
  sortOrder: 0,
  isPublished: true,
};

export function MoodboardManager({
  initialItems,
  loadError,
}: MoodboardManagerProps) {
  const router = useRouter();
  const [collectionFilter, setCollectionFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<SaveMoodboardPayload>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] =
    useState<AdminMoodboardRecord | null>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const filtered = initialItems.filter((item) =>
    collectionFilter === 'all' ? true : item.collection === collectionFilter
  );

  const openCreate = () => {
    setFeedback(null);
    setForm({ ...EMPTY_FORM, sortOrder: initialItems.length + 1 });
    setIsModalOpen(true);
  };

  const openEdit = (item: AdminMoodboardRecord) => {
    setFeedback(null);
    setForm({
      id: item.id,
      titleEn: item.titleEn,
      titleId: item.titleId,
      captionEn: item.captionEn,
      captionId: item.captionId,
      imageUrl: item.imageUrl,
      collection: item.collection,
      paletteTone: item.paletteTone,
      frameSize: item.frameSize,
      sortOrder: item.sortOrder,
      isPublished: item.isPublished,
    });
    setIsModalOpen(true);
  };

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setFeedback(null);
    setIsUploading(true);

    const result = await compressAndUploadDiaryImage(file, 'moodboard');
    setIsUploading(false);

    if (!result.ok) {
      setFeedback({
        variant: 'error',
        message: result.error,
      });
      return;
    }

    setForm((prev) => ({ ...prev, imageUrl: result.publicUrl }));
    const sizeInfo = result.wasCompressed
      ? ` (${formatFileSizeLabel(result.originalBytes)} → ${formatFileSizeLabel(result.uploadedBytes)})`
      : '';
    setFeedback({
      variant: 'success',
      message: `Gambar moodboard siap disimpan${sizeInfo}!`,
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await saveMoodboardAction(form);
      if (res.success) {
        setIsModalOpen(false);
        setFeedback({ variant: 'success', message: res.message });
        router.refresh();
      } else {
        setFeedback({ variant: 'error', message: res.message });
      }
    });
  };

  const handleTogglePublish = (item: AdminMoodboardRecord) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleMoodboardPublishAction(
        item.id,
        !item.isPublished
      );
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
      const res = await deleteMoodboardAction(id);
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
        eyebrow="Admin • Moodboard Management"
        title="Kelola Moodboard"
        description="Unggah gambar estetis, atur koleksi, ukuran bingkai kolase, dan caption bilingual."
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/moodboard"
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
              <span>Tambah Gambar</span>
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

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-4">
        <span className="text-xs font-medium text-[#806B70]">
          Menampilkan {filtered.length} dari {initialItems.length} item moodboard
        </span>

        <select
          aria-label="Filter koleksi moodboard"
          value={collectionFilter}
          onChange={(e) => setCollectionFilter(e.target.value)}
          className="min-h-11 rounded-2xl border border-[#E9DDF5] bg-white px-3 text-base font-medium text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-xs"
        >
          <option value="all">Semua Koleksi</option>
          {COLLECTION_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState
          title="Belum ada gambar moodboard"
          description="Unggah gambar pertama untuk mengisi kolase moodboard Oniel."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl bg-[#C98FA6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B87D95]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Gambar Pertama</span>
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] paper-shadow"
            >
              <div>
                <div className="relative aspect-4/3 w-full bg-[#F8E8EE]/50">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.titleEn}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[#C98FA6]">
                      <Images className="h-8 w-8" />
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-lg bg-[#E9DDF5]/70 px-2 py-0.5 text-[11px] font-medium text-[#51454D]">
                      {item.collection}
                    </span>
                    <span className="rounded-lg bg-[#DCEAF5]/80 px-2 py-0.5 text-[11px] font-medium text-[#37546D]">
                      {item.frameSize}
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

                  <h2 className="mt-2 truncate font-serif text-base font-semibold text-[#51454D]">
                    {item.titleId || item.titleEn}
                  </h2>
                  {item.captionId || item.captionEn ? (
                    <p className="mt-1 line-clamp-2 text-xs text-[#806B70]">
                      {item.captionId || item.captionEn}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[#F8E8EE] px-4 py-3">
                <span className="truncate text-[11px] text-[#806B70]">
                  Urutan #{item.sortOrder}
                </span>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleTogglePublish(item)}
                    className="inline-flex h-10 items-center gap-1 rounded-xl border border-[#E9DDF5] bg-white px-2.5 text-xs font-medium text-[#51454D] hover:bg-[#FFF2D9]/60"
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
                    onClick={() => openEdit(item)}
                    aria-label={`Edit ${item.titleEn}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E9DDF5] bg-white text-[#51454D] hover:bg-[#E9DDF5]/60"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Hapus ${item.titleEn}`}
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

      {/* Modal Tambah / Edit Moodboard */}
      {isModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#51454D]/40 p-2 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <div className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 sm:p-6 paper-shadow">
            <div className="flex items-center justify-between border-b border-[#F8E8EE] pb-4">
              <h2 className="font-serif text-xl font-semibold text-[#51454D]">
                {form.id ? 'Edit Moodboard' : 'Tambah Item Moodboard'}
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
              <div className="space-y-3 rounded-2xl border border-[#F8E8EE] bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#51454D]">
                    Gambar Moodboard * (Otomatis dikompres)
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
                        onChange={handleImageUpload}
                        disabled={isUploading || isPending}
                        className="sr-only"
                      />
                    </label>
                    {form.imageUrl ? (
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, imageUrl: '' }))
                        }
                        className="inline-flex min-h-10 items-center rounded-xl border border-[#F8E8EE] px-2.5 text-xs font-medium text-[#B85C7E] hover:bg-[#F8E8EE]"
                      >
                        Hapus
                      </button>
                    ) : null}
                  </div>
                </div>

                {form.imageUrl ? (
                  <div className="relative aspect-4/3 w-full max-w-xs overflow-hidden rounded-2xl border border-[#E9DDF5] bg-[#F8E8EE]/40">
                    <Image
                      src={form.imageUrl}
                      alt="Preview gambar moodboard"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                ) : null}

                <input
                  type="url"
                  required
                  value={form.imageUrl}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                  }
                  placeholder="https://... (otomatis terisi setelah upload)"
                  className="min-h-11 w-full rounded-xl border border-[#E9DDF5] px-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-xs"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Title (EN) *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.titleEn}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, titleEn: e.target.value }))
                    }
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Judul (ID) *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.titleId}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, titleId: e.target.value }))
                    }
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Koleksi
                  </label>
                  <select
                    value={form.collection}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        collection: e.target.value as MoodboardCollection,
                      }))
                    }
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  >
                    {COLLECTION_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Ukuran Frame
                  </label>
                  <select
                    value={form.frameSize}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        frameSize: e.target.value as MoodboardFrameSize,
                      }))
                    }
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  >
                    {FRAME_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Palette Warna
                  </label>
                  <select
                    value={form.paletteTone}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        paletteTone: e.target.value as PastelTone,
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

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Caption (EN)
                  </label>
                  <textarea
                    rows={2}
                    value={form.captionEn}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, captionEn: e.target.value }))
                    }
                    className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Caption (ID)
                  </label>
                  <textarea
                    rows={2}
                    value={form.captionId}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, captionId: e.target.value }))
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
                  <span>Published</span>
                </label>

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
        title="Hapus Item Moodboard?"
        description={
          deleteTarget
            ? `Hapus "${deleteTarget.titleId || deleteTarget.titleEn}" dari Moodboard?`
            : ''
        }
        isLoading={isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}