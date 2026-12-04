"use client";

import Image from "next/image";
import { ImageOff } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

type PlaceImageProps = {
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

export function PlaceImage({
  src,
  alt,
  className,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  priority = false,
}: PlaceImageProps) {
  const imageSrc = src?.trim();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = Boolean(imageSrc) && failedSrc === imageSrc;

  if (!imageSrc || failed) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 flex items-center justify-center bg-gradient-to-br from-mangrove/15 via-cream to-crab/15",
          className,
        )}
      >
        <ImageOff className="size-8 text-mangrove/40" />
      </div>
    );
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
