import { Suspense } from 'react';
import { ScrapbookLoading } from '@/components/scrapbook/ScrapbookLoading';
import { TimelineView } from '@/components/supporting/TimelineView';
import { getPublicTimelineEvents } from '@/lib/supabase/queries';

async function TimelineContent() {
  const { data } = await getPublicTimelineEvents();
  return <TimelineView events={data} />;
}

export default function TimelinePage() {
  return (
    <Suspense fallback={<ScrapbookLoading />}>
      <TimelineContent />
    </Suspense>
  );
}