import { describe, expect, it } from "vitest";
import type { ItineraryInput } from "@/types/itinerary";
import {
  getDefaultItineraryInput,
  hasItineraryParams,
  parseItinerarySearchParams,
  toItineraryQuery,
  toItinerarySearchString,
} from "./url";

const validParams = {
  d: "2",
  i: "alam,sejarah",
  b: "sedang",
  m: "mobil",
  s: "09:00",
  p: "3",
  date: "2026-03-10",
  seed: "42",
};

describe("parseItinerarySearchParams", () => {
  it("mem-parse parameter lengkap yang valid", () => {
    const result = parseItinerarySearchParams(validParams);

    expect(result.ok).toBe(true);
    expect(result.input).toEqual({
      days: 2,
      interests: ["alam", "sejarah"],
      budget: "sedang",
      transport: "mobil",
      startTime: "09:00",
      people: 3,
      seed: 42,
      startDate: "2026-03-10",
    });
  });

  it("menerima minat yang dikirim sebagai beberapa nilai (checkbox GET)", () => {
    const result = parseItinerarySearchParams({
      ...validParams,
      i: ["alam", "kuliner,religi"],
    });

    expect(result.ok).toBe(true);
    expect(result.input.interests).toEqual(["alam", "kuliner", "religi"]);
  });

  it("memakai default untuk parameter opsional yang tidak ada", () => {
    const result = parseItinerarySearchParams({
      d: "1",
      i: "alam",
      b: "hemat",
      m: "motor",
      s: "08:00",
    });

    expect(result.ok).toBe(true);
    expect(result.input.people).toBe(1);
    expect(result.input.seed).toBe(1);
    expect(result.input.startDate).toBeUndefined();
  });

  it("menghapus duplikat minat", () => {
    const result = parseItinerarySearchParams({
      ...validParams,
      i: "alam,alam,kuliner",
    });

    expect(result.ok).toBe(true);
    expect(result.input.interests).toEqual(["alam", "kuliner"]);
  });

  it.each([
    ["hari di luar rentang", { d: "4" }],
    ["hari bukan angka", { d: "dua" }],
    ["minat kosong", { i: "" }],
    ["minat tidak dikenal", { i: "alam,hiburan" }],
    ["budget tidak dikenal", { b: "murah" }],
    ["transport tidak dikenal", { m: "kapal" }],
    ["jam mulai tidak valid", { s: "25:00" }],
    ["jumlah orang nol", { p: "0" }],
    ["jumlah orang pecahan", { p: "1.5" }],
    ["tanggal tidak valid", { date: "2026-02-30" }],
    ["seed bukan angka", { seed: "abc" }],
  ])("menandai tidak valid: %s", (_label, override) => {
    const result = parseItinerarySearchParams({
      ...validParams,
      ...override,
    });

    expect(result.ok).toBe(false);
    expect(result.input).toEqual(getDefaultItineraryInput());
  });

  it("menandai tidak valid saat parameter wajib tidak ada", () => {
    const result = parseItinerarySearchParams({});

    expect(result.ok).toBe(false);
    expect(result.input).toEqual(getDefaultItineraryInput());
  });
});

describe("hasItineraryParams", () => {
  it("mengabaikan parameter yang tidak relevan", () => {
    expect(hasItineraryParams({ invalid: "1" })).toBe(false);
    expect(hasItineraryParams({})).toBe(false);
  });

  it("mendeteksi parameter itinerary", () => {
    expect(hasItineraryParams({ d: "1" })).toBe(true);
  });
});

describe("serialisasi", () => {
  it("bolak-balik tetap sama setelah di-parse", () => {
    const input: ItineraryInput = {
      days: 3,
      interests: ["alam", "kuliner"],
      budget: "bebas",
      transport: "online",
      startTime: "07:30",
      people: 2,
      seed: 99,
      startDate: "2026-05-01",
    };

    const query = toItineraryQuery(input);
    const result = parseItinerarySearchParams(query);

    expect(result.ok).toBe(true);
    expect(result.input).toEqual(input);
  });

  it("menyertakan tanggal hanya jika diisi", () => {
    const withoutDate = toItineraryQuery(getDefaultItineraryInput());

    expect(withoutDate.date).toBeUndefined();

    const withDate = toItineraryQuery({
      ...getDefaultItineraryInput(),
      startDate: "2026-01-05",
    });

    expect(withDate.date).toBe("2026-01-05");
  });

  it("membuat query string yang dapat di-parse ulang", () => {
    const input: ItineraryInput = {
      ...getDefaultItineraryInput(),
      interests: ["alam", "sejarah"],
      days: 2,
    };

    const parsed = new URLSearchParams(toItinerarySearchString(input));
    const params = Object.fromEntries(parsed.entries());

    expect(parseItinerarySearchParams(params).ok).toBe(true);
  });
});
