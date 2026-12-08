"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  getMascotExtension,
  getMascotSrc,
  type MascotPose,
} from "@/lib/mascot";
import { cn } from "@/lib/utils";

export type { MascotPose };

export type MascotSize = "sm" | "md" | "lg" | "xl";

const SIZE_CLASSES: Record<MascotSize, string> = {
  sm: "size-24",
  md: "size-36",
  lg: "size-48 sm:size-56",
  xl: "size-64 sm:size-80",
};

/**
 * Render sizes matching SIZE_CLASSES at a 16px root font size:
 * sm = 6rem (96px), md = 9rem (144px), lg = 12rem (192px) and 14rem (224px),
 * xl = 16rem (256px) and 20rem (320px) from the `sm` breakpoint (640px) up.
 */
const SIZE_SIZES: Record<MascotSize, string> = {
  sm: "96px",
  md: "144px",
  lg: "(min-width: 640px) 224px, 192px",
  xl: "(min-width: 640px) 320px, 256px",
};

type MascotProps = {
  pose: MascotPose;
  size?: MascotSize;
  className?: string;
  priority?: boolean;
};

export function Mascot({
  pose,
  size = "md",
  className,
  priority = false,
}: MascotProps) {
  const t = useTranslations("Mascot");
  const isSvg = getMascotExtension(pose) === "svg";

  return (
    <span
      className={cn(
        "mascot-float relative inline-block max-w-full shrink-0",
        SIZE_CLASSES[size],
        className,
      )}
      data-mascot-pose={pose}
    >
      <Image
        src={getMascotSrc(pose)}
        alt={t(pose)}
        width={640}
        height={640}
        sizes={SIZE_SIZES[size]}
        priority={priority}
        unoptimized={isSvg}
        draggable={false}
        className="h-full w-full select-none object-contain"
      />
    </span>
  );
}
