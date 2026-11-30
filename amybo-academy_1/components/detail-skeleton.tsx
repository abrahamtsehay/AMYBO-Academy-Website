/** Placeholder shown for a moment while a tutorial or article page loads. */
export function DetailSkeleton() {
  return (
    <div aria-busy="true" className="animate-pulse">
      <div className="border-b border-line bg-[linear-gradient(180deg,var(--hero-from),var(--hero-to))]">
        <div className="container-page max-w-4xl py-16">
          <div className="h-4 w-24 rounded bg-surface-2" />
          <div className="mt-8 h-10 w-3/4 rounded-lg bg-surface-2" />
          <div className="mt-4 h-5 w-1/2 rounded bg-surface-2" />
        </div>
      </div>
      <div className="container-page max-w-4xl space-y-3 py-12">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-4 rounded bg-surface-2" style={{ width: `${90 - i * 7}%` }} />
        ))}
      </div>
    </div>
  );
}
