import { Suspense } from 'react';
import { getAdminCurrentlyItems } from '@/lib/supabase/adminFactsAndCurrently';
import { CurrentlyManager } from '@/components/admin/CurrentlyManager';

async function CurrentlyLoader() {
  const { items, error } = await getAdminCurrentlyItems();
  return <CurrentlyManager initialItems={items} loadError={error} />;
}

function CurrentlyLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div className="h-36 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
        <div className="h-36 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
      </div>
    </div>
  );
}

export default function AdminCurrentlyPage() {
  return (
    <Suspense fallback={<CurrentlyLoadingSkeleton />}>
      <CurrentlyLoader />
    </Suspense>
  );
}