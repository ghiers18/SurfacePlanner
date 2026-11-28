// ZIP → place + coordinates from the bundled GeoNames table (no network, no API key).
// The table is parsed lazily on first lookup and cached for the life of the instance.

import { ZIP_DATA } from "../data/zipData.generated.ts";

export interface ZipRecord {
  zip: string;
  placeName: string;
  stateCode: string;
  lat: number;
  lon: number;
}

let table: Map<string, ZipRecord> | null = null;

function getTable(): Map<string, ZipRecord> {
  if (table) return table;
  const map = new Map<string, ZipRecord>();
  for (const line of ZIP_DATA.split("\n")) {
    const [zip, placeName, stateCode, lat, lon] = line.split("|");
    if (!zip) continue;
    map.set(zip, { zip, placeName, stateCode, lat: Number(lat), lon: Number(lon) });
  }
  table = map;
  return map;
}

export function isZipFormat(z: string): boolean {
  return /^\d{5}$/.test(z);
}

export function lookupZip(z: string): ZipRecord | null {
  if (!isZipFormat(z)) return null;
  return getTable().get(z) ?? null;
}

/** Number of ZIPs in the bundled table (for tests and diagnostics). */
export function zipCount(): number {
  return getTable().size;
}
