'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  Mail,
} from 'lucide-react';
import {
  loginAdminAction,
  type AdminLoginActionState,
} from '@/app/admin/login/actions';

interface AdminLoginFormProps {
  reason?: string;
}

const initialState: AdminLoginActionState = {
  status: 'idle',
  message: '',
};

function getReasonNotice(reason?: string): {
  type: 'info' | 'warning' | 'success';
  text: string;
} | null {
  if (reason === 'session-expired') {
    return {
      type: 'warning',
      text: 'Sesi login Anda telah kedaluwarsa. Silakan login kembali.',
    };
  }
  if (reason === 'unauthorized') {
    return {
      type: 'warning',
      text: 'Halaman tersebut khusus administrator. Silakan login terlebih dahulu.',
    };
  }
  if (reason === 'logged-out') {
    return {
      type: 'success',
      text: 'Anda telah keluar dari dashboard administrator.',
    };
  }
  return null;
}

export function AdminLoginForm({ reason }: AdminLoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    loginAdminAction,
    initialState
  );
  const [showPassword, setShowPassword] = useState(false);

  const reasonNotice = getReasonNotice(reason);

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="relative rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-6 sm:p-8 paper-shadow">
        {/* Washi tape accent */}
        <div
          aria-hidden="true"
          className="washi-tape -top-3 left-1/2 -translate-x-1/2 w-28 h-6 -rotate-2"
        />

        {/* Header */}
        <div className="text-center mt-2 mb-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#F8E8EE] bg-[#F8E8EE]/70 text-[#C98FA6]">
            <Lock className="h-5 w-5" />
          </div>
          <p className="text-xs font-medium uppercase tracking-widest text-[#806B70]">
            Oniel&apos;s Diary • Private Area
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-[#51454D]">
            Admin Sign In
          </h1>
          <p className="mt-1.5 text-sm text-[#806B70]">
            Khusus pemilik website untuk mengelola catatan dan konten diary.
          </p>
        </div>

        {/* Notifikasi alasan redirect (kedaluwarsa / unauthorized / logout) */}
        {reasonNotice && state.status !== 'error' && (
          <div
            role="status"
            className={`mb-5 flex items-start gap-2.5 rounded-2xl border p-3.5 text-sm ${
              reasonNotice.type === 'success'
                ? 'border-[#C8DEC0] bg-[#E3EEDC]/60 text-[#3F5E38]'
                : 'border-[#F2D3A0] bg-[#FFF2D9]/80 text-[#7A5B2B]'
            }`}
          >
            {reasonNotice.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{reasonNotice.text}</span>
          </div>
        )}

        {/* Notifikasi error login dari server */}
        {state.status === 'error' && state.message && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-2xl border border-[#E6B8C8] bg-[#F8E8EE] p-3.5 text-sm text-[#7E3F57]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{state.message}</span>
          </div>
        )}

        {/* Form Login */}
        <form action={formAction} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-sm font-medium text-[#51454D]"
            >
              Email Administrator
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#806B70]" />
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                disabled={isPending}
                placeholder="admin@example.com"
                className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white pl-10 pr-4 text-sm text-[#51454D] placeholder:text-[#806B70]/60 focus:border-[#C98FA6] focus:outline-none focus:ring-2 focus:ring-[#F8E8EE] disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-sm font-medium text-[#51454D]"
            >
              Password
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#806B70]" />
              <input
                id="admin-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                minLength={6}
                disabled={isPending}
                placeholder="••••••••"
                className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white pl-10 pr-12 text-sm text-[#51454D] placeholder:text-[#806B70]/60 focus:border-[#C98FA6] focus:outline-none focus:ring-2 focus:ring-[#F8E8EE] disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-[#806B70] transition-colors hover:bg-[#F8E8EE]/60 hover:text-[#51454D]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#C98FA6] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B87D95] focus:outline-none focus:ring-2 focus:ring-[#F8E8EE] disabled:cursor-not-allowed disabled:opacity-70"
          >
            <LogIn className="h-4 w-4" />
            <span>{isPending ? 'Memverifikasi...' : 'Masuk ke Admin'}</span>
          </button>
        </form>

        {/* Catatan keamanan & tombol kembali */}
        <div className="mt-6 border-t border-[#F8E8EE] pt-4 text-center">
          <p className="text-xs text-[#806B70]">
            Registrasi publik dinonaktifkan. Hanya akun admin terdaftar yang dapat masuk.
          </p>
          <Link
            href="/"
            className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-[#806B70] transition-colors hover:bg-[#F8E8EE]/60 hover:text-[#51454D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Halaman Utama</span>
          </Link>
        </div>
      </div>
    </div>
  );
}