import { Suspense } from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/supabase/auth';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';

export const metadata: Metadata = {
  title: "Admin Login | Oniel's Diary",
  description: "Halaman masuk administrator Oniel's Diary.",
  robots: {
    index: false,
    follow: false,
  },
};

interface AdminLoginPageProps {
  searchParams: Promise<{ reason?: string }>;
}

async function AdminLoginContent({ searchParams }: AdminLoginPageProps) {
  const [{ reason }, { session }] = await Promise.all([
    searchParams,
    getAdminSession(),
  ]);

  if (session?.isAdmin) {
    redirect('/admin');
  }

  return <AdminLoginForm reason={reason} />;
}

function AdminLoginFallback() {
  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-8 text-center paper-shadow">
      <div className="mx-auto mb-3 h-12 w-12 animate-pulse rounded-2xl bg-[#F8E8EE]" />
      <div className="mx-auto h-6 w-40 animate-pulse rounded-lg bg-[#E9DDF5]/70" />
      <div className="mx-auto mt-3 h-4 w-64 animate-pulse rounded-lg bg-[#F8E8EE]/70" />
    </div>
  );
}

export default function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  return (
    <section className="scrapbook-dot-paper min-h-[75vh] px-4 py-12 sm:px-6 flex items-center justify-center">
      <Suspense fallback={<AdminLoginFallback />}>
        <AdminLoginContent searchParams={searchParams} />
      </Suspense>
    </section>
  );
}