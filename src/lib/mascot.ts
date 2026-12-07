export const MASCOT_POSES = [
  "beki-wave",
  "beki-point",
  "beki-camera",
  "beki-book",
  "beki-think",
  "beki-lost",
  "beki-chat",
  "kiti-eat",
  "kiti-happy",
] as const;

export type MascotPose = (typeof MASCOT_POSES)[number];

export const MASCOT_POSE_FILES: Record<MascotPose, string> = {
  "beki-wave": "/mascot/beki-wave.svg",
  "beki-point": "/mascot/beki-point.svg",
  "beki-camera": "/mascot/beki-camera.svg",
  "beki-book": "/mascot/beki-book.svg",
  "beki-think": "/mascot/beki-think.svg",
  "beki-lost": "/mascot/beki-lost.svg",
  "beki-chat": "/mascot/beki-chat.svg",
  "kiti-eat": "/mascot/kiti-eat.svg",
  "kiti-happy": "/mascot/kiti-happy.svg",
};

export function getMascotSrc(pose: MascotPose): string {
  return MASCOT_POSE_FILES[pose];
}

export function isMascotPose(value: string): value is MascotPose {
  return (MASCOT_POSES as readonly string[]).includes(value);
}
