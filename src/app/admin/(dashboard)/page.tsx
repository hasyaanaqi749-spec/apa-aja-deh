import { Suspense } from 'react';
import { getAdminOverviewStats } from '@/lib/supabase/adminOverview';
import { AdminOverviewView } from '@/components/admin/AdminOverviewView';

async function OverviewLoader() {
  const stats = await getAdminOverviewStats();
  return <AdminOverviewView stats={stats} />;
}

function OverviewLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-3xl bg-[#FFFCFA] border border-[#E9DDF5]" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="h-32 animate-pulse rounded-3xl bg-[#FFFCFA] border border-[#E9DDF5]" />
        <div className="h-32 animate-pulse rounded-3xl bg-[#FFFCFA] border border-[#E9DDF5]" />
        <div className="h-32 animate-pulse rounded-3xl bg-[#FFFCFA] border border-[#E9DDF5]" />
        <div className="h-32 animate-pulse rounded-3xl bg-[#FFFCFA] border border-[#E9DDF5]" />
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<OverviewLoadingSkeleton />}>
      <OverviewLoader />
    </Suspense>
  );
}