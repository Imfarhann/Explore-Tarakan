"use client";

import Image from "next/image";
import { useState } from "react";
import { isUnavailableImageSrc, normalizeImageSrc } from "@/lib/images";
import { cn } from "@/lib/utils";

type PlaceImageProps = {
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

function ImageFallback({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-0 flex items-center justify-center overflow-hidden bg-gradient-to-br from-mangrove/15 via-cream to-leaf/20",
        className,
      )}
    >
      <svg
        viewBox="0 0 120 90"
        className="h-1/2 w-1/2 text-mangrove/35"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="90" cy="20" r="9" fill="currentColor" opacity="0.5" />
        <path
          d="M8 80 40 34l24 28 14-16 34 34Z"
          fill="currentColor"
          opacity="0.35"
        />
        <path
          d="M8 80h104"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.55"
        />
      </svg>
    </div>
  );
}

export function PlaceImage({
  src,
  alt,
  className,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  priority = false,
}: PlaceImageProps) {
  const imageSrc = normalizeImageSrc(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = imageSrc !== null && failedSrc === imageSrc;

  if (!imageSrc || isUnavailableImageSrc(imageSrc) || failed) {
    return <ImageFallback className={className} />;
  }

  return (
    <Image
      src={imageSrc}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={cn("object-cover", className)}
      onError={() => setFailedSrc(imageSrc)}
    />
  );
}
