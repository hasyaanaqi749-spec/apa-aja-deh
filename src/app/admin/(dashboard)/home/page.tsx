import { Suspense } from 'react';
import { HomeEditorForm } from '@/components/admin/HomeEditorForm';
import { getAdminHomeSettings } from '@/lib/supabase/adminHome';

async function HomeAdminContent() {
  const { settings, error } = await getAdminHomeSettings();
  return <HomeEditorForm initialSettings={settings} loadError={error} />;
}

export default function AdminHomePage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-6 text-sm text-[#806B70]">
          Memuat editor Beranda...
        </div>
      }
    >
      <HomeAdminContent />
    </Suspense>
  );
}