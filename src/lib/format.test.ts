import { describe, expect, it } from "vitest";
import { formatDate } from "./format";

describe("formatDate", () => {
  it("uses Asia/Makassar for a date at 00:30 WITA", () => {
    // 2026-01-14T16:30:00Z is 00:30 WITA on 15 January 2026.
    const value = "2026-01-14T16:30:00.000Z";

    expect(formatDate(value, "id")).toBe("15 Januari 2026");
    expect(formatDate(value, "en")).toBe("January 15, 2026");
  });
});
