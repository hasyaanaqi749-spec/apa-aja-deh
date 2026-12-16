import { Suspense } from 'react';
import { HomeView } from '@/components/home/HomeView';
import { ScrapbookLoading } from '@/components/scrapbook/ScrapbookLoading';
import {
  getPublicAboutProfile,
  getPublicCurrentlyItems,
  getPublicFavorites,
  getPublicHomeSettings,
  getPublicMemories,
  getPublicMusicTracks,
} from '@/lib/supabase/queries';

async function HomeContent() {
  const [
    memoriesRes,
    favoritesRes,
    currentlyRes,
    musicRes,
    profileRes,
    homeRes,
  ] = await Promise.all([
    getPublicMemories(),
    getPublicFavorites(),
    getPublicCurrentlyItems(),
    getPublicMusicTracks(),
    getPublicAboutProfile(),
    getPublicHomeSettings(),
  ]);

  return (
    <HomeView
      memories={memoriesRes.data}
      favorites={favoritesRes.data}
      currently={currentlyRes.data}
      tracks={musicRes.data}
      profile={profileRes.data}
      homeConfig={homeRes.data}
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