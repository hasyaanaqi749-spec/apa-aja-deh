'use client';

import { useState, useTransition, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  Link2,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AdminMemoryOption,
  AdminTimelineRecord,
} from '@/lib/supabase/adminMemoriesAndTimeline';
import {
  deleteTimelineAction,
  saveTimelineAction,
  toggleTimelinePublishAction,
  type SaveTimelinePayload,
} from '@/app/admin/(dashboard)/timeline/actions';
import {
  AdminConfirmDialog,
  AdminEmptyState,
  AdminNotice,
  AdminPageHeader,
} from '@/components/admin/AdminUiPrimitives';
import type { PastelTone } from '@/types/content';

interface TimelineManagerProps {
  initialItems: AdminTimelineRecord[];
  memoryOptions: AdminMemoryOption[];
  loadError: string | null;
}

const TONE_OPTIONS: Array<{ value: PastelTone; label: string }> = [
  { value: 'lavender', label: 'Lavender' },
  { value: 'blush', label: 'Blush Pink' },
  { value: 'baby-blue', label: 'Baby Blue' },
  { value: 'sage', label: 'Sage Green' },
  { value: 'cream', label: 'Vanilla Cream' },
];

const EMPTY_FORM: SaveTimelinePayload = {
  eventDate: '',
  dateLabelEn: '',
  dateLabelId: '',
  titleEn: '',
  titleId: '',
  descriptionEn: '',
  descriptionId: '',
  memoryId: '',
  tone: 'lavender',
  sortOrder: 0,
  isPublished: true,
};

export function TimelineManager({
  initialItems,
  memoryOptions,
  loadError,
}: TimelineManagerProps) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<SaveTimelinePayload>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] =
    useState<AdminTimelineRecord | null>(null);

  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const openCreate = () => {
    setFeedback(null);
    setForm({ ...EMPTY_FORM, sortOrder: initialItems.length + 1 });
    setIsModalOpen(true);
  };

  const openEdit = (item: AdminTimelineRecord) => {
    setFeedback(null);
    setForm({
      id: item.id,
      eventDate: item.eventDate,
      dateLabelEn: item.dateLabelEn,
      dateLabelId: item.dateLabelId,
      titleEn: item.titleEn,
      titleId: item.titleId,
      descriptionEn: item.descriptionEn,
      descriptionId: item.descriptionId,
      memoryId: item.memoryId,
      tone: item.tone,
      sortOrder: item.sortOrder,
      isPublished: item.isPublished,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await saveTimelineAction(form);
      if (res.success) {
        setIsModalOpen(false);
        setFeedback({ variant: 'success', message: res.message });
        router.refresh();
      } else {
        setFeedback({ variant: 'error', message: res.message });
      }
    });
  };

  const handleTogglePublish = (item: AdminTimelineRecord) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleTimelinePublishAction(item.id, !item.isPublished);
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
      const res = await deleteTimelineAction(id);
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
        eyebrow="Admin • Timeline Management"
        title="Kelola Little Timeline"
        description="Atur urutan perjalanan waktu Oniel dan tautkan momen tertentu ke halaman Little Memories."
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/timeline"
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
              <span>Tambah Momen</span>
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

      {initialItems.length === 0 ? (
        <AdminEmptyState
          title="Belum ada momen timeline"
          description="Tambahkan peristiwa atau tonggak waktu pertama dalam perjalanan Oniel."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl bg-[#C98FA6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B87D95]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Momen Pertama</span>
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {initialItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 sm:flex-row sm:items-center paper-shadow"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#DCEAF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#37546D]">
                    <Clock className="h-3 w-3" />
                    {item.dateLabelId || item.eventDate}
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
                  {item.memoryId ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#F8E8EE] px-2 py-0.5 text-[11px] font-medium text-[#7E3F57]">
                      <Link2 className="h-3 w-3" />
                      Terhubung ke Memory
                    </span>
                  ) : null}
                </div>

                <h2 className="font-serif text-base font-semibold text-[#51454D]">
                  {item.titleId || item.titleEn}
                </h2>
                {item.descriptionId || item.descriptionEn ? (
                  <p className="line-clamp-2 text-xs text-[#806B70]">
                    {item.descriptionId || item.descriptionEn}
                  </p>
                ) : null}
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <span className="mr-2 text-[11px] text-[#806B70]">
                  #{item.sortOrder}
                </span>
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
            </article>
          ))}
        </div>
      )}

      {isModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#51454D]/40 p-2 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <div className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 sm:p-6 paper-shadow">
            <div className="flex items-center justify-between border-b border-[#F8E8EE] pb-4">
              <h2 className="font-serif text-xl font-semibold text-[#51454D]">
                {form.id ? 'Edit Momen Timeline' : 'Tambah Momen Timeline'}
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
                    Tanggal Momen *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.eventDate}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        eventDate: e.target.value,
                      }))
                    }
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Tautkan ke Little Memory (Opsional)
                  </label>
                  <select
                    value={form.memoryId}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, memoryId: e.target.value }))
                    }
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  >
                    <option value="">Tidak ditautkan</option>
                    {memoryOptions.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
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
                    placeholder="Contoh: Spring 2024"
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
                    placeholder="Contoh: Musim Semi 2024"
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>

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
                    Urutan Tampil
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
                    Deskripsi (EN)
                  </label>
                  <textarea
                    rows={3}
                    value={form.descriptionEn}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        descriptionEn: e.target.value,
                      }))
                    }
                    className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Deskripsi (ID)
                  </label>
                  <textarea
                    rows={3}
                    value={form.descriptionId}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        descriptionId: e.target.value,
                      }))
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
                    disabled={isPending}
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
        title="Hapus Momen Timeline?"
        description={
          deleteTarget
            ? `Hapus momen "${deleteTarget.titleId || deleteTarget.titleEn}"?`
            : ''
        }
        isLoading={isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}