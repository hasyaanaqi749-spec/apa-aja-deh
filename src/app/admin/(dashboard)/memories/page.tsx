import { Suspense } from 'react';
import { getAdminMemories } from '@/lib/supabase/adminMemoriesAndTimeline';
import { MemoriesManager } from '@/components/admin/MemoriesManager';

async function MemoriesLoader() {
  const { items, error } = await getAdminMemories();
  return <MemoriesManager initialItems={items} loadError={error} />;
}

function MemoriesLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="h-64 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
        <div className="h-64 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
        <div className="h-64 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
      </div>
    </div>
  );
}

export default function AdminMemoriesPage() {
  return (
    <Suspense fallback={<MemoriesLoadingSkeleton />}>
      <MemoriesLoader />
    </Suspense>
  );
}