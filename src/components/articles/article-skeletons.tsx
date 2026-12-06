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

export function ArticleListSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6"
    >
      <span className="sr-only">{label}</span>
      <SkeletonBlock className="h-4 w-32 rounded-full" />

      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-mangrove/10 bg-white shadow-sm"
          >
            <SkeletonBlock className="aspect-[16/10] w-full" />
            <div className="space-y-3 p-4 sm:p-5">
              <SkeletonBlock className="h-4 w-28 rounded-full" />
              <SkeletonBlock className="h-5 w-4/5 rounded-md" />
              <SkeletonBlock className="h-4 w-full rounded-md" />
              <SkeletonBlock className="h-4 w-2/3 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ArticleDetailSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto w-full max-w-3xl px-4 pb-16 sm:px-6"
    >
      <span className="sr-only">{label}</span>

      <div className="pt-6 sm:pt-8">
        <SkeletonBlock className="h-6 w-24 rounded-full" />
        <SkeletonBlock className="mt-4 h-10 w-4/5 rounded-xl" />
        <SkeletonBlock className="mt-3 h-4 w-40 rounded-full" />
      </div>

      <SkeletonBlock className="mt-6 aspect-[16/9] w-full rounded-2xl" />

      <div className="mt-8 space-y-3">
        {Array.from({ length: 7 }).map((_, index) => (
          <SkeletonBlock
            key={index}
            className={cn(
              "h-4 rounded-md",
              index % 3 === 0 ? "w-4/5" : "w-full",
            )}
          />
        ))}
      </div>
    </div>
  );
}
