import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SpeechBubbleProps = {
  children: ReactNode;
  className?: string;
};

export function SpeechBubble({ children, className }: SpeechBubbleProps) {
  return (
    <div
      className={cn(
        "relative max-w-xs rounded-2xl border border-mangrove/15 bg-white px-4 py-3 text-sm leading-relaxed text-ink/80 shadow-sm",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute top-5 -left-2 size-3 rotate-45 border-b border-l border-mangrove/15 bg-white"
      />
      {children}
    </div>
  );
}
