export function ScrapbookLoading() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12"
    >
      {/* Header Skeleton */}
      <div className="mb-10 rounded-2xl border border-line-soft bg-soft-white/95 p-6 shadow-xs sm:p-8">
        <div className="h-9 w-36 animate-pulse rounded-xl bg-cream" />
        <div className="mt-5 h-3 w-40 animate-pulse rounded bg-blush" />
        <div className="mt-3 h-9 w-64 animate-pulse rounded-xl bg-lavender/70" />
        <div className="mt-3 h-4 w-full max-w-xl animate-pulse rounded bg-cream" />
      </div>

      {/* Cards Skeleton */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="paper-shadow rounded-2xl border border-line-soft bg-soft-white p-5"
          >
            <div className="aspect-4/3 w-full animate-pulse rounded-xl bg-blush/50" />
            <div className="mt-4 h-5 w-3/4 animate-pulse rounded bg-lavender/60" />
            <div className="mt-2 h-4 w-full animate-pulse rounded bg-cream" />
            <div className="mt-1.5 h-4 w-2/3 animate-pulse rounded bg-cream" />
          </div>
        ))}
      </div>
    </div>
  );
}