import { cn } from "@/lib/utils";

function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse bg-mangrove/10 motion-reduce:animate-none",
        className,
      )}
    />
  );
}

export function HomeSectionsSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="w-full">
      <span className="sr-only">{label}</span>

      {Array.from({ length: 3 }).map((_, sectionIndex) => (
        <div
          key={sectionIndex}
          className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-12"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="w-full max-w-xl">
              <SkeletonBlock className="h-4 w-40 rounded-full" />
              <SkeletonBlock className="mt-3 h-4 w-3/4 rounded-md" />
            </div>
            <SkeletonBlock className="h-4 w-24 rounded-full" />
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((__, cardIndex) => (
              <div
                key={cardIndex}
                className="overflow-hidden rounded-2xl border border-mangrove/10 bg-white shadow-sm"
              >
                <SkeletonBlock className="aspect-[4/3] w-full" />
                <div className="space-y-3 p-4 sm:p-5">
                  <SkeletonBlock className="h-5 w-24 rounded-full" />
                  <SkeletonBlock className="h-5 w-4/5 rounded-md" />
                  <SkeletonBlock className="h-4 w-full rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
