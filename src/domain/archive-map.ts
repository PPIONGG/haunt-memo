import type { ArchiveStory } from "./archive";
import { PROVINCE_LOCATION, REGION_OF, type Region } from "./province-geo";
import { isProvince, type Province } from "./provinces";
import { THAILAND_OUTLINE } from "./thailand-outline";

/**
 * Map space: an equirectangular projection of Thailand where one degree of latitude is 100 units,
 * and longitude is narrowed by cos(13°), Thailand's middle latitude, so shapes keep their proportions.
 */
export const MAP_BOUNDS = { west: 97.2, east: 105.8, north: 20.6, south: 5.5 } as const;
const UNITS_PER_DEGREE = 100;
const X_SCALE = UNITS_PER_DEGREE * Math.cos((13 * Math.PI) / 180);
export const MAP_WIDTH = Math.round((MAP_BOUNDS.east - MAP_BOUNDS.west) * X_SCALE);
export const MAP_HEIGHT = Math.round((MAP_BOUNDS.north - MAP_BOUNDS.south) * UNITS_PER_DEGREE);

export type MapPoint = { x: number; y: number };

export type ProvinceStat = MapPoint & {
  province: Province;
  region: Region;
  count: number;
  averageScare: number;
  /** 1 is the Province whose Stories are the most frightening on average. */
  scareRank: number;
};

export function project(longitude: number, latitude: number): MapPoint {
  return { x: (longitude - MAP_BOUNDS.west) * X_SCALE, y: (MAP_BOUNDS.north - latitude) * UNITS_PER_DEGREE };
}

function unproject({ x, y }: MapPoint): [number, number] {
  return [MAP_BOUNDS.west + x / X_SCALE, MAP_BOUNDS.north - y / UNITS_PER_DEGREE];
}

export function regionOf(province: Province): Region {
  return REGION_OF[province];
}

const RING_BOXES = THAILAND_OUTLINE.map((ring) => {
  const lons = ring.map(([lon]) => lon);
  const lats = ring.map(([, lat]) => lat);
  return { ring, west: Math.min(...lons), east: Math.max(...lons), south: Math.min(...lats), north: Math.max(...lats) };
});

export function isOnLand(longitude: number, latitude: number): boolean {
  return RING_BOXES.some(
    (b) =>
      longitude >= b.west &&
      longitude <= b.east &&
      latitude >= b.south &&
      latitude <= b.north &&
      insideRing(longitude, latitude, b.ring),
  );
}

function insideRing(x: number, y: number, ring: readonly (readonly [number, number])[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const dotCache = new Map<number, MapPoint[]>();

/** Points of a square grid, `spacing` map units apart, that fall on Thai land. */
export function landDots(spacing: number): MapPoint[] {
  let dots = dotCache.get(spacing);
  if (!dots) {
    dots = [];
    for (let y = spacing / 2; y < MAP_HEIGHT; y += spacing) {
      for (let x = spacing / 2; x < MAP_WIDTH; x += spacing) {
        const point = { x, y };
        if (isOnLand(...unproject(point))) dots.push(point);
      }
    }
    dotCache.set(spacing, dots);
  }
  return dots;
}

/** One entry per Province that has Stories, most Stories first. Stories without a Province are left out. */
export function provinceStats(stories: readonly ArchiveStory[]): ProvinceStat[] {
  const totals = new Map<Province, { count: number; scareSum: number }>();
  for (const story of stories) {
    if (!story.province || !isProvince(story.province)) continue;
    const total = totals.get(story.province) ?? { count: 0, scareSum: 0 };
    total.count += 1;
    total.scareSum += story.scareLevel;
    totals.set(story.province, total);
  }

  const stats = [...totals].map(([province, { count, scareSum }]) => ({
    province,
    region: REGION_OF[province],
    count,
    averageScare: scareSum / count,
    scareRank: 0,
    ...project(...PROVINCE_LOCATION[province]),
  }));

  const byName = (a: ProvinceStat, b: ProvinceStat) => a.province.localeCompare(b.province, "th");
  [...stats]
    .sort((a, b) => b.averageScare - a.averageScare || b.count - a.count || byName(a, b))
    .forEach((stat, i) => (stat.scareRank = i + 1));
  return stats.sort((a, b) => b.count - a.count || b.averageScare - a.averageScare || byName(a, b));
}

export type LabelBox = { left: number; right: number; top: number; bottom: number };

export type LabelPlacement = {
  province: Province;
  x: number;
  y: number;
  anchor: "start" | "end" | "middle";
  fontSize: number;
  selected: boolean;
  box: LabelBox;
};

type LabelOptions = {
  selected?: Province | null;
  labels?: "none" | "selected" | "busiest";
  scale?: number;
};

/** Radius of a Province's map pin in map units, shared by pin drawing and label collision layout. */
export function pinRadius(count: number, scale = 1): number {
  return (11 + Math.sqrt(count) * 6) * scale;
}

/**
 * Places non-overlapping Province labels on the SVG map.
 * The selected Province is always placed first; secondary labels try alternate sides and are skipped if they still collide.
 */
export function placeProvinceLabels(
  stats: readonly ProvinceStat[],
  { selected = null, labels = "selected", scale = 1 }: LabelOptions = {},
): LabelPlacement[] {
  if (labels === "none" || stats.length === 0) return [];

  const candidates: ProvinceStat[] = [];
  const seen = new Set<Province>();
  const add = (stat: ProvinceStat | undefined) => {
    if (stat && !seen.has(stat.province)) {
      seen.add(stat.province);
      candidates.push(stat);
    }
  };

  if (selected) add(stats.find((s) => s.province === selected));
  if (labels === "busiest") {
    const minCount = Math.max(2, stats[Math.min(7, stats.length - 1)]?.count ?? 0);
    for (const s of stats) {
      if (s.count >= minCount) add(s);
    }
  }

  const placed: LabelPlacement[] = [];
  const pad = 4 * scale;

  for (const s of candidates) {
    const isSelected = s.province === selected;
    const fontSize = (isSelected ? 30 : 24) * scale;
    const r = pinRadius(s.count, scale);
    const gap = 8 * scale;
    const baseChars = s.province.replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g, "").length;
    const width = Math.max(baseChars, 2) * fontSize * 0.62;
    const height = fontSize * 1.15;

    const tries: Array<{ x: number; y: number; anchor: "start" | "end" | "middle" }> = [
      { x: s.x + r + gap, y: s.y, anchor: "start" },
      { x: s.x - r - gap, y: s.y, anchor: "end" },
      { x: s.x, y: s.y - r - gap - height * 0.35, anchor: "middle" },
      { x: s.x, y: s.y + r + gap + height * 0.35, anchor: "middle" },
      { x: s.x + r + gap, y: s.y - r * 0.7 - height * 0.4, anchor: "start" },
      { x: s.x - r - gap, y: s.y + r * 0.7 + height * 0.4, anchor: "end" },
    ];

    let chosen: LabelPlacement | null = null;
    for (const pos of tries) {
      const box = labelBox(pos.x, pos.y, width, height, pos.anchor);
      if (!placed.some((other) => boxesOverlap(box, other.box, pad))) {
        chosen = { province: s.province, ...pos, fontSize, selected: isSelected, box };
        break;
      }
    }

    if (!chosen && isSelected) {
      const pos = tries[0];
      chosen = {
        province: s.province,
        ...pos,
        fontSize,
        selected: true,
        box: labelBox(pos.x, pos.y, width, height, pos.anchor),
      };
    }

    if (chosen) placed.push(chosen);
  }

  return placed;
}

function labelBox(x: number, y: number, width: number, height: number, anchor: "start" | "end" | "middle"): LabelBox {
  const left = anchor === "start" ? x : anchor === "end" ? x - width : x - width / 2;
  return { left, right: left + width, top: y - height / 2, bottom: y + height / 2 };
}

function boxesOverlap(a: LabelBox, b: LabelBox, pad: number): boolean {
  return a.left - pad < b.right && a.right + pad > b.left && a.top - pad < b.bottom && a.bottom + pad > b.top;
}

export const NEAR_ME_MAX_DISTANCE_KM = 300;

export type NearestProvinceResult =
  | { kind: "found"; stat: ProvinceStat; distanceKm: number }
  | { kind: "outside_thailand"; nearest: ProvinceStat; distanceKm: number }
  | { kind: "empty" };

/** Finds the closest Province with Published Stories to a Fan's browser coordinates (never sent to the server). */
export function nearestProvince(
  location: { latitude: number; longitude: number },
  stats: readonly ProvinceStat[],
): NearestProvinceResult {
  if (stats.length === 0) return { kind: "empty" };

  let best = stats[0];
  let bestKm = Infinity;
  for (const stat of stats) {
    const [lon, lat] = PROVINCE_LOCATION[stat.province];
    const km = haversineKm(location.latitude, location.longitude, lat, lon);
    if (km < bestKm) {
      bestKm = km;
      best = stat;
    }
  }

  const distanceKm = Math.round(bestKm);
  if (bestKm > NEAR_ME_MAX_DISTANCE_KM) {
    return { kind: "outside_thailand", nearest: best, distanceKm };
  }
  return { kind: "found", stat: best, distanceKm };
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}
