'use client';

import { useState, useTransition, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  HelpCircle,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { AdminQuizQuestionRecord } from '@/lib/supabase/adminInteractive';
import {
  deleteQuizQuestionAction,
  saveQuizQuestionAction,
  toggleQuizPublishAction,
  type SaveQuizPayload,
} from '@/app/admin/(dashboard)/quiz/actions';
import {
  AdminConfirmDialog,
  AdminEmptyState,
  AdminNotice,
  AdminPageHeader,
} from '@/components/admin/AdminUiPrimitives';

interface QuizManagerProps {
  initialItems: AdminQuizQuestionRecord[];
  loadError: string | null;
}

function createInitialForm(sortOrder: number): SaveQuizPayload {
  return {
    questionEn: '',
    questionId: '',
    explanationEn: '',
    explanationId: '',
    sortOrder,
    isPublished: true,
    options: [
      { id: 'opt-1', optionEn: '', optionId: '', isCorrect: true },
      { id: 'opt-2', optionEn: '', optionId: '', isCorrect: false },
      { id: 'opt-3', optionEn: '', optionId: '', isCorrect: false },
    ],
  };
}

export function QuizManager({ initialItems, loadError }: QuizManagerProps) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<SaveQuizPayload>(() => createInitialForm(1));
  const [deleteTarget, setDeleteTarget] =
    useState<AdminQuizQuestionRecord | null>(null);

  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const openCreate = () => {
    setFeedback(null);
    setForm(createInitialForm(initialItems.length + 1));
    setIsModalOpen(true);
  };

  const openEdit = (item: AdminQuizQuestionRecord) => {
    setFeedback(null);
    setForm({
      id: item.id,
      questionEn: item.questionEn,
      questionId: item.questionId,
      explanationEn: item.explanationEn,
      explanationId: item.explanationId,
      sortOrder: item.sortOrder,
      isPublished: item.isPublished,
      options:
        item.options.length >= 2
          ? item.options.map((o) => ({
              id: o.id,
              optionEn: o.optionEn,
              optionId: o.optionId,
              isCorrect: o.isCorrect,
            }))
          : createInitialForm(item.sortOrder).options,
    });
    setIsModalOpen(true);
  };

  const addOption = () => {
    if (form.options.length >= 6) return;
    setForm((prev) => ({
      ...prev,
      options: [
        ...prev.options,
        {
          id: `opt-${crypto.randomUUID().slice(0, 6)}`,
          optionEn: '',
          optionId: '',
          isCorrect: false,
        },
      ],
    }));
  };

  const removeOption = (optId: string) => {
    if (form.options.length <= 2) return;
    setForm((prev) => {
      const next = prev.options.filter((o) => o.id !== optId);
      if (!next.some((o) => o.isCorrect) && next[0]) {
        next[0] = { ...next[0], isCorrect: true };
      }
      return { ...prev, options: next };
    });
  };

  const markCorrectOption = (optId: string) => {
    setForm((prev) => ({
      ...prev,
      options: prev.options.map((o) => ({ ...o, isCorrect: o.id === optId })),
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await saveQuizQuestionAction(form);
      if (res.success) {
        setIsModalOpen(false);
        setFeedback({ variant: 'success', message: res.message });
        router.refresh();
      } else {
        setFeedback({ variant: 'error', message: res.message });
      }
    });
  };

  const handleTogglePublish = (item: AdminQuizQuestionRecord) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleQuizPublishAction(item.id, !item.isPublished);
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
      const res = await deleteQuizQuestionAction(id);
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
        eyebrow="Admin • Quiz Management"
        title="Kelola Quiz Oniel"
        description="Buat pertanyaan kuis, opsi jawaban bilingual, penanda jawaban benar, dan penjelasannya."
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/quiz"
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
              <span>Tambah Soal</span>
            </button>
          </div>
        }
      />

      {loadError ? (
        <AdminNotice variant="error" title="Gagal memuat soal" message={loadError} />
      ) : null}

      {feedback && !isModalOpen ? (
        <AdminNotice variant={feedback.variant} message={feedback.message} />
      ) : null}

      {initialItems.length === 0 ? (
        <AdminEmptyState
          title="Belum ada soal kuis"
          description="Tambahkan soal pertama untuk menguji seberapa kenal pengunjung dengan Oniel."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-2xl bg-[#C98FA6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B87D95]"
            >
              <Plus className="h-4 w-4" />
              <span>Buat Soal Pertama</span>
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {initialItems.map((item, idx) => (
            <article
              key={item.id}
              className="rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 paper-shadow"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#E9DDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#51454D]">
                      <HelpCircle className="h-3 w-3" />
                      Soal #{idx + 1}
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
                  <h2 className="font-serif text-base font-semibold text-[#51454D]">
                    {item.questionId || item.questionEn}
                  </h2>
                  <p className="text-xs text-[#806B70]">EN: {item.questionEn}</p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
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
                    aria-label="Edit soal"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E9DDF5] bg-white text-[#51454D] hover:bg-[#E9DDF5]/60"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setDeleteTarget(item)}
                    aria-label="Hapus soal"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#F8E8EE] bg-white text-[#B85C7E] hover:bg-[#F8E8EE]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {item.options.map((opt) => (
                  <div
                    key={opt.id}
                    className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-xs ${
                      opt.isCorrect
                        ? 'border-[#C8DEC0] bg-[#E3EEDC]/60 font-semibold text-[#3F5E38]'
                        : 'border-[#F8E8EE] bg-white text-[#51454D]'
                    }`}
                  >
                    {opt.isCorrect ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#D8C5DC]" />
                    )}
                    <span className="truncate">{opt.optionId || opt.optionEn}</span>
                  </div>
                ))}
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
                {form.id ? 'Edit Soal Quiz' : 'Tambah Soal Quiz'}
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
                    Pertanyaan (EN) *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={form.questionEn}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, questionEn: e.target.value }))
                    }
                    className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3 text-sm text-[#51454D]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Pertanyaan (ID) *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={form.questionId}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, questionId: e.target.value }))
                    }
                    className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3 text-sm text-[#51454D]"
                  />
                </div>
              </div>

              {/* Pilihan Jawaban */}
              <div className="space-y-3 rounded-2xl border border-[#F8E8EE] bg-white p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#51454D]">
                      Pilihan Jawaban (2–6 opsi)
                    </p>
                    <p className="text-[11px] text-[#806B70]">
                      Pilih satu lingkaran di kiri untuk menandai jawaban yang benar.
                    </p>
                  </div>
                  {form.options.length < 6 ? (
                    <button
                      type="button"
                      onClick={addOption}
                      className="inline-flex min-h-8 items-center gap-1 rounded-xl bg-[#E9DDF5] px-3 py-1 text-xs font-semibold text-[#51454D] hover:bg-[#DECBF2]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Tambah Opsi</span>
                    </button>
                  ) : null}
                </div>

                <div className="space-y-2.5">
                  {form.options.map((opt, idx) => (
                    <div
                      key={opt.id}
                      className="flex flex-col gap-2 rounded-2xl border border-[#E9DDF5] p-3 sm:flex-row sm:items-center"
                    >
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#51454D] shrink-0">
                        <input
                          type="radio"
                          name="correct-option"
                          checked={opt.isCorrect}
                          onChange={() => markCorrectOption(opt.id)}
                          className="h-4 w-4 accent-[#4F7846]"
                        />
                        <span>Benar #{idx + 1}</span>
                      </label>

                      <div className="grid flex-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          placeholder="Option (EN)"
                          value={opt.optionEn}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((prev) => ({
                              ...prev,
                              options: prev.options.map((o) =>
                                o.id === opt.id ? { ...o, optionEn: val } : o
                              ),
                            }));
                          }}
                          className="min-h-9 rounded-xl border border-[#E9DDF5] px-3 text-xs text-[#51454D]"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Pilihan (ID)"
                          value={opt.optionId}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((prev) => ({
                              ...prev,
                              options: prev.options.map((o) =>
                                o.id === opt.id ? { ...o, optionId: val } : o
                              ),
                            }));
                          }}
                          className="min-h-9 rounded-xl border border-[#E9DDF5] px-3 text-xs text-[#51454D]"
                        />
                      </div>

                      {form.options.length > 2 ? (
                        <button
                          type="button"
                          onClick={() => removeOption(opt.id)}
                          aria-label="Hapus opsi"
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[#B85C7E] hover:bg-[#F8E8EE]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Penjelasan Jawaban (EN)
                  </label>
                  <textarea
                    rows={2}
                    value={form.explanationEn}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        explanationEn: e.target.value,
                      }))
                    }
                    className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3 text-sm text-[#51454D]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Penjelasan Jawaban (ID)
                  </label>
                  <textarea
                    rows={2}
                    value={form.explanationId}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        explanationId: e.target.value,
                      }))
                    }
                    className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3 text-sm text-[#51454D]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F8E8EE] pt-4">
                <div className="flex items-center gap-4">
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
                  <div className="flex items-center gap-2 text-xs text-[#51454D]">
                    <span>Urutan:</span>
                    <input
                      type="number"
                      value={form.sortOrder}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          sortOrder: Number(e.target.value) || 0,
                        }))
                      }
                      className="min-h-9 w-20 rounded-xl border border-[#E9DDF5] bg-white px-2.5 text-xs"
                    />
                  </div>
                </div>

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
                    <span>{isPending ? 'Menyimpan...' : 'Simpan Soal'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Soal Quiz?"
        description="Pertanyaan beserta seluruh opsi jawabannya akan dihapus permanen."
        isLoading={isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}