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

export function PracticalSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6"
    >
      <span className="sr-only">{label}</span>
      <SkeletonBlock className="h-4 w-full max-w-2xl rounded-md" />
      <SkeletonBlock className="mt-2 h-4 w-3/4 max-w-xl rounded-md" />

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="space-y-3 rounded-3xl border border-mangrove/10 bg-white/60 p-5 sm:p-6"
          >
            <SkeletonBlock className="h-6 w-40 rounded-md" />
            <SkeletonBlock className="h-4 w-full rounded-md" />
            <SkeletonBlock className="h-4 w-5/6 rounded-md" />
            <SkeletonBlock className="h-4 w-4/5 rounded-md" />
            <SkeletonBlock className="h-4 w-3/4 rounded-md" />
          </div>
        ))}
      </div>

      <SkeletonBlock className="mt-10 h-7 w-40 rounded-md" />
      <SkeletonBlock className="mt-3 h-4 w-full max-w-xl rounded-md" />
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <SkeletonBlock key={index} className="h-44 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
