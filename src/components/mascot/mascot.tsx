"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { getMascotSrc, type MascotPose } from "@/lib/mascot";
import { cn } from "@/lib/utils";

export type { MascotPose };

export type MascotSize = "sm" | "md" | "lg";

const SIZE_CLASSES: Record<MascotSize, string> = {
  sm: "size-24",
  md: "size-36",
  lg: "size-48 sm:size-56",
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
        width={240}
        height={240}
        priority={priority}
        unoptimized
        draggable={false}
        className="h-full w-full select-none"
      />
    </span>
  );
}
