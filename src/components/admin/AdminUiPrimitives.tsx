'use client';

import type { ReactNode } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Inbox,
  Info,
  Trash2,
} from 'lucide-react';

interface AdminPageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  action,
}: AdminPageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 paper-shadow">
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-[#806B70]">
          {eyebrow}
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-[#51454D] sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 text-sm text-[#806B70]">{description}</p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

interface AdminNoticeProps {
  variant: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
}

export function AdminNotice({ variant, title, message }: AdminNoticeProps) {
  const styles = {
    success: {
      box: 'border-[#C8DEC0] bg-[#E3EEDC]/70 text-[#3F5E38]',
      icon: CheckCircle2,
    },
    error: {
      box: 'border-[#E6B8C8] bg-[#F8E8EE] text-[#7E3F57]',
      icon: AlertCircle,
    },
    warning: {
      box: 'border-[#F2D3A0] bg-[#FFF2D9]/80 text-[#7A5B2B]',
      icon: AlertTriangle,
    },
    info: {
      box: 'border-[#C9DCF0] bg-[#DCEAF5]/70 text-[#37546D]',
      icon: Info,
    },
  }[variant];

  const Icon = styles.icon;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${styles.box}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>
        {title ? <p className="font-semibold">{title}</p> : null}
        <p>{message}</p>
      </div>
    </div>
  );
}

interface AdminEmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function AdminEmptyState({
  title,
  description,
  action,
}: AdminEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D8C5DC] bg-[#FFFCFA] px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F8E8EE] text-[#C98FA6]">
        <Inbox className="h-6 w-6" />
      </div>
      <h2 className="font-serif text-lg font-semibold text-[#51454D]">
        {title}
      </h2>
      <p className="mt-1 max-w-md text-sm text-[#806B70]">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

interface AdminConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function AdminConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Ya, Hapus',
  cancelLabel = 'Batal',
  isLoading = false,
  onConfirm,
  onCancel,
}: AdminConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#51454D]/40 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-6 paper-shadow">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F8E8EE] text-[#B85C7E]">
            <Trash2 className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="admin-confirm-title"
              className="font-serif text-lg font-semibold text-[#51454D]"
            >
              {title}
            </h2>
            <p className="mt-1 text-sm text-[#806B70]">{description}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            className="min-h-10 rounded-2xl border border-[#E9DDF5] bg-white px-4 py-2 text-sm font-medium text-[#51454D] transition-colors hover:bg-[#F8E8EE]/50 disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className="min-h-10 rounded-2xl bg-[#C76B8A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#B25978] disabled:opacity-60"
          >
            {isLoading ? 'Menghapus...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}