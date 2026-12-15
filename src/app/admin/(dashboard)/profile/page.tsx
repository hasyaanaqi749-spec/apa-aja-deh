import { Suspense } from 'react';
import { getAdminProfileForEdit } from '@/lib/supabase/adminProfile';
import { ProfileManagementForm } from '@/components/admin/ProfileManagementForm';

async function ProfileLoader() {
  const { profile, exists, error } = await getAdminProfileForEdit();

  return (
    <ProfileManagementForm
      initialProfile={profile}
      profileExists={exists}
      loadError={error}
    />
  );
}

function ProfileLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="h-72 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
        <div className="h-72 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] lg:col-span-2" />
      </div>
    </div>
  );
}

export default function AdminProfilePage() {
  return (
    <Suspense fallback={<ProfileLoadingSkeleton />}>
      <ProfileLoader />
    </Suspense>
  );
}