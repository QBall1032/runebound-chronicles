import React, { useId } from "react";
import type { Rune } from "../engine/types";
import { getAlignmentStyle, getCanonicalKey } from "../engine/runeEngine";

function fnv1a(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createPrng(seed: string): () => number {
  let state = fnv1a(seed) || 1;
  return () => {
    state = (Math.imul(1664525, state) + 0x3c6ef35f) >>> 0;
    return state / 4294967296;
  };
}

function polygonPoints(
  sides: number,
  radius: number,
  cx = 50,
  cy = 50,
  startDeg = -90
): string {
  const pts: string[] = [];
  for (let i = 0; i < sides; i++) {
    const rad = ((startDeg + (i * 360) / sides) * Math.PI) / 180;
    const x = cx + radius * Math.cos(rad);
    const y = cy + radius * Math.sin(rad);
    pts.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return pts.join(" ");
}

interface RuneGlyphProps {
  rune: Pick<Rune, "name" | "rank" | "perfection" | "alignments" | "isKeystone" | "badge">;
  size?: number;
  className?: string;
}

export const RuneGlyph: React.FC<RuneGlyphProps> = ({
  rune,
  size = 52,
  className = "",
}) => {
  const uid = useId().replace(/:/g, "");
  const primaryStyle = getAlignmentStyle(rune.alignments[0]);
  const secondaryStyle = getAlignmentStyle(rune.alignments[1] ?? rune.alignments[0]);

  const seed = `${getCanonicalKey(rune)}-r${rune.rank}-p${rune.perfection}-${rune.alignments.join("-")}`;
  const rand = createPrng(seed);

  const isFlawlessR2Plus = rune.rank >= 2 && rune.perfection >= 100;
  const isKeystone = rune.rank >= 2 && rune.isKeystone;
  const isCracked = rune.rank >= 2 && (rune.perfection < 60 || rune.badge === "Cracked");

  const primaryColor = isFlawlessR2Plus ? "#f5c86b" : primaryStyle.color;
  const secondaryColor =
    rune.alignments.length > 1
      ? secondaryStyle.color
      : isFlawlessR2Plus
        ? primaryStyle.color
        : "#d9a74a";

  const sides =
    rune.rank === 1 ? 4 : rune.rank === 2 ? 6 : rune.rank === 3 ? 7 : rune.rank >= 7 ? 9 : 7;
  const rayCount = Math.min(8, 3 + Math.floor(rand() * 4) + (rune.rank >= 4 ? 2 : 0));
  const innerRadius = 15 + Math.floor(rand() * 8);
  const rotation = Math.floor(rand() * 36) * 5;

  const rays: { x1: number; y1: number; x2: number; y2: number }[] = [];
  for (let i = 0; i < rayCount; i++) {
    const rad = ((rotation + (i * 360) / rayCount) * Math.PI) / 180;
    const r0 = i % 2 === 0 ? 7 : innerRadius * 0.65;
    const r1 = i % 2 === 0 ? 31 : 25;
    rays.push({
      x1: 50 + r0 * Math.cos(rad),
      y1: 50 + r0 * Math.sin(rad),
      x2: 50 + r1 * Math.cos(rad),
      y2: 50 + r1 * Math.sin(rad),
    });
  }

  const innerSides = 3 + (fnv1a(seed) % 4);
  const innerPts: string[] = [];
  for (let i = 0; i < innerSides; i++) {
    const rad = ((rotation - 90 + (i * 360) / innerSides) * Math.PI) / 180;
    const r = i % 2 === 0 ? 22 : 12;
    innerPts.push(`${(50 + r * Math.cos(rad)).toFixed(2)},${(50 + r * Math.sin(rad)).toFixed(2)}`);
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`shrink-0 select-none ${className}`}
      aria-label={`${rune.name} Rank ${rune.rank} glyph`}
    >
      <defs>
        <radialGradient id={`glow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop
            offset="0%"
            stopColor={primaryColor}
            stopOpacity={isFlawlessR2Plus ? 0.38 : 0.24}
          />
          <stop offset="62%" stopColor={secondaryColor} stopOpacity={0.08} />
          <stop offset="100%" stopColor="#0b0d14" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`stroke-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={primaryColor} />
          <stop offset="100%" stopColor={secondaryColor} />
        </linearGradient>
      </defs>

      <circle cx="50" cy="50" r="47" fill={`url(#glow-${uid})`} />

      <circle
        cx="50"
        cy="50"
        r="43"
        fill="rgba(11, 13, 20, 0.78)"
        stroke={isFlawlessR2Plus ? "#f5c86b" : primaryColor}
        strokeWidth={isFlawlessR2Plus ? 1.85 : 1.35}
        strokeOpacity={0.88}
        strokeDasharray={isCracked ? "14 3 6 3" : undefined}
      />

      {rune.rank >= 2 && (
        <circle
          cx="50"
          cy="50"
          r="38"
          fill="none"
          stroke={secondaryColor}
          strokeWidth={0.95}
          strokeOpacity={0.55}
          strokeDasharray={rune.rank >= 4 ? "2 3" : undefined}
        />
      )}

      <polygon
        points={polygonPoints(sides, 34, 50, 50, -90)}
        fill="none"
        stroke={`url(#stroke-${uid})`}
        strokeWidth={rune.rank >= 4 ? 1.55 : 1.2}
        strokeOpacity={0.88}
      />

      {rune.rank >= 4 && (
        <polygon
          points={polygonPoints(sides, 30, 50, 50, -90 + 180 / sides)}
          fill="none"
          stroke={isFlawlessR2Plus ? "#f5c86b" : primaryColor}
          strokeWidth={1}
          strokeOpacity={0.62}
        />
      )}

      {rays.map((ray, i) => (
        <line
          key={i}
          x1={ray.x1}
          y1={ray.y1}
          x2={ray.x2}
          y2={ray.y2}
          stroke={i % 2 === 0 ? primaryColor : secondaryColor}
          strokeWidth={1.35}
          strokeLinecap="round"
          strokeOpacity={0.9}
        />
      ))}

      <polygon
        points={innerPts.join(" ")}
        fill={primaryColor}
        fillOpacity={0.14}
        stroke={primaryColor}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />

      <circle
        cx="50"
        cy="50"
        r={rune.rank >= 4 ? 5.2 : 3.8}
        fill={isFlawlessR2Plus ? "#fef08a" : primaryColor}
        fillOpacity={0.94}
      />

      <circle
        cx="50"
        cy="50"
        r={rune.rank >= 4 ? 10 : 8}
        fill="none"
        stroke={secondaryColor}
        strokeWidth={0.9}
        strokeOpacity={0.72}
      />

      {/* Radiant 4-point diamond accents for 100% Flawless Rank 2+ runes */}
      {isFlawlessR2Plus && (
        <g fill="#fef08a" opacity={0.92}>
          <polygon points="50,6 52.5,10 50,14 47.5,10" />
          <polygon points="94,50 90,52.5 86,50 90,47.5" />
          <polygon points="50,94 52.5,90 50,86 47.5,90" />
          <polygon points="6,50 10,52.5 14,50 10,47.5" />
        </g>
      )}

      {/* Golden Keystone Halo (Rank 2+ Keystone ONLY) */}
      {isKeystone && (
        <g>
          <polygon
            points="50,2 55,9 50,16 45,9"
            fill="#f5c86b"
            stroke="#0b0d14"
            strokeWidth={0.9}
          />
          <circle
            cx="50"
            cy="50"
            r="46.5"
            fill="none"
            stroke="#f5c86b"
            strokeWidth={1}
            strokeOpacity={0.62}
            strokeDasharray="3 5"
          />
        </g>
      )}

      {/* Fractured cracks for degraded Rank 2+ runes */}
      {isCracked && (
        <path
          d="M 18 24 L 34 39 L 29 49 L 44 62 M 78 26 L 64 41 L 70 53 L 57 67"
          fill="none"
          stroke="#f43f5e"
          strokeWidth={1.55}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity={0.85}
        />
      )}
    </svg>
  );
};
