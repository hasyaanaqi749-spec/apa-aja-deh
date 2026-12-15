'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import type { AdminSiteSettingRecord } from '@/lib/supabase/adminSettings';
import {
  deleteSiteSettingAction,
  saveSiteSettingAction,
  toggleSettingPublicAction,
  type SaveSettingPayload,
} from '@/app/admin/(dashboard)/settings/actions';
import {
  AdminConfirmDialog,
  AdminEmptyState,
  AdminNotice,
  AdminPageHeader,
} from '@/components/admin/AdminUiPrimitives';

interface SettingsManagerProps {
  initialItems: AdminSiteSettingRecord[];
  loadError: string | null;
}

const EMPTY_FORM: SaveSettingPayload = {
  settingKey: '',
  valueEn: '',
  valueId: '',
  isPublic: true,
};

export function SettingsManager({
  initialItems,
  loadError,
}: SettingsManagerProps) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<SaveSettingPayload>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] =
    useState<AdminSiteSettingRecord | null>(null);

  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const openCreate = () => {
    setFeedback(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEdit = (item: AdminSiteSettingRecord) => {
    setFeedback(null);
    setForm({
      id: item.id,
      settingKey: item.settingKey,
      valueEn: item.valueEn,
      valueId: item.valueId,
      isPublic: item.isPublic,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await saveSiteSettingAction(form);
      if (res.success) {
        setIsModalOpen(false);
        setFeedback({ variant: 'success', message: res.message });
        router.refresh();
      } else {
        setFeedback({ variant: 'error', message: res.message });
      }
    });
  };

  const handleTogglePublic = (item: AdminSiteSettingRecord) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleSettingPublicAction(item.id, !item.isPublic);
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
      const res = await deleteSiteSettingAction(id);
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
        eyebrow="Admin • Website Settings"
        title="Pengaturan Website"
        description="Kelola konfigurasi umum Oniel's Diary seperti judul situs, bahasa default, dan catatan global bilingual."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-2xl bg-[#C98FA6] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#B87D95]"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Pengaturan</span>
          </button>
        }
      />

      {loadError ? (
        <AdminNotice variant="error" title="Gagal memuat pengaturan" message={loadError} />
      ) : null}

      {feedback && !isModalOpen ? (
        <AdminNotice variant={feedback.variant} message={feedback.message} />
      ) : null}

      {initialItems.length === 0 ? (
        <AdminEmptyState
          title="Belum ada pengaturan tersimpan"
          description="Tambahkan key pengaturan pertama seperti site_title atau default_language."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-2xl bg-[#C98FA6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B87D95]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Pengaturan</span>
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
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E9DDF5]/80 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#51454D]">
                    <Settings className="h-3 w-3" />
                    {item.settingKey}
                  </span>
                  <span
                    className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold ${
                      item.isPublic
                        ? 'bg-[#E3EEDC] text-[#3F5E38]'
                        : 'bg-[#FFF2D9] text-[#8E6A38]'
                    }`}
                  >
                    {item.isPublic ? 'Public' : 'Private'}
                  </span>
                </div>

                <div className="grid gap-2 text-xs text-[#51454D] sm:grid-cols-2">
                  <p>
                    <span className="font-semibold text-[#806B70]">EN: </span>
                    {item.valueEn || '-'}
                  </p>
                  <p>
                    <span className="font-semibold text-[#806B70]">ID: </span>
                    {item.valueId || '-'}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleTogglePublic(item)}
                  className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#E9DDF5] bg-white px-2.5 text-xs font-medium text-[#51454D] hover:bg-[#FFF2D9]/60"
                >
                  {item.isPublic ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                  <span>{item.isPublic ? 'Private' : 'Public'}</span>
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => openEdit(item)}
                  aria-label={`Edit ${item.settingKey}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E9DDF5] bg-white text-[#51454D] hover:bg-[#E9DDF5]/60"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => setDeleteTarget(item)}
                  aria-label={`Hapus ${item.settingKey}`}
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
          <div className="w-full max-w-lg rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-6 paper-shadow">
            <div className="flex items-center justify-between border-b border-[#F8E8EE] pb-4">
              <h2 className="font-serif text-xl font-semibold text-[#51454D]">
                {form.id ? 'Edit Pengaturan' : 'Tambah Pengaturan'}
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
              <div>
                <label className="mb-1 block text-xs font-medium text-[#51454D]">
                  Setting Key (huruf kecil &amp; underscore) *
                </label>
                <input
                  type="text"
                  required
                  value={form.settingKey}
                  readOnly={Boolean(form.id)}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      settingKey: e.target.value,
                    }))
                  }
                  placeholder="Contoh: site_subtitle"
                  className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 font-mono text-sm text-[#51454D] read-only:bg-[#FAF5F7]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#51454D]">
                  Nilai (EN)
                </label>
                <textarea
                  rows={2}
                  value={form.valueEn}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, valueEn: e.target.value }))
                  }
                  className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3 text-sm text-[#51454D]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#51454D]">
                  Nilai (ID)
                </label>
                <textarea
                  rows={2}
                  value={form.valueId}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, valueId: e.target.value }))
                  }
                  className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3 text-sm text-[#51454D]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F8E8EE] pt-4">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#51454D]">
                  <input
                    type="checkbox"
                    checked={form.isPublic}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        isPublic: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#C98FA6]"
                  />
                  <span>Dapat dibaca publik (Public)</span>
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
        title="Hapus Pengaturan?"
        description={
          deleteTarget
            ? `Hapus pengaturan "${deleteTarget.settingKey}"?`
            : ''
        }
        isLoading={isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}