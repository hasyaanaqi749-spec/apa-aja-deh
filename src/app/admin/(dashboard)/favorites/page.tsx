import { Suspense } from 'react';
import { getAdminFavorites } from '@/lib/supabase/adminFavorites';
import { FavoritesManager } from '@/components/admin/FavoritesManager';

async function FavoritesLoader() {
  const { items, error } = await getAdminFavorites();
  return <FavoritesManager initialItems={items} loadError={error} />;
}

function FavoritesLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div className="h-44 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
        <div className="h-44 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
        <div className="h-44 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
      </div>
    </div>
  );
}

export default function AdminFavoritesPage() {
  return (
    <Suspense fallback={<FavoritesLoadingSkeleton />}>
      <FavoritesLoader />
    </Suspense>
  );
}