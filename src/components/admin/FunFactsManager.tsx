'use client';

import { useState, useTransition, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { AdminFunFactRecord } from '@/lib/supabase/adminFactsAndCurrently';
import {
  deleteFunFactAction,
  saveFunFactAction,
  toggleFunFactPublishAction,
  type SaveFunFactPayload,
} from '@/app/admin/(dashboard)/fun-facts/actions';
import {
  AdminConfirmDialog,
  AdminEmptyState,
  AdminNotice,
  AdminPageHeader,
} from '@/components/admin/AdminUiPrimitives';
import type { FunFactCategory, PastelTone } from '@/types/content';

interface FunFactsManagerProps {
  initialItems: AdminFunFactRecord[];
  loadError: string | null;
}

const CATEGORY_OPTIONS: Array<{ value: FunFactCategory; label: string }> = [
  { value: 'habit', label: 'Habit' },
  { value: 'likes', label: 'Likes' },
  { value: 'quirk', label: 'Quirk' },
  { value: 'other', label: 'Other' },
];

const TONE_OPTIONS: Array<{ value: PastelTone; label: string }> = [
  { value: 'sage', label: 'Sage Green' },
  { value: 'blush', label: 'Blush Pink' },
  { value: 'lavender', label: 'Lavender' },
  { value: 'baby-blue', label: 'Baby Blue' },
  { value: 'cream', label: 'Vanilla Cream' },
];

const EMPTY_FORM: SaveFunFactPayload = {
  factEn: '',
  factId: '',
  stickerLabelEn: '',
  stickerLabelId: '',
  category: 'habit',
  tone: 'sage',
  sortOrder: 0,
  isPublished: true,
};

export function FunFactsManager({
  initialItems,
  loadError,
}: FunFactsManagerProps) {
  const router = useRouter();
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<SaveFunFactPayload>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<AdminFunFactRecord | null>(
    null
  );

  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const filtered = initialItems.filter((item) =>
    categoryFilter === 'all' ? true : item.category === categoryFilter
  );

  const openCreate = () => {
    setFeedback(null);
    setForm({ ...EMPTY_FORM, sortOrder: initialItems.length + 1 });
    setIsModalOpen(true);
  };

  const openEdit = (item: AdminFunFactRecord) => {
    setFeedback(null);
    setForm({
      id: item.id,
      factEn: item.factEn,
      factId: item.factId,
      stickerLabelEn: item.stickerLabelEn,
      stickerLabelId: item.stickerLabelId,
      category: item.category,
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
      const res = await saveFunFactAction(form);
      if (res.success) {
        setIsModalOpen(false);
        setFeedback({ variant: 'success', message: res.message });
        router.refresh();
      } else {
        setFeedback({ variant: 'error', message: res.message });
      }
    });
  };

  const handleTogglePublish = (item: AdminFunFactRecord) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleFunFactPublishAction(item.id, !item.isPublished);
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
      const res = await deleteFunFactAction(id);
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
        eyebrow="Admin • Fun Facts Management"
        title="Kelola Fun Facts"
        description="Tambah fakta unik, kebiasaan kecil, dan label stiker lucu Oniel dalam dua bahasa."
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/fun-facts"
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
              <span>Tambah Fun Fact</span>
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
          Total {filtered.length} dari {initialItems.length} fun facts
        </span>
        <select
          aria-label="Filter kategori fun fact"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="min-h-10 rounded-2xl border border-[#E9DDF5] bg-white px-3 text-xs font-medium text-[#51454D] focus:border-[#C98FA6] focus:outline-none"
        >
          <option value="all">Semua Kategori</option>
          {CATEGORY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState
          title="Belum ada fun fact"
          description="Tambahkan kebiasaan unik atau fakta kecil pertama tentang Oniel."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-2xl bg-[#C98FA6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B87D95]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Fun Fact Pertama</span>
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 paper-shadow"
            >
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#E3EEDC] px-2 py-0.5 text-[11px] font-medium text-[#3F5E38]">
                    <Sparkles className="h-3 w-3" />
                    {item.category}
                  </span>
                  {(item.stickerLabelId || item.stickerLabelEn) ? (
                    <span className="rounded-lg bg-[#E9DDF5]/70 px-2 py-0.5 text-[11px] font-medium text-[#51454D]">
                      {item.stickerLabelId || item.stickerLabelEn}
                    </span>
                  ) : null}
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

                <p className="mt-3 text-sm font-medium text-[#51454D]">
                  {item.factId || item.factEn}
                </p>
                {item.factEn && item.factId && item.factEn !== item.factId ? (
                  <p className="mt-1 text-xs text-[#806B70]">EN: {item.factEn}</p>
                ) : null}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#F8E8EE] pt-3">
                <span className="text-[11px] text-[#806B70]">
                  Urutan #{item.sortOrder}
                </span>
                <div className="flex items-center gap-1.5">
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
                    aria-label="Edit fun fact"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E9DDF5] bg-white text-[#51454D] hover:bg-[#E9DDF5]/60"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setDeleteTarget(item)}
                    aria-label="Hapus fun fact"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#F8E8EE] bg-white text-[#B85C7E] hover:bg-[#F8E8EE]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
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
                {form.id ? 'Edit Fun Fact' : 'Tambah Fun Fact Baru'}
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
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Kategori
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as FunFactCategory,
                      }))
                    }
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3 text-sm text-[#51454D]"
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
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3 text-sm text-[#51454D]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Label Stiker (EN)
                  </label>
                  <input
                    type="text"
                    value={form.stickerLabelEn}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        stickerLabelEn: e.target.value,
                      }))
                    }
                    placeholder="Contoh: Cozy Habit"
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-sm text-[#51454D]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Label Stiker (ID)
                  </label>
                  <input
                    type="text"
                    value={form.stickerLabelId}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        stickerLabelId: e.target.value,
                      }))
                    }
                    placeholder="Contoh: Kebiasaan Lucu"
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-sm text-[#51454D]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Teks Fun Fact (EN) *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={form.factEn}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, factEn: e.target.value }))
                    }
                    className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3 text-sm text-[#51454D]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Teks Fun Fact (ID) *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={form.factId}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, factId: e.target.value }))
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
        title="Hapus Fun Fact?"
        description="Apakah Anda yakin ingin menghapus fun fact ini secara permanen?"
        isLoading={isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}