import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { readSheet } from "read-excel-file/node";

const INPUT_PATH = path.join(
  process.cwd(),
  "data",
  "ExploreTarakan_Template_Data_Tempat.xlsx",
);
const SHEET_NAME = "Tempat";
const HEADER_ROW_INDEX = 3;
const FIRST_DATA_ROW_INDEX = 5;
const VALID_TYPES = new Set(["attraction", "food", "lodging"]);
const IGNORED_COLUMNS = new Set([
  "sumber_data",
  "terakhir_diverifikasi",
  "status_kelengkapan",
]);
const DAY_COLUMNS = [
  ["mon", "hours_mon"],
  ["tue", "hours_tue"],
  ["wed", "hours_wed"],
  ["thu", "hours_thu"],
  ["fri", "hours_fri"],
  ["sat", "hours_sat"],
  ["sun", "hours_sun"],
];

function resolveOutputPath() {
  const flagIndex = process.argv.indexOf("--out");

  if (flagIndex !== -1 && process.argv[flagIndex + 1]) {
    return path.resolve(process.cwd(), process.argv[flagIndex + 1]);
  }

  return path.join(process.cwd(), "supabase", "seed.json");
}

function isEmpty(value) {
  return (
    value === null ||
    value === undefined ||
    (typeof value === "string" && value.trim() === "")
  );
}

function toText(value) {
  return isEmpty(value) ? "" : String(value).trim();
}

function toNumber(value, fallback) {
  if (isEmpty(value)) {
    return fallback;
  }

  const parsed =
    typeof value === "number"
      ? value
      : Number(String(value).trim().replace(",", "."));

  return Number.isFinite(parsed) ? parsed : fallback;
}

function toNullableNumber(value) {
  if (isEmpty(value)) {
    return null;
  }

  const parsed =
    typeof value === "number"
      ? value
      : Number(String(value).trim().replace(",", "."));

  return Number.isFinite(parsed) ? parsed : null;
}

function toList(value) {
  if (isEmpty(value)) {
    return [];
  }

  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeHeader(value) {
  return toText(value).replace(/\s*\*\s*$/, "").trim();
}

function parseOpeningHours(row, getCell, rowNumber, warnings) {
  const hours = {};

  for (const [day, column] of DAY_COLUMNS) {
    const raw = getCell(row, column);

    if (isEmpty(raw)) {
      continue;
    }

    const text = String(raw).trim();

    if (text.toLowerCase() === "tutup") {
      hours[day] = null;
      continue;
    }

    const parts = text
      .split("-")
      .map((part) => part.trim())
      .filter(Boolean);

    if (parts.length === 2) {
      hours[day] = [parts[0], parts[1]];
    } else {
      warnings.push(
        `Baris ${rowNumber}: kolom ${column} "${text}" bukan format "08:00-17:00" atau "tutup", dilewati.`,
      );
    }
  }

  return hours;
}

async function main() {
  if (!existsSync(INPUT_PATH)) {
    console.error(`File tidak ditemukan: ${INPUT_PATH}`);
    process.exit(1);
  }

  let rows;

  try {
    rows = await readSheet(INPUT_PATH, SHEET_NAME);
  } catch (error) {
    console.error(
      `Gagal membaca sheet "${SHEET_NAME}" dari ${INPUT_PATH}:`,
      error instanceof Error ? error.message : error,
    );
    process.exit(1);
  }

  const headerRow = rows[HEADER_ROW_INDEX];

  if (!headerRow) {
    console.error(`Baris header (baris 4) tidak ditemukan di sheet "${SHEET_NAME}".`);
    process.exit(1);
  }

  const columnIndex = new Map();

  headerRow.forEach((header, index) => {
    const name = normalizeHeader(header);

    if (name && !IGNORED_COLUMNS.has(name)) {
      columnIndex.set(name, index);
    }
  });

  function getCell(row, column) {
    const index = columnIndex.get(column);

    return index === undefined ? undefined : row[index];
  }

  const places = [];
  const errors = [];
  const warnings = [];
  const slugRows = new Map();

  for (let index = FIRST_DATA_ROW_INDEX; index < rows.length; index += 1) {
    const row = rows[index] ?? [];

    if (row.every(isEmpty)) {
      continue;
    }

    const rowNumber = index + 1;
    const slug = toText(getCell(row, "slug"));
    const type = toText(getCell(row, "type"));
    const isPublished =
      toText(getCell(row, "is_published")).toUpperCase() === "TRUE";

    if (!slug) {
      errors.push(`Baris ${rowNumber}: slug kosong.`);
    } else if (slugRows.has(slug)) {
      errors.push(
        `Baris ${rowNumber}: slug "${slug}" duplikat (sudah dipakai di baris ${slugRows.get(slug)}).`,
      );
    } else {
      slugRows.set(slug, rowNumber);
    }

    if (!VALID_TYPES.has(type)) {
      errors.push(
        `Baris ${rowNumber}: type "${type}" tidak valid. Gunakan attraction, food, atau lodging.`,
      );
    }

    const latRaw = getCell(row, "lat");
    const lngRaw = getCell(row, "lng");

    if (
      isPublished &&
      (isEmpty(latRaw) ||
        toNumber(latRaw, 0) === 0 ||
        isEmpty(lngRaw) ||
        toNumber(lngRaw, 0) === 0)
    ) {
      warnings.push(
        `Baris ${rowNumber}: is_published = TRUE tetapi lat/lng bernilai 0 atau kosong (lat="${toText(latRaw)}", lng="${toText(lngRaw)}").`,
      );
    }

    places.push({
      slug,
      type,
      category: toText(getCell(row, "category")),
      name_id: toText(getCell(row, "name_id")),
      name_en: toText(getCell(row, "name_en")),
      summary_id: toText(getCell(row, "summary_id")),
      summary_en: toText(getCell(row, "summary_en")),
      description_id: toText(getCell(row, "description_id")),
      description_en: toText(getCell(row, "description_en")),
      lat: toNumber(latRaw, 0),
      lng: toNumber(lngRaw, 0),
      address: toText(getCell(row, "address")),
      price_min: toNumber(getCell(row, "price_min"), 0),
      price_max: toNumber(getCell(row, "price_max"), 0),
      price_level: toNullableNumber(getCell(row, "price_level")),
      opening_hours: parseOpeningHours(
        row,
        getCell,
        rowNumber,
        warnings,
      ),
      visit_duration_min: toNullableNumber(
        getCell(row, "visit_duration_min"),
      ),
      popularity: toNumber(getCell(row, "popularity"), 3),
      tags: toList(getCell(row, "tags")),
      tips_id: toText(getCell(row, "tips_id")),
      tips_en: toText(getCell(row, "tips_en")),
      cover_image: toText(getCell(row, "cover_image")),
      gallery: toList(getCell(row, "gallery")),
      maps_url: toText(getCell(row, "maps_url")),
      is_published: isPublished,
    });
  }

  if (errors.length > 0) {
    console.error("Konversi dibatalkan karena ada data yang tidak valid:");
    errors.forEach((message) => console.error(`- ${message}`));
    process.exit(1);
  }

  if (warnings.length > 0) {
    console.warn("Peringatan:");
    warnings.forEach((message) => console.warn(`- ${message}`));
  }

  const outputPath = resolveOutputPath();
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(
    outputPath,
    `${JSON.stringify(places, null, 2)}\n`,
    "utf8",
  );

  console.log(
    `Berhasil menulis ${places.length} tempat ke ${path.relative(process.cwd(), outputPath)}.`,
  );
}

await main();
