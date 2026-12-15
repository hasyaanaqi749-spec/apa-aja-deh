import { Suspense } from 'react';
import { getAdminFunFacts } from '@/lib/supabase/adminFactsAndCurrently';
import { FunFactsManager } from '@/components/admin/FunFactsManager';

async function FunFactsLoader() {
  const { items, error } = await getAdminFunFacts();
  return <FunFactsManager initialItems={items} loadError={error} />;
}

function FunFactsLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-36 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
        <div className="h-36 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
      </div>
    </div>
  );
}

export default function AdminFunFactsPage() {
  return (
    <Suspense fallback={<FunFactsLoadingSkeleton />}>
      <FunFactsLoader />
    </Suspense>
  );
}