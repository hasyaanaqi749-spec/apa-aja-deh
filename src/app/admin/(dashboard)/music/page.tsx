import { Suspense } from 'react';
import { getAdminMusicTracks } from '@/lib/supabase/adminMusicAndMoodboard';
import { MusicManager } from '@/components/admin/MusicManager';

async function MusicLoader() {
  const { items, error } = await getAdminMusicTracks();
  return <MusicManager initialItems={items} loadError={error} />;
}

function MusicLoadingSkeleton() {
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

export default function AdminMusicPage() {
  return (
    <Suspense fallback={<MusicLoadingSkeleton />}>
      <MusicLoader />
    </Suspense>
  );
}