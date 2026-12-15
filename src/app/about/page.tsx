import { Suspense } from 'react';
import { AboutView } from '@/components/about/AboutView';
import { ScrapbookLoading } from '@/components/scrapbook/ScrapbookLoading';
import { getPublicAboutProfile } from '@/lib/supabase/queries';

async function AboutContent() {
  const { data, error } = await getPublicAboutProfile();
  return <AboutView profile={data} error={error} />;
}

export default function AboutPage() {
  return (
    <Suspense fallback={<ScrapbookLoading />}>
      <AboutContent />
    </Suspense>
  );
}