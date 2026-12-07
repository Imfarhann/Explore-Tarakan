import { Mascot } from "@/components/mascot/mascot";
import { cn } from "@/lib/utils";

function Bar({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-md bg-mangrove/10 motion-reduce:animate-none",
        className,
      )}
    />
  );
}

export function ItineraryFormSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16"
    >
      <span className="sr-only">{label}</span>
      <Bar className="h-6 w-24 rounded-full" />
      <Bar className="mt-4 h-9 w-2/3" />
      <Bar className="mt-3 h-4 w-full" />

      <div className="mt-8 space-y-6 rounded-3xl border border-mangrove/10 bg-white/60 p-5 sm:p-6">
        <Bar className="h-5 w-28" />
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <Bar key={index} className="h-11 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Bar key={index} className="h-11 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Bar key={index} className="h-11 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Bar key={index} className="h-11 rounded-xl" />
          ))}
        </div>
        <Bar className="h-12 rounded-full" />
      </div>
    </div>
  );
}

export function ItineraryResultSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 sm:py-16"
    >
      <span className="sr-only">{label}</span>
      <Mascot pose="beki-think" size="sm" />
      <Bar className="h-6 w-28 rounded-full" />
      <Bar className="mt-4 h-9 w-1/2" />
      <Bar className="mt-3 h-4 w-full" />
      <div className="mt-6 flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <Bar key={index} className="h-8 w-28 rounded-full" />
        ))}
      </div>

      <div className="mt-8 space-y-5">
        {Array.from({ length: 2 }).map((_, index) => (
          <div
            key={index}
            className="rounded-3xl border border-mangrove/10 bg-white/60 p-5"
          >
            <Bar className="h-6 w-32" />
            <div className="mt-4 space-y-3">
              {Array.from({ length: 3 }).map((__, stopIndex) => (
                <Bar key={stopIndex} className="h-24 rounded-2xl" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
