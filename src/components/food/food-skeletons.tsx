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

export function FoodExplorerSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6"
    >
      <span className="sr-only">{label}</span>

      <div className="rounded-3xl border border-mangrove/10 bg-white/70 p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-2 sm:flex-row">
          <SkeletonBlock className="h-11 flex-1 rounded-full" />
          <SkeletonBlock className="h-11 w-full rounded-full sm:w-28" />
        </div>
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <SkeletonBlock key={index} className="h-11 w-20 rounded-full" />
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <SkeletonBlock key={index} className="h-11 w-24 rounded-full" />
            ))}
          </div>
        </div>
      </div>

      <SkeletonBlock className="mt-6 h-4 w-32 rounded-full" />

      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-mangrove/10 bg-white shadow-sm"
          >
            <SkeletonBlock className="aspect-[4/3] w-full" />
            <div className="space-y-3 p-4 sm:p-5">
              <SkeletonBlock className="h-5 w-24 rounded-full" />
              <SkeletonBlock className="h-5 w-4/5 rounded-md" />
              <SkeletonBlock className="h-4 w-full rounded-md" />
              <SkeletonBlock className="h-4 w-2/3 rounded-md" />
              <SkeletonBlock className="h-4 w-1/2 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FoodPageSkeleton({ label }: { label: string }) {
  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-6xl px-4 pt-12 pb-8 sm:px-6 sm:pt-16">
        <SkeletonBlock className="h-4 w-24 rounded-full" />
        <SkeletonBlock className="mt-4 h-10 w-3/4 max-w-md rounded-lg" />
        <SkeletonBlock className="mt-3 h-4 w-full max-w-xl rounded-md" />
        <SkeletonBlock className="mt-2 h-4 w-4/5 max-w-lg rounded-md" />
      </div>
      <FoodExplorerSkeleton label={label} />
    </div>
  );
}

export function FoodDetailSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14"
    >
      <span className="sr-only">{label}</span>

      <SkeletonBlock className="h-4 w-36 rounded-full" />

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)]">
        <div>
          <SkeletonBlock className="h-6 w-24 rounded-full" />
          <SkeletonBlock className="mt-4 h-12 w-4/5 rounded-xl" />
          <SkeletonBlock className="mt-3 h-5 w-full rounded-md" />

          <SkeletonBlock className="mt-8 aspect-[16/9] w-full rounded-2xl" />

          <div className="mt-8 space-y-3">
            <SkeletonBlock className="h-5 w-40 rounded-md" />
            <SkeletonBlock className="h-4 w-full rounded-md" />
            <SkeletonBlock className="h-4 w-full rounded-md" />
            <SkeletonBlock className="h-4 w-3/4 rounded-md" />
          </div>

          <div className="mt-8 space-y-3">
            <SkeletonBlock className="h-5 w-28 rounded-md" />
            <SkeletonBlock className="h-24 w-full rounded-2xl" />
          </div>
        </div>

        <div className="space-y-4">
          <SkeletonBlock className="h-48 w-full rounded-2xl" />
          <SkeletonBlock className="h-40 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
