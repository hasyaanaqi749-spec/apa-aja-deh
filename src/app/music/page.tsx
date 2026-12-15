import { Suspense } from 'react';
import { MusicCornerView } from '@/components/music/MusicCornerView';
import { ScrapbookLoading } from '@/components/scrapbook/ScrapbookLoading';
import { getPublicMusicTracks } from '@/lib/supabase/queries';

async function MusicContent() {
  const { data } = await getPublicMusicTracks();
  return <MusicCornerView tracks={data} />;
}

export default function MusicPage() {
  return (
    <Suspense fallback={<ScrapbookLoading />}>
      <MusicContent />
    </Suspense>
  );
}