"use client";

import { Printer, RefreshCw, Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { toItineraryQuery } from "@/lib/itinerary/url";
import { cn } from "@/lib/utils";
import type { ItineraryInput } from "@/types/itinerary";

const buttonBase =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-mangrove focus-visible:ring-offset-2 focus-visible:ring-offset-cream focus-visible:outline-none";

function fallbackCopy(text: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  let succeeded = false;

  try {
    succeeded = document.execCommand("copy");
  } catch {
    succeeded = false;
  }

  document.body.removeChild(textarea);

  return succeeded;
}

export function ItineraryActions({ input }: { input: ItineraryInput }) {
  const t = useTranslations("Itinerary.result.actions");
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(null);

  function handleReroll() {
    const nextSeed = Math.floor(Math.random() * 2_147_483_647);

    router.push({
      pathname: "/itinerary/result",
      query: toItineraryQuery({ ...input, seed: nextSeed }),
    });
  }

  async function handleShare() {
    const url = window.location.href;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setStatus(t("copied"));
        return;
      }

      if (fallbackCopy(url)) {
        setStatus(t("copied"));
      } else {
        setStatus(t("copyFailed"));
      }
    } catch {
      setStatus(t("copyFailed"));
    }
  }

  return (
    <div data-print-hide className="print:hidden">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleReroll}
          className={cn(
            buttonBase,
            "border-mangrove/20 bg-white/80 text-mangrove hover:bg-white",
          )}
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          {t("reroll")}
        </button>

        <button
          type="button"
          onClick={handleShare}
          className={cn(
            buttonBase,
            "border-mangrove/20 bg-white/80 text-mangrove hover:bg-white",
          )}
        >
          <Share2 className="size-4" aria-hidden="true" />
          {t("share")}
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className={cn(
            buttonBase,
            "border-mangrove bg-mangrove text-cream hover:bg-mangrove/90",
          )}
        >
          <Printer className="size-4" aria-hidden="true" />
          {t("print")}
        </button>
      </div>

      <p aria-live="polite" className="mt-2 min-h-5 text-xs text-ink/70">
        {status}
      </p>
    </div>
  );
}
