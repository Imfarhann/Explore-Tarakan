import { cn } from "@/lib/utils";

export function MapSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "h-full w-full animate-pulse bg-mangrove/10 motion-reduce:animate-none",
        className,
      )}
    />
  );
}

export function MapPageSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex h-[calc(100svh-4rem)] min-h-[540px] flex-col"
    >
      <span className="sr-only">{label}</span>

      <div className="border-b border-mangrove/10 bg-cream px-4 py-3 sm:px-6">
        <div className="h-6 w-40 animate-pulse rounded-md bg-mangrove/10 motion-reduce:animate-none" />
        <div className="mt-2 h-4 w-64 max-w-full animate-pulse rounded-md bg-mangrove/10 motion-reduce:animate-none" />
        <div className="mt-3 flex flex-wrap gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-11 w-20 animate-pulse rounded-full bg-mangrove/10 motion-reduce:animate-none"
            />
          ))}
        </div>
      </div>

      <MapSkeleton className="min-h-0 flex-1" />
    </div>
  );
}
