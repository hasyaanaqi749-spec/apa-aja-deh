'use client';

import { useState, useTransition, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Ban,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Loader2,
  Lock,
  Mail,
  MessageSquareReply,
  Trash2,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import type {
  AdminGuestbookRecord,
  GuestbookModerationStatus,
} from '@/lib/supabase/adminInteractive';
import {
  deleteGuestbookLetterAction,
  saveGuestbookReplyAction,
  setGuestbookModerationAction,
} from '@/app/admin/(dashboard)/guestbook/actions';
import {
  AdminConfirmDialog,
  AdminEmptyState,
  AdminNotice,
  AdminPageHeader,
} from '@/components/admin/AdminUiPrimitives';

interface GuestbookManagerProps {
  initialItems: AdminGuestbookRecord[];
  loadError: string | null;
}

export function GuestbookManager({
  initialItems,
  loadError,
}: GuestbookManagerProps) {
  const router = useRouter();
  const [filter, setFilter] = useState<
    'all' | 'pending' | 'approved' | 'rejected' | 'private'
  >('all');
  const [replyTarget, setReplyTarget] = useState<AdminGuestbookRecord | null>(
    null
  );
  const [replyText, setReplyText] = useState('');
  const [deleteTarget, setDeleteTarget] =
    useState<AdminGuestbookRecord | null>(null);

  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const filtered = initialItems.filter((item) => {
    if (filter === 'private') return item.isPrivate;
    if (filter === 'pending') return item.moderationStatus === 'pending';
    if (filter === 'approved') return item.moderationStatus === 'approved';
    if (filter === 'rejected') return item.moderationStatus === 'rejected';
    return true;
  });

  const openReplyModal = (item: AdminGuestbookRecord) => {
    setFeedback(null);
    setReplyTarget(item);
    setReplyText(item.adminReply);
  };

  const handleSetStatus = (
    item: AdminGuestbookRecord,
    nextStatus: GuestbookModerationStatus
  ) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await setGuestbookModerationAction(item.id, nextStatus);
      setFeedback({
        variant: res.success ? 'success' : 'error',
        message: res.message,
      });
      if (res.success) router.refresh();
    });
  };

  const handleSubmitReply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!replyTarget) return;
    const id = replyTarget.id;
    setFeedback(null);

    startTransition(async () => {
      const res = await saveGuestbookReplyAction(id, replyText);
      if (res.success) {
        setReplyTarget(null);
        setFeedback({ variant: 'success', message: res.message });
        router.refresh();
      } else {
        setFeedback({ variant: 'error', message: res.message });
      }
    });
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    startTransition(async () => {
      const res = await deleteGuestbookLetterAction(id);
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
        eyebrow="Admin • Guestbook Management"
        title="Kelola Letters to Oniel"
        description="Moderasi surat (Pending, Approved, Rejected), baca surat privat khusus admin, dan kirim balasan."
        action={
          <Link
            href="/letters"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-2xl border border-[#E9DDF5] bg-white px-4 py-2 text-xs font-medium text-[#51454D] hover:bg-[#F8E8EE]/60"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Halaman Publik</span>
          </Link>
        }
      />

      {loadError ? (
        <AdminNotice variant="error" title="Gagal memuat surat" message={loadError} />
      ) : null}

      {feedback && !replyTarget ? (
        <AdminNotice variant={feedback.variant} message={feedback.message} />
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-4">
        <span className="text-xs font-medium text-[#806B70]">
          Menampilkan {filtered.length} dari {initialItems.length} surat masuk
        </span>
        <select
          aria-label="Filter status surat"
          value={filter}
          onChange={(e) =>
            setFilter(
              e.target.value as
                | 'all'
                | 'pending'
                | 'approved'
                | 'rejected'
                | 'private'
            )
          }
          className="min-h-10 rounded-2xl border border-[#E9DDF5] bg-white px-3 text-xs font-medium text-[#51454D]"
        >
          <option value="all">Semua Surat</option>
          <option value="pending">Pending (Menunggu)</option>
          <option value="approved">Approved (Disetujui)</option>
          <option value="rejected">Rejected (Ditolak)</option>
          <option value="private">Khusus Privat (Hanya Admin)</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState
          title="Belum ada surat di kategori ini"
          description="Surat baru dari halaman /letters akan berstatus Pending di sini sampai Anda meninjaunya."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const statusBadge = {
              pending: 'bg-[#FFF2D9] text-[#8E6A38]',
              approved: 'bg-[#E3EEDC] text-[#3F5E38]',
              rejected: 'bg-[#F8E8EE] text-[#7E3F57]',
            }[item.moderationStatus];

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 paper-shadow"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {item.isAnonymous ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#E9DDF5]/80 px-2 py-0.5 text-[11px] font-medium text-[#51454D]">
                          <UserX className="h-3 w-3" />
                          Anonim
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#DCEAF5] px-2 py-0.5 text-[11px] font-semibold text-[#37546D]">
                          <UserCheck className="h-3 w-3" />
                          {item.senderName || 'Pengirim'}
                          {item.senderRelation ? ` (${item.senderRelation})` : ''}
                        </span>
                      )}

                      {item.isPrivate ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFF2D9] px-2 py-0.5 text-[11px] font-semibold text-[#8E6A38]">
                          <Lock className="h-3 w-3" />
                          Privat
                        </span>
                      ) : null}
                    </div>

                    <span
                      className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold uppercase ${statusBadge}`}
                    >
                      {item.moderationStatus}
                    </span>
                  </div>

                  <p className="mt-3 whitespace-pre-wrap text-sm text-[#51454D]">
                    {item.message}
                  </p>

                  {item.adminReply ? (
                    <div className="mt-3 rounded-2xl border border-[#F8E8EE] bg-white p-3 text-xs text-[#51454D]">
                      <p className="font-semibold text-[#C98FA6]">
                        Balasan Oniel:
                      </p>
                      <p className="mt-1 whitespace-pre-wrap">
                        {item.adminReply}
                      </p>
                    </div>
                  ) : null}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F8E8EE] pt-3">
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#806B70]">
                    <Mail className="h-3 w-3" />
                    <span>{item.stickerTone}</span>
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {!item.isPrivate ? (
                      <>
                        {item.moderationStatus !== 'approved' ? (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleSetStatus(item, 'approved')}
                            className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#C8DEC0] bg-[#E3EEDC]/60 px-2.5 text-xs font-semibold text-[#3F5E38] hover:bg-[#E3EEDC]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Approve</span>
                          </button>
                        ) : null}

                        {item.moderationStatus !== 'pending' ? (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleSetStatus(item, 'pending')}
                            className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#E9DDF5] bg-white px-2.5 text-xs font-medium text-[#51454D] hover:bg-[#FFF2D9]/60"
                          >
                            <Clock3 className="h-3.5 w-3.5" />
                            <span>Pending</span>
                          </button>
                        ) : null}

                        {item.moderationStatus !== 'rejected' ? (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleSetStatus(item, 'rejected')}
                            className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#E6B8C8] bg-white px-2.5 text-xs font-medium text-[#7E3F57] hover:bg-[#F8E8EE]"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            <span>Reject</span>
                          </button>
                        ) : null}
                      </>
                    ) : null}

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => openReplyModal(item)}
                      className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#E9DDF5] bg-white px-2.5 text-xs font-medium text-[#51454D] hover:bg-[#E9DDF5]/60"
                    >
                      <MessageSquareReply className="h-3.5 w-3.5" />
                      <span>{item.adminReply ? 'Edit Balasan' : 'Balas'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => setDeleteTarget(item)}
                      aria-label="Hapus surat"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#F8E8EE] bg-white text-[#B85C7E] hover:bg-[#F8E8EE]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {replyTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#51454D]/40 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-6 paper-shadow">
            <div className="flex items-center justify-between border-b border-[#F8E8EE] pb-4">
              <h2 className="font-serif text-lg font-semibold text-[#51454D]">
                Balas Surat Pengunjung
              </h2>
              <button
                type="button"
                onClick={() => setReplyTarget(null)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#806B70] hover:bg-[#F8E8EE]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-[#F8E8EE] bg-white p-3 text-xs text-[#806B70]">
              &quot;{replyTarget.message}&quot;
            </div>

            <form onSubmit={handleSubmitReply} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#51454D]">
                  Balasan dari Oniel (kosongkan untuk menghapus balasan)
                </label>
                <textarea
                  rows={4}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Tulis balasan manis untuk pengirim..."
                  className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3 text-sm text-[#51454D]"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReplyTarget(null)}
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
                  <span>{isPending ? 'Menyimpan...' : 'Simpan Balasan'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Surat Guestbook?"
        description="Surat ini akan dihapus permanen dari database."
        isLoading={isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}