import { Suspense } from 'react';
import { getAdminQuizQuestions } from '@/lib/supabase/adminInteractive';
import { QuizManager } from '@/components/admin/QuizManager';

async function QuizLoader() {
  const { items, error } = await getAdminQuizQuestions();
  return <QuizManager initialItems={items} loadError={error} />;
}

function QuizLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
      <div className="h-40 animate-pulse rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA]" />
    </div>
  );
}

export default function AdminQuizPage() {
  return (
    <Suspense fallback={<QuizLoadingSkeleton />}>
      <QuizLoader />
    </Suspense>
  );
}