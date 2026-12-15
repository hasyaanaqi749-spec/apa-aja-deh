import { Suspense } from 'react';
import { HomeView } from '@/components/home/HomeView';
import { ScrapbookLoading } from '@/components/scrapbook/ScrapbookLoading';
import {
  getPublicCurrentlyItems,
  getPublicFavorites,
  getPublicMemories,
  getPublicMusicTracks,
} from '@/lib/supabase/queries';

async function HomeContent() {
  const [memoriesRes, favoritesRes, currentlyRes, musicRes] = await Promise.all([
    getPublicMemories(),
    getPublicFavorites(),
    getPublicCurrentlyItems(),
    getPublicMusicTracks(),
  ]);

  return (
    <HomeView
      memories={memoriesRes.data}
      favorites={favoritesRes.data}
      currently={currentlyRes.data}
      tracks={musicRes.data}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<ScrapbookLoading />}>
      <HomeContent />
    </Suspense>
  );
}