/** Matches the size of the summary and charts, so nothing jumps. */
export function StatsSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-8">
      <span className="sr-only">Loading your results</span>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-14 rounded-md bg-surface-muted" />
        ))}
      </div>
      <div className="h-56 rounded-md bg-surface-muted" />
    </div>
  );
}
