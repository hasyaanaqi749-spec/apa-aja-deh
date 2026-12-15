'use client';

import { useState, useTransition, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Coffee,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { AdminCurrentlyRecord } from '@/lib/supabase/adminFactsAndCurrently';
import {
  deleteCurrentlyAction,
  saveCurrentlyAction,
  toggleCurrentlyPublishAction,
  type SaveCurrentlyPayload,
} from '@/app/admin/(dashboard)/currently/actions';
import {
  AdminConfirmDialog,
  AdminEmptyState,
  AdminNotice,
  AdminPageHeader,
} from '@/components/admin/AdminUiPrimitives';
import type { CurrentlyActivityType, PastelTone } from '@/types/content';

interface CurrentlyManagerProps {
  initialItems: AdminCurrentlyRecord[];
  loadError: string | null;
}

const ACTIVITY_OPTIONS: Array<{
  value: CurrentlyActivityType;
  label: string;
}> = [
  { value: 'listening', label: 'Listening' },
  { value: 'watching', label: 'Watching' },
  { value: 'reading', label: 'Reading' },
  { value: 'doing', label: 'Doing' },
  { value: 'feeling', label: 'Feeling' },
];

const TONE_OPTIONS: Array<{ value: PastelTone; label: string }> = [
  { value: 'cream', label: 'Vanilla Cream' },
  { value: 'blush', label: 'Blush Pink' },
  { value: 'lavender', label: 'Lavender' },
  { value: 'baby-blue', label: 'Baby Blue' },
  { value: 'sage', label: 'Sage Green' },
];

const EMPTY_FORM: SaveCurrentlyPayload = {
  activityType: 'doing',
  titleEn: '',
  titleId: '',
  detailEn: '',
  detailId: '',
  tone: 'cream',
  isPublished: true,
};

export function CurrentlyManager({
  initialItems,
  loadError,
}: CurrentlyManagerProps) {
  const router = useRouter();
  const [typeFilter, setTypeFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<SaveCurrentlyPayload>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] =
    useState<AdminCurrentlyRecord | null>(null);

  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const filtered = initialItems.filter((item) =>
    typeFilter === 'all' ? true : item.activityType === typeFilter
  );

  const openCreate = () => {
    setFeedback(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEdit = (item: AdminCurrentlyRecord) => {
    setFeedback(null);
    setForm({
      id: item.id,
      activityType: item.activityType,
      titleEn: item.titleEn,
      titleId: item.titleId,
      detailEn: item.detailEn,
      detailId: item.detailId,
      tone: item.tone,
      isPublished: item.isPublished,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await saveCurrentlyAction(form);
      if (res.success) {
        setIsModalOpen(false);
        setFeedback({ variant: 'success', message: res.message });
        router.refresh();
      } else {
        setFeedback({ variant: 'error', message: res.message });
      }
    });
  };

  const handleTogglePublish = (item: AdminCurrentlyRecord) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleCurrentlyPublishAction(item.id, !item.isPublished);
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
      const res = await deleteCurrentlyAction(id);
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
        eyebrow="Admin • Currently Management"
        title="Kelola Currently"
        description="Perbarui aktivitas yang sedang didengar, ditonton, dibaca, dikerjakan, atau dirasakan Oniel."
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/currently"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-2xl border border-[#E9DDF5] bg-white px-4 py-2 text-xs font-medium text-[#51454D] hover:bg-[#F8E8EE]/60"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Halaman Publik</span>
            </Link>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-2xl bg-[#C98FA6] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#B87D95]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Status</span>
            </button>
          </div>
        }
      />

      {loadError ? (
        <AdminNotice variant="error" title="Gagal memuat data" message={loadError} />
      ) : null}

      {feedback && !isModalOpen ? (
        <AdminNotice variant={feedback.variant} message={feedback.message} />
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-4">
        <span className="text-xs font-medium text-[#806B70]">
          Menampilkan {filtered.length} dari {initialItems.length} status
        </span>
        <select
          aria-label="Filter tipe aktivitas"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="min-h-10 rounded-2xl border border-[#E9DDF5] bg-white px-3 text-xs font-medium text-[#51454D]"
        >
          <option value="all">Semua Aktivitas</option>
          {ACTIVITY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState
          title="Belum ada status Currently"
          description="Tambahkan apa yang sedang Oniel dengarkan, tonton, atau lakukan saat ini."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-2xl bg-[#C98FA6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B87D95]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Status Pertama</span>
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
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFF2D9] px-2 py-0.5 text-[11px] font-semibold uppercase text-[#8E6A38]">
                    <Coffee className="h-3 w-3" />
                    {item.activityType}
                  </span>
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

                <h2 className="mt-3 font-serif text-base font-semibold text-[#51454D]">
                  {item.titleId || item.titleEn}
                </h2>
                {(item.detailId || item.detailEn) ? (
                  <p className="mt-1 line-clamp-2 text-xs text-[#806B70]">
                    {item.detailId || item.detailEn}
                  </p>
                ) : null}
              </div>

              <div className="mt-4 flex items-center justify-end gap-1.5 border-t border-[#F8E8EE] pt-3">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleTogglePublish(item)}
                  className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#E9DDF5] bg-white px-2.5 text-xs font-medium text-[#51454D] hover:bg-[#FFF2D9]/60"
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
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E9DDF5] bg-white text-[#51454D] hover:bg-[#E9DDF5]/60"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => setDeleteTarget(item)}
                  aria-label={`Hapus ${item.titleEn}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#F8E8EE] bg-white text-[#B85C7E] hover:bg-[#F8E8EE]"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#51454D]/40 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-6 paper-shadow">
            <div className="flex items-center justify-between border-b border-[#F8E8EE] pb-4">
              <h2 className="font-serif text-xl font-semibold text-[#51454D]">
                {form.id ? 'Edit Status Currently' : 'Tambah Status Currently'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#806B70] hover:bg-[#F8E8EE]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {feedback ? (
              <div className="mt-4">
                <AdminNotice variant={feedback.variant} message={feedback.message} />
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Tipe Aktivitas
                  </label>
                  <select
                    value={form.activityType}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        activityType: e.target.value as CurrentlyActivityType,
                      }))
                    }
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3 text-sm text-[#51454D]"
                  >
                    {ACTIVITY_OPTIONS.map((opt) => (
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
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3 text-sm text-[#51454D]"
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
                    Title (EN) *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.titleEn}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, titleEn: e.target.value }))
                    }
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-sm text-[#51454D]"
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
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-sm text-[#51454D]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Detail (EN)
                  </label>
                  <textarea
                    rows={3}
                    value={form.detailEn}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, detailEn: e.target.value }))
                    }
                    className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3 text-sm text-[#51454D]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Detail (ID)
                  </label>
                  <textarea
                    rows={3}
                    value={form.detailId}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, detailId: e.target.value }))
                    }
                    className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3 text-sm text-[#51454D]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F8E8EE] pt-4">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#51454D]">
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
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="min-h-10 rounded-2xl border border-[#E9DDF5] bg-white px-4 py-2 text-xs font-medium text-[#51454D]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-2xl bg-[#C98FA6] px-5 py-2 text-xs font-semibold text-white hover:bg-[#B87D95] disabled:opacity-60"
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
        title="Hapus Status Currently?"
        description={
          deleteTarget
            ? `Hapus "${deleteTarget.titleId || deleteTarget.titleEn}"?`
            : ''
        }
        isLoading={isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}