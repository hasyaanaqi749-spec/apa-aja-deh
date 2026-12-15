import { Suspense } from 'react';
import { getAdminMoodboardItems } from '@/lib/supabase/adminMusicAndMoodboard';
import { MoodboardManager } from '@/components/admin/MoodboardManager';

async function MoodboardLoader() {
  const { items, error } = await getAdminMoodboardItems();
  return <MoodboardManager initialItems={items} loadError={error} />;
}

function MoodboardLoadingSkeleton() {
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

export default function AdminMoodboardPage() {
  return (
    <Suspense fallback={<MoodboardLoadingSkeleton />}>
      <MoodboardLoader />
    </Suspense>
  );
}