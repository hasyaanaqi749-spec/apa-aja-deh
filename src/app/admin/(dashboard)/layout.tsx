import { Suspense, type ReactNode } from 'react';
import type { Metadata } from 'next';
import { requireAdminSession } from '@/lib/supabase/auth';
import { AdminShell } from '@/components/admin/AdminShell';

export const metadata: Metadata = {
  title: "Admin Dashboard | Oniel's Diary",
  description: "Dashboard pengelolaan konten pribadi Oniel's Diary.",
  robots: {
    index: false,
    follow: false,
  },
};

async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdminSession();

  return <AdminShell adminEmail={admin.email}>{children}</AdminShell>;
}

function AdminLayoutSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAF5F7] p-6">
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="h-12 w-64 animate-pulse rounded-2xl bg-[#F8E8EE]" />
        <div className="grid gap-4 md:grid-cols-3">
          <div className="h-32 animate-pulse rounded-3xl bg-white" />
          <div className="h-32 animate-pulse rounded-3xl bg-white" />
          <div className="h-32 animate-pulse rounded-3xl bg-white" />
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<AdminLayoutSkeleton />}>
      <ProtectedAdminLayout>{children}</ProtectedAdminLayout>
    </Suspense>
  );
}