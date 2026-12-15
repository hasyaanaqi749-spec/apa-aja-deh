import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  LogOut,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { requireAdminSession } from '@/lib/supabase/auth';
import { logoutAdminAction } from '@/app/admin/login/actions';

export const metadata: Metadata = {
  title: "Admin Area | Oniel's Diary",
  description: "Panel administrator pribadi Oniel's Diary.",
  robots: {
    index: false,
    follow: false,
  },
};

async function AdminSessionPreview() {
  const admin = await requireAdminSession();

  return (
    <div className="mx-auto w-full max-w-xl rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-6 sm:p-8 paper-shadow">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#C8DEC0] bg-[#E3EEDC]/70 text-[#3F5E38]">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[#806B70]">
            Protected Admin Route
          </p>
          <h1 className="font-serif text-2xl font-semibold text-[#51454D]">
            Autentikasi Berhasil!
          </h1>
        </div>
      </div>

      <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#C8DEC0] bg-[#E3EEDC]/50 p-4 text-sm text-[#3F5E38]">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Sesi administrator aktif dan terverifikasi di server Supabase.
        </span>
      </div>

      <div className="mt-5 space-y-2.5 rounded-2xl border border-[#F8E8EE] bg-white p-4 text-sm">
        <div className="flex items-center gap-2 text-[#51454D]">
          <Mail className="h-4 w-4 text-[#C98FA6]" />
          <span className="font-medium">Email Admin:</span>
          <span>{admin.email}</span>
        </div>
        <div className="text-xs text-[#806B70] break-all">
          <span className="font-medium text-[#51454D]">User ID:</span>{' '}
          {admin.userId}
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-[#E9DDF5] bg-white px-4 py-2 text-sm font-medium text-[#51454D] transition-colors hover:bg-[#F8E8EE]/50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Lihat Website Publik</span>
        </Link>

        <form action={logoutAdminAction}>
          <button
            type="submit"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#C98FA6] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B87D95]"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout Admin</span>
          </button>
        </form>
      </div>
    </div>
  );
}

function AdminLoadingFallback() {
  return (
    <div className="mx-auto w-full max-w-xl rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-8 paper-shadow">
      <div className="h-7 w-48 animate-pulse rounded-lg bg-[#E9DDF5]/70" />
      <div className="mt-4 h-16 w-full animate-pulse rounded-2xl bg-[#F8E8EE]/70" />
    </div>
  );
}

export default function AdminPage() {
  return (
    <section className="scrapbook-dot-paper min-h-[75vh] px-4 py-12 sm:px-6 flex items-center justify-center">
      <Suspense fallback={<AdminLoadingFallback />}>
        <AdminSessionPreview />
      </Suspense>
    </section>
  );
}