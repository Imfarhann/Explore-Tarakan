import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  getMascotSrc,
  isMascotPose,
  MASCOT_POSE_FILES,
  MASCOT_POSES,
} from "./mascot";

describe("mascot pose mapping", () => {
  it("maps all nine poses to their matching SVG file", () => {
    expect(MASCOT_POSES).toHaveLength(9);

    for (const pose of MASCOT_POSES) {
      expect(getMascotSrc(pose)).toBe(`/mascot/${pose}.svg`);
      expect(MASCOT_POSE_FILES[pose]).toBe(`/mascot/${pose}.svg`);
    }
  });

  it("includes every requested pose including beki-chat", () => {
    expect([...MASCOT_POSES].sort()).toEqual(
      [
        "beki-book",
        "beki-camera",
        "beki-chat",
        "beki-lost",
        "beki-point",
        "beki-think",
        "beki-wave",
        "kiti-eat",
        "kiti-happy",
      ].sort(),
    );
  });

  it("recognises known poses only", () => {
    expect(isMascotPose("beki-wave")).toBe(true);
    expect(isMascotPose("beki-chat")).toBe(true);
    expect(isMascotPose("kiti-happy")).toBe(true);
    expect(isMascotPose("beki-unknown")).toBe(false);
  });

  it("ships a file under 30 KB for every pose", () => {
    for (const pose of MASCOT_POSES) {
      const filePath = join(process.cwd(), "public", "mascot", `${pose}.svg`);

      expect(existsSync(filePath), `${pose}.svg should exist`).toBe(true);
      expect(statSync(filePath).size).toBeLessThan(30 * 1024);
    }
  });
});
