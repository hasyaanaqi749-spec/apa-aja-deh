import { Suspense } from 'react';
import { getAdminTimelineEvents } from '@/lib/supabase/adminMemoriesAndTimeline';
import { TimelineManager } from '@/components/admin/TimelineManager';

async function TimelineLoader() {
  const { items, memoryOptions, error } = await getAdminTimelineEvents();
  return (
    <TimelineManager
      initialItems={items}
      memoryOptions={memoryOptions}
      loadError={error}
    />
  );
}

function TimelineLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
      <div className="space-y-3">
        <div className="h-24 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
        <div className="h-24 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
      </div>
    </div>
  );
}

export default function AdminTimelinePage() {
  return (
    <Suspense fallback={<TimelineLoadingSkeleton />}>
      <TimelineLoader />
    </Suspense>
  );
}