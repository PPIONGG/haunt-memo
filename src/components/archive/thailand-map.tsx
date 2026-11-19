"use client";

import { useMemo, type KeyboardEvent } from "react";
import { MAP_HEIGHT, MAP_WIDTH, landDots, pinRadius, placeProvinceLabels, type ProvinceStat } from "@/domain/archive-map";
import type { Region } from "@/domain/province-geo";
import type { Province } from "@/domain/provinces";
import { cn } from "@/lib/utils";

export type MapMode = "count" | "scare";

type Props = {
  stats: ProvinceStat[];
  mode?: MapMode;
  /** Zoom to one Region's Provinces; others are hidden. */
  region?: Region | null;
  selected?: Province | null;
  onSelect?: (province: Province) => void;
  /** Which pins get a name next to them. */
  labels?: "none" | "selected" | "busiest";
  /** Distance between land dots, in map units (100 units = 1° of latitude). */
  dotSpacing?: number;
  /** Scales pins and labels; raise it for small maps so they stay legible. */
  pinScale?: number;
  className?: string;
};

const LOW = [88, 88, 96];
const HIGH = [240, 90, 74];

/** Grey for a Province whose Stories are mild on average, through to ember for the most frightening. */
export function scareColour(averageScare: number): string {
  const t = Math.min(1, Math.max(0, (averageScare - 2) / 2.5));
  const [r, g, b] = LOW.map((low, i) => Math.round(low + (HIGH[i] - low) * t));
  return `rgb(${r} ${g} ${b})`;
}

export function ThailandMap({
  stats,
  mode = "count",
  region = null,
  selected = null,
  onSelect,
  labels = "selected",
  dotSpacing = 14,
  pinScale = 1,
  className,
}: Props) {
  const dots = useMemo(() => landDots(dotSpacing).map(({ x, y }) => `M${x.toFixed(1)} ${y.toFixed(1)}h0`).join(""), [dotSpacing]);
  const visible = region ? stats.filter((s) => s.region === region) : stats;
  const viewBox = region ? regionViewBox(visible) : `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`;
  const zoom = region ? MAP_HEIGHT / Number(viewBox.split(" ")[3]) : 1;
  const scale = pinScale / Math.sqrt(zoom);
  const placedLabels = useMemo(
    () => placeProvinceLabels(visible, { selected, labels, scale }).toReversed(),
    [visible, selected, labels, scale],
  );

  // Draw small pins last so they stay clickable on top of big neighbours.
  const pins = [...visible].sort((a, b) => b.count - a.count);

  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMidYMid meet" className={cn("block h-full w-full", className)} role="group" aria-label="แผนที่เรื่องผีในประเทศไทย">
      <path d={dots} stroke="var(--dot)" strokeWidth={dotSpacing * 0.4} strokeLinecap="round" />
      {pins.map((s) => {
        const r = pinRadius(s.count, scale);
        const isSelected = s.province === selected;
        const fill = mode === "scare" ? scareColour(s.averageScare) : "var(--ember)";
        const select = onSelect ? () => onSelect(s.province) : undefined;
        return (
          <g
            key={s.province}
            role={select ? "button" : undefined}
            tabIndex={select ? 0 : undefined}
            aria-label={select ? `${s.province} ${s.count} เรื่อง น่ากลัวเฉลี่ย ${s.averageScare.toFixed(1)}` : undefined}
            aria-pressed={select ? isSelected : undefined}
            onClick={select}
            onKeyDown={select ? (e: KeyboardEvent) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), select()) : undefined}
            style={select ? { transformBox: "fill-box", transformOrigin: "center" } : undefined}
            className={cn(
              select &&
                "cursor-pointer outline-none transition-transform duration-200 ease-out hover:scale-110 [&:focus-visible>circle:first-child]:stroke-ring",
            )}
          >
            {isSelected && (
              <circle
                cx={s.x}
                cy={s.y}
                r={r + 5 * scale}
                fill="none"
                stroke="var(--ember)"
                strokeWidth={2.5 * scale}
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
                className="animate-hm-pin-pulse pointer-events-none"
              />
            )}
            <circle
              cx={s.x}
              cy={s.y}
              r={r + 7 * scale}
              fill={isSelected ? "color-mix(in srgb, var(--ember) 16%, transparent)" : "transparent"}
              stroke={isSelected ? "var(--foreground)" : "none"}
              strokeWidth={3 * scale}
              className="transition-[fill,stroke] duration-200"
            />
            <circle
              cx={s.x}
              cy={s.y}
              r={r}
              fill={fill}
              stroke="var(--background)"
              strokeWidth={3 * scale}
              className="transition-[fill] duration-300 ease-out"
            />
            {/* วงใสสำหรับนิ้ว: จุดที่เล็กที่สุดกว้าง 23px ไม่ถึง 24px ตาม WCAG 2.5.8 ขยายเฉพาะพื้นที่กด
                วางไว้ท้ายสุดเพื่อให้ circle:first-child (วงโฟกัส) ยังเป็นวงเดิม */}
            {select && <circle cx={s.x} cy={s.y} r={r + 11 * scale} fill="transparent" />}
            {s.count >= 5 && (
              <text x={s.x} y={s.y} dy="0.35em" textAnchor="middle" fontSize={20 * scale} fontWeight={500} fill="#1a0806" className="pointer-events-none">
                {s.count}
              </text>
            )}
          </g>
        );
      })}
      {placedLabels.map((label) => (
        <text
          key={label.province}
          x={label.x}
          y={label.y}
          dy="0.35em"
          textAnchor={label.anchor}
          fontSize={label.fontSize}
          fontWeight={label.selected ? 500 : 400}
          fill={label.selected ? "var(--foreground)" : "var(--muted-foreground)"}
          stroke="var(--background)"
          strokeWidth={6 * scale}
          paintOrder="stroke"
          className="pointer-events-none"
        >
          {label.province}
        </text>
      ))}
    </svg>
  );
}

function regionViewBox(stats: ProvinceStat[]): string {
  if (stats.length === 0) return `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`;
  const pad = 120;
  const xs = stats.map((s) => s.x);
  const ys = stats.map((s) => s.y);
  let [x0, x1, y0, y1] = [Math.min(...xs) - pad, Math.max(...xs) + pad, Math.min(...ys) - pad, Math.max(...ys) + pad];
  // Keep at least a third of the country in view so a single pin doesn't fill the screen.
  const minW = MAP_WIDTH / 2;
  const minH = MAP_HEIGHT / 3;
  if (x1 - x0 < minW) [x0, x1] = [(x0 + x1 - minW) / 2, (x0 + x1 + minW) / 2];
  if (y1 - y0 < minH) [y0, y1] = [(y0 + y1 - minH) / 2, (y0 + y1 + minH) / 2];
  return `${x0.toFixed(0)} ${y0.toFixed(0)} ${(x1 - x0).toFixed(0)} ${(y1 - y0).toFixed(0)}`;
}
