import { Suspense } from 'react';
import { getAdminGuestbookLetters } from '@/lib/supabase/adminInteractive';
import { GuestbookManager } from '@/components/admin/GuestbookManager';

async function GuestbookLoader() {
  const { items, error } = await getAdminGuestbookLetters();
  return <GuestbookManager initialItems={items} loadError={error} />;
}

function GuestbookLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-40 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
        <div className="h-40 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
      </div>
    </div>
  );
}

export default function AdminGuestbookPage() {
  return (
    <Suspense fallback={<GuestbookLoadingSkeleton />}>
      <GuestbookLoader />
    </Suspense>
  );
}