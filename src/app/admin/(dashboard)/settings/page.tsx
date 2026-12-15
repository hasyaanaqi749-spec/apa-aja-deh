import { Suspense } from 'react';
import { getAdminSiteSettings } from '@/lib/supabase/adminSettings';
import { SettingsManager } from '@/components/admin/SettingsManager';

async function SettingsLoader() {
  const { items, error } = await getAdminSiteSettings();
  return <SettingsManager initialItems={items} loadError={error} />;
}

function SettingsLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
      <div className="h-24 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<SettingsLoadingSkeleton />}>
      <SettingsLoader />
    </Suspense>
  );
}