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
  Camera,
  ExternalLink,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { AdminMemoryRecord } from '@/lib/supabase/adminMemoriesAndTimeline';
import {
  deleteMemoryAction,
  saveMemoryAction,
  toggleMemoryPublishAction,
  type SaveMemoryPayload,
} from '@/app/admin/(dashboard)/memories/actions';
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
import type { MemoryCategory, PastelTone } from '@/types/content';

interface MemoriesManagerProps {
  initialItems: AdminMemoryRecord[];
  loadError: string | null;
}

const CATEGORY_OPTIONS: Array<{ value: MemoryCategory; label: string }> = [
  { value: 'everyday', label: 'Everyday' },
  { value: 'friends', label: 'Friends' },
  { value: 'travel', label: 'Travel' },
  { value: 'milestones', label: 'Milestones' },
  { value: 'other', label: 'Other' },
];

const TONE_OPTIONS: Array<{ value: PastelTone; label: string }> = [
  { value: 'blush', label: 'Blush Pink' },
  { value: 'lavender', label: 'Lavender' },
  { value: 'baby-blue', label: 'Baby Blue' },
  { value: 'sage', label: 'Sage Green' },
  { value: 'cream', label: 'Vanilla Cream' },
];

const EMPTY_FORM: SaveMemoryPayload = {
  titleEn: '',
  titleId: '',
  storyEn: '',
  storyId: '',
  memoryDate: '',
  dateLabelEn: '',
  dateLabelId: '',
  location: '',
  photoUrl: '',
  category: 'everyday',
  tone: 'blush',
  isPublished: true,
};

export function MemoriesManager({
  initialItems,
  loadError,
}: MemoriesManagerProps) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<SaveMemoryPayload>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<AdminMemoryRecord | null>(
    null
  );

  const [isUploading, setIsUploading] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const filtered = initialItems.filter((item) => {
    if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.titleEn.toLowerCase().includes(q) ||
      item.titleId.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q)
    );
  });

  const openCreate = () => {
    setFeedback(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEdit = (item: AdminMemoryRecord) => {
    setFeedback(null);
    setForm({
      id: item.id,
      titleEn: item.titleEn,
      titleId: item.titleId,
      storyEn: item.storyEn,
      storyId: item.storyId,
      memoryDate: item.memoryDate,
      dateLabelEn: item.dateLabelEn,
      dateLabelId: item.dateLabelId,
      location: item.location,
      photoUrl: item.photoUrl,
      category: item.category,
      tone: item.tone,
      isPublished: item.isPublished,
    });
    setIsModalOpen(true);
  };

  const handlePhotoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setFeedback(null);
    setIsUploading(true);

    const result = await compressAndUploadDiaryImage(file, 'memories');
    setIsUploading(false);

    if (!result.ok) {
      setFeedback({
        variant: 'error',
        message: result.error,
      });
      return;
    }

    setForm((prev) => ({ ...prev, photoUrl: result.publicUrl }));
    const sizeInfo = result.wasCompressed
      ? ` (${formatFileSizeLabel(result.originalBytes)} → ${formatFileSizeLabel(result.uploadedBytes)})`
      : '';
    setFeedback({
      variant: 'success',
      message: `Foto kenangan siap disimpan${sizeInfo}!`,
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await saveMemoryAction(form);
      if (res.success) {
        setIsModalOpen(false);
        setFeedback({ variant: 'success', message: res.message });
        router.refresh();
      } else {
        setFeedback({ variant: 'error', message: res.message });
      }
    });
  };

  const handleTogglePublish = (item: AdminMemoryRecord) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleMemoryPublishAction(item.id, !item.isPublished);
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
      const res = await deleteMemoryAction(id);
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
        eyebrow="Admin • Memories Management"
        title="Kelola Little Memories"
        description="Simpan foto kenangan polaroid, lokasi, tanggal, dan cerita bilingual Oniel."
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/memories"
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
              <span>Tambah Kenangan</span>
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
            placeholder="Cari judul kenangan atau lokasi..."
            className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white pl-10 pr-4 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
          />
        </div>

        <select
          aria-label="Filter kategori kenangan"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="min-h-11 rounded-2xl border border-[#E9DDF5] bg-white px-3 text-base font-medium text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-xs"
        >
          <option value="all">Semua Kategori ({initialItems.length})</option>
          {CATEGORY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState
          title="Belum ada kenangan"
          description="Tambahkan cerita kenangan kecil pertama lengkap dengan foto polaroid-nya."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl bg-[#C98FA6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B87D95]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Kenangan Pertama</span>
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
                <div className="relative aspect-4/3 w-full bg-[#FFF2D9]/60">
                  {item.photoUrl ? (
                    <Image
                      src={item.photoUrl}
                      alt={item.titleEn}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[#C98FA6]">
                      <Camera className="h-8 w-8" />
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-lg bg-[#E9DDF5]/70 px-2 py-0.5 text-[11px] font-medium text-[#51454D]">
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

                  <h2 className="mt-2 truncate font-serif text-base font-semibold text-[#51454D]">
                    {item.titleId || item.titleEn}
                  </h2>

                  {item.location ? (
                    <p className="mt-1 flex items-center gap-1 text-xs text-[#806B70]">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span className="truncate">{item.location}</span>
                    </p>
                  ) : null}

                  <p className="mt-2 line-clamp-2 text-xs text-[#806B70]">
                    {item.storyId || item.storyEn}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[#F8E8EE] px-4 py-3">
                <span className="truncate text-[11px] text-[#806B70]">
                  {item.dateLabelId || item.memoryDate || '-'}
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

      {/* Modal Tambah / Edit Kenangan */}
      {isModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#51454D]/40 p-2 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <div className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 sm:p-6 paper-shadow">
            <div className="flex items-center justify-between border-b border-[#F8E8EE] pb-4">
              <h2 className="font-serif text-xl font-semibold text-[#51454D]">
                {form.id ? 'Edit Kenangan' : 'Tambah Kenangan Baru'}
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
                    Foto Kenangan (Otomatis dikompres)
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#E9DDF5] px-3 py-1.5 text-xs font-semibold text-[#51454D] hover:bg-[#DECBF2]">
                      {isUploading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {isUploading ? 'Mengompres...' : 'Unggah Foto'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        disabled={isUploading || isPending}
                        className="sr-only"
                      />
                    </label>
                    {form.photoUrl ? (
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, photoUrl: '' }))
                        }
                        className="inline-flex min-h-10 items-center rounded-xl border border-[#F8E8EE] px-2.5 text-xs font-medium text-[#B85C7E] hover:bg-[#F8E8EE]"
                      >
                        Hapus
                      </button>
                    ) : null}
                  </div>
                </div>

                {form.photoUrl ? (
                  <div className="relative aspect-4/3 w-full max-w-xs overflow-hidden rounded-2xl border border-[#E9DDF5] bg-[#FFF2D9]/40">
                    <Image
                      src={form.photoUrl}
                      alt="Preview foto kenangan"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                ) : null}

                <input
                  type="url"
                  value={form.photoUrl}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, photoUrl: e.target.value }))
                  }
                  placeholder="https://..."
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
                    Tanggal (Kalender)
                  </label>
                  <input
                    type="date"
                    value={form.memoryDate}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        memoryDate: e.target.value,
                      }))
                    }
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Lokasi
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, location: e.target.value }))
                    }
                    placeholder="Contoh: Seoul / Cozy Cafe"
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Label Tanggal (EN)
                  </label>
                  <input
                    type="text"
                    value={form.dateLabelEn}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        dateLabelEn: e.target.value,
                      }))
                    }
                    placeholder="Contoh: Autumn Afternoon"
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Label Tanggal (ID)
                  </label>
                  <input
                    type="text"
                    value={form.dateLabelId}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        dateLabelId: e.target.value,
                      }))
                    }
                    placeholder="Contoh: Sore Musim Gugur"
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Kategori
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as MemoryCategory,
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
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Cerita (EN) *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={form.storyEn}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, storyEn: e.target.value }))
                    }
                    className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Cerita (ID) *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={form.storyId}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, storyId: e.target.value }))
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
        title="Hapus Kenangan?"
        description={
          deleteTarget
            ? `Hapus "${deleteTarget.titleId || deleteTarget.titleEn}" secara permanen?`
            : ''
        }
        isLoading={isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}