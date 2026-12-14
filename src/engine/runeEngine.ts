import type { Rune } from "./types";
import {
  ARCHIVE_RUNES,
  CANONICAL_RECIPES,
  OVERREACH_RULES,
  RANK_POWER_CEILINGS,
  type CanonicalRecipe,
} from "../data/crucibleCatalog";

export interface AlignmentStyle {
  id: string;
  label: string;
  color: string;
  glowRgba: string;
  badgeBg: string;
  borderColor: string;
}

export const ALIGNMENT_PALETTE: Record<string, AlignmentStyle> = {
  Flame: {
    id: "Flame",
    label: "Flame",
    color: "#fb923c",
    glowRgba: "rgba(251, 146, 60, 0.42)",
    badgeBg: "rgba(251, 146, 60, 0.14)",
    borderColor: "rgba(251, 146, 60, 0.45)",
  },
  Gale: {
    id: "Gale",
    label: "Gale",
    color: "#2dd4bf",
    glowRgba: "rgba(45, 212, 191, 0.38)",
    badgeBg: "rgba(45, 212, 191, 0.13)",
    borderColor: "rgba(45, 212, 191, 0.42)",
  },
  Frost: {
    id: "Frost",
    label: "Frost",
    color: "#38bdf8",
    glowRgba: "rgba(56, 189, 248, 0.4)",
    badgeBg: "rgba(56, 189, 248, 0.13)",
    borderColor: "rgba(56, 189, 248, 0.45)",
  },
  Earth: {
    id: "Earth",
    label: "Earth",
    color: "#d97706",
    glowRgba: "rgba(217, 119, 6, 0.4)",
    badgeBg: "rgba(217, 119, 6, 0.14)",
    borderColor: "rgba(217, 119, 6, 0.45)",
  },
  Storm: {
    id: "Storm",
    label: "Storm",
    color: "#60a5fa",
    glowRgba: "rgba(96, 165, 250, 0.42)",
    badgeBg: "rgba(96, 165, 250, 0.14)",
    borderColor: "rgba(96, 165, 250, 0.45)",
  },
  Shadow: {
    id: "Shadow",
    label: "Shadow",
    color: "#94a3b8",
    glowRgba: "rgba(148, 163, 184, 0.35)",
    badgeBg: "rgba(148, 163, 184, 0.14)",
    borderColor: "rgba(148, 163, 184, 0.4)",
  },
  Light: {
    id: "Light",
    label: "Light",
    color: "#fde047",
    glowRgba: "rgba(253, 224, 71, 0.42)",
    badgeBg: "rgba(253, 224, 71, 0.14)",
    borderColor: "rgba(253, 224, 71, 0.45)",
  },
  Force: {
    id: "Force",
    label: "Force",
    color: "#f59e0b",
    glowRgba: "rgba(245, 158, 11, 0.42)",
    badgeBg: "rgba(245, 158, 11, 0.14)",
    borderColor: "rgba(245, 158, 11, 0.48)",
  },
  Spatial: {
    id: "Spatial",
    label: "Spatial",
    color: "#22d3ee",
    glowRgba: "rgba(34, 211, 238, 0.38)",
    badgeBg: "rgba(34, 211, 238, 0.13)",
    borderColor: "rgba(34, 211, 238, 0.44)",
  },
  Vitality: {
    id: "Vitality",
    label: "Vitality",
    color: "#34d399",
    glowRgba: "rgba(52, 211, 153, 0.38)",
    badgeBg: "rgba(52, 211, 153, 0.13)",
    borderColor: "rgba(52, 211, 153, 0.44)",
  },
  Mind: {
    id: "Mind",
    label: "Mind",
    color: "#e2e8f0",
    glowRgba: "rgba(226, 232, 240, 0.35)",
    badgeBg: "rgba(226, 232, 240, 0.13)",
    borderColor: "rgba(226, 232, 240, 0.38)",
  },
  Order: {
    id: "Order",
    label: "Order",
    color: "#eab308",
    glowRgba: "rgba(234, 179, 8, 0.42)",
    badgeBg: "rgba(234, 179, 8, 0.15)",
    borderColor: "rgba(234, 179, 8, 0.5)",
  },
  Chaos: {
    id: "Chaos",
    label: "Chaos",
    color: "#f43f5e",
    glowRgba: "rgba(244, 63, 94, 0.42)",
    badgeBg: "rgba(244, 63, 94, 0.15)",
    borderColor: "rgba(244, 63, 94, 0.48)",
  },
};

const ALIGNMENT_ALIASES: Record<string, string> = {
  fire: "Flame",
  flame: "Flame",
  ash: "Flame",
  heat: "Flame",
  wind: "Gale",
  gale: "Gale",
  air: "Gale",
  ice: "Frost",
  frost: "Frost",
  water: "Frost",
  stone: "Earth",
  earth: "Earth",
  rock: "Earth",
  metal: "Earth",
  lightning: "Storm",
  storm: "Storm",
  thunder: "Storm",
  shadow: "Shadow",
  dark: "Shadow",
  light: "Light",
  radiance: "Light",
  force: "Force",
  vibration: "Force",
  kinetic: "Force",
  spatial: "Spatial",
  space: "Spatial",
  shift: "Spatial",
  vitality: "Vitality",
  life: "Vitality",
  plant: "Vitality",
  mind: "Mind",
  mental: "Mind",
  order: "Order",
  chaos: "Chaos",
};

export function resolveAlignmentKey(raw: string): string {
  const cleaned = raw.trim();
  if (ALIGNMENT_PALETTE[cleaned]) return cleaned;
  return ALIGNMENT_ALIASES[cleaned.toLowerCase()] ?? "Force";
}

export function getAlignmentStyle(raw?: string): AlignmentStyle {
  const key = resolveAlignmentKey(raw ?? "Force");
  return ALIGNMENT_PALETTE[key] ?? ALIGNMENT_PALETTE.Force;
}

export function slugifyRuneName(name: string): string {
  return name
    .toLowerCase()
    .replace(/^(cracked|unstable|overstrained)\s+/i, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function getCanonicalKey(rune: Pick<Rune, "name" | "alignments">): string {
  const slug = slugifyRuneName(rune.name);
  if (slug === "stone") return "earth";
  if (slug) return slug;
  const primary = (rune.alignments[0] ?? "force").toLowerCase();
  return primary === "stone" ? "earth" : primary;
}

/**
 * Mandatory Canon Fix:
 * - Every Rank 1 rune is strictly locked to perfection: 100, badge: "Flawless", isKeystone: false.
 * - Rank 2+ runes compute badge from perfection (100 = Flawless, >=65 = Stable, <65 = Cracked).
 */
export function normalizeRuneCanon(rune: Rune): Rune {
  const rank = Math.max(1, Math.min(10, Math.round(rune.rank || 1)));
  if (rank === 1) {
    return {
      ...rune,
      rank: 1,
      perfection: 100,
      isKeystone: false,
      badge: "Flawless",
      alignments: rune.alignments.length > 0 ? rune.alignments : ["Force"],
    };
  }
  const perfection = Math.max(15, Math.min(100, Math.round(rune.perfection ?? 80)));
  const badge: Rune["badge"] =
    perfection >= 100 ? "Flawless" : perfection >= 65 ? "Stable" : "Cracked";
  return {
    ...rune,
    rank,
    perfection,
    badge,
    isKeystone: Boolean(rune.isKeystone),
    alignments: rune.alignments.length > 0 ? rune.alignments : ["Force"],
  };
}

export function createFlawlessRank1Rune(alignmentOrName: string, suffix?: string): Rune {
  const cleanName = alignmentOrName.trim();
  const displayName = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
  const key = slugifyRuneName(displayName);
  const archiveMatch = ARCHIVE_RUNES.find(
    (r) =>
      r.rank === 1 &&
      (r.canonicalKey === key ||
        (key === "stone" && r.canonicalKey === "earth") ||
        r.name.toLowerCase() === displayName.toLowerCase())
  );

  return normalizeRuneCanon({
    id: `rune_${key || "force"}_${Date.now()}_${suffix ?? Math.floor(Math.random() * 10000)}`,
    name: displayName,
    rank: 1,
    perfection: 100,
    alignments: [displayName],
    isKeystone: false,
    badge: "Flawless",
    description:
      archiveMatch?.description ??
      `Foundational Rank 1 ${displayName} rune — 100% Flawless base matrix ready for attunement or sevenfold ascension.`,
  });
}

export function getHighestSoulRank(soulSpace: Rune[]): number {
  if (soulSpace.length === 0) return 1;
  return Math.max(1, ...soulSpace.map((r) => r.rank));
}

export function getSoulSpaceCapacity(soulSpace: Rune[]): {
  highestRank: number;
  countAtHighestRank: number;
  cap: number;
  isFull: boolean;
} {
  const highestRank = getHighestSoulRank(soulSpace);
  const countAtHighestRank = soulSpace.filter((r) => r.rank === highestRank).length;
  return {
    highestRank,
    countAtHighestRank,
    cap: 7,
    isFull: countAtHighestRank >= 7,
  };
}

/**
 * Enforces all Soul Space canon invariants:
 * - No Rank 1 Keystone (keystoneRuneId must be null if highestSoulRank === 1 or no R2+ Keystone exists)
 * - Every Rank 1 rune locked to 100% Flawless
 * - Strict cap of 7 runes at highestSoulRank
 */
export function enforceSoulSpaceCanon(
  rawSoulSpace: Rune[],
  currentKeystoneId: string | null
): {
  soulSpace: Rune[];
  highestSoulRank: number;
  keystoneRuneId: string | null;
} {
  const normalized = rawSoulSpace.map(normalizeRuneCanon);
  const highestSoulRank = getHighestSoulRank(normalized);

  // Enforce max 7 runes per rank tier
  const perRankCounts = new Map<number, number>();
  const capped: Rune[] = [];
  for (const rune of normalized) {
    const count = perRankCounts.get(rune.rank) ?? 0;
    if (count < 7) {
      capped.push(rune);
      perRankCounts.set(rune.rank, count + 1);
    }
  }

  // Strictly forbid Keystone at Rank 1
  if (highestSoulRank <= 1) {
    return {
      soulSpace: capped.map((r) => ({ ...r, isKeystone: false })),
      highestSoulRank: 1,
      keystoneRuneId: null,
    };
  }

  // Identify valid Rank 2+ Keystone
  const existingKeystone =
    capped.find((r) => r.rank >= 2 && r.id === currentKeystoneId) ??
    capped.find((r) => r.rank >= 2 && r.isKeystone) ??
    null;

  const finalKeystoneId = existingKeystone ? existingKeystone.id : null;
  return {
    soulSpace: capped.map((r) => ({
      ...r,
      isKeystone: finalKeystoneId !== null && r.id === finalKeystoneId && r.rank >= 2,
    })),
    highestSoulRank,
    keystoneRuneId: finalKeystoneId,
  };
}

export function canAttuneRune(
  soulSpace: Rune[],
  rune: Rune,
  consumedIds: string[] = []
): { allowed: boolean; reason?: string } {
  const remaining =
    consumedIds.length > 0
      ? soulSpace.filter((r) => !consumedIds.includes(r.id))
      : soulSpace;
  const highestRank = getHighestSoulRank(remaining);
  const countAtRank = remaining.filter((r) => r.rank === rune.rank).length;

  if (rune.rank > highestRank) {
    return { allowed: true };
  }
  if (rune.rank === highestRank && countAtRank >= 7) {
    return {
      allowed: false,
      reason: `Soul Space is full at Rank ${highestRank} (7/7). Ascend 7 runes or extract one first.`,
    };
  }
  if (countAtRank >= 7) {
    return {
      allowed: false,
      reason: `Rank ${rune.rank} capacity is already at 7/7.`,
    };
  }
  return { allowed: true };
}

export interface OverreachCheck {
  detected: boolean;
  terms: string[];
  penalty: number;
  maxSeverity: "siege" | "mythic" | "cosmic" | null;
}

export function detectOverreach(intent: string, outputRank: number): OverreachCheck {
  const trimmed = intent.trim();
  if (!trimmed) {
    return { detected: false, terms: [], penalty: 0, maxSeverity: null };
  }
  const terms: string[] = [];
  let penalty = 0;
  let maxSeverity: OverreachCheck["maxSeverity"] = null;

  for (const rule of OVERREACH_RULES) {
    if (outputRank < rule.minRankRequired && rule.pattern.test(trimmed)) {
      terms.push(rule.label);
      const rankGap = rule.minRankRequired - outputRank;
      if (rule.severity === "cosmic") {
        penalty = Math.max(penalty, Math.min(58, 38 + rankGap * 3));
        maxSeverity = "cosmic";
      } else if (rule.severity === "mythic") {
        penalty = Math.max(penalty, Math.min(44, 24 + rankGap * 4));
        if (maxSeverity !== "cosmic") maxSeverity = "mythic";
      } else {
        penalty = Math.max(penalty, Math.min(34, 18 + rankGap * 4));
        if (!maxSeverity) maxSeverity = "siege";
      }
    }
  }
  return {
    detected: terms.length > 0,
    terms,
    penalty,
    maxSeverity,
  };
}

export type SynthesisMode = "insufficient" | "compound" | "ascension";

export function getSynthesisMode(runes: Rune[]): SynthesisMode {
  if (runes.length === 7) {
    const firstRank = runes[0].rank;
    const sameRank = runes.every((r) => r.rank === firstRank);
    return sameRank ? "ascension" : "compound";
  }
  if (runes.length >= 2 && runes.length <= 6) {
    return "compound";
  }
  return "insufficient";
}

export function getOutputRank(runes: Rune[], mode: SynthesisMode): number {
  if (runes.length === 0) return 1;
  if (mode === "ascension") {
    const avgRank = runes.reduce((sum, r) => sum + r.rank, 0) / runes.length;
    return Math.min(10, Math.max(2, Math.floor(avgRank) + 1));
  }
  return Math.min(10, Math.max(1, ...runes.map((r) => r.rank)));
}

export function getUniqueCanonicalAlignments(runes: Rune[]): string[] {
  const set = new Set<string>();
  for (const rune of runes) {
    for (const a of rune.alignments) {
      set.add(resolveAlignmentKey(a));
    }
  }
  return Array.from(set);
}

const VAGUE_PATTERNS = [
  /^(just\s+)?(do|make|be|get|give|create|forge)\s+(me\s+)?(a\s+|an\s+|some\s+)?(something|anything|stuff|cool|strong|good|powerful|magic|spell|rune|win|nice|op|awesome)(\s+(cool|strong|good|powerful|magic|spell|rune|nice|op|awesome|stuff))*$/i,
  /^(idk|test|testing|whatever|anything|nothing|power|strong|magic|op|god|best|win|random|cool|good|stronger)$/i,
];

const CONTRADICTION_PAIRS: [RegExp, RegExp][] = [
  [/\b(freeze|frozen|ice|frost|chill|cold)\b/i, /\b(burn|inferno|blaze|flame|scorch|molten)\b/i],
  [/\b(silent|quiet|stealth|conceal|invisible)\b/i, /\b(deafening|roar|thunder|blinding|flash)\b/i],
  [/\b(heal|mend|nourish|preserve|protect)\b/i, /\b(rot|decay|corrode|poison|annihilate)\b/i],
  [/\b(order|discipline|rigid|stasis)\b/i, /\b(chaos|wild|erratic|uncontrolled|pandemonium)\b/i],
];

export function evaluateIntent(
  intent: string,
  runes: Rune[]
): { quality: "sharp" | "moderate" | "vague" | "contradictory"; delta: number; reason: string } {
  const trimmed = intent.trim();
  if (!trimmed || trimmed.length < 8) {
    return {
      quality: "vague",
      delta: -28,
      reason: "Intent is absent or too brief to anchor the convergence.",
    };
  }
  if (VAGUE_PATTERNS.some((p) => p.test(trimmed))) {
    return {
      quality: "vague",
      delta: -26,
      reason: "Intent is overly vague and lacks concrete magical direction.",
    };
  }
  for (const [left, right] of CONTRADICTION_PAIRS) {
    if (left.test(trimmed) && right.test(trimmed)) {
      return {
        quality: "contradictory",
        delta: -30,
        reason: "Intent contains directly contradictory vectors, straining the matrix.",
      };
    }
  }

  const words = trimmed.split(/\s+/).filter((w) => w.length >= 3);
  const lower = trimmed.toLowerCase();
  const alignmentHits = runes.reduce((count, rune) => {
    const key = getCanonicalKey(rune);
    const tokens = [
      key.replace(/-/g, " "),
      ...key.split("-"),
      ...rune.alignments.map((a) => a.toLowerCase()),
      ...rune.alignments.map((a) => resolveAlignmentKey(a).toLowerCase()),
    ];
    return count + (tokens.some((tok) => tok.length >= 3 && lower.includes(tok)) ? 1 : 0);
  }, 0);

  if (words.length >= 5 && (alignmentHits >= 1 || trimmed.length >= 28)) {
    return {
      quality: "sharp",
      delta: 14,
      reason: "Crisp, conceptually aligned Intent focuses the convergence cleanly.",
    };
  }
  if (words.length >= 3) {
    return {
      quality: "moderate",
      delta: 4,
      reason: "Serviceable Intent — sharper elemental focus can elevate perfection further.",
    };
  }
  return {
    quality: "vague",
    delta: -22,
    reason: "Intent lacks specificity; matrix cohesion wavers during convergence.",
  };
}

export function matchCanonicalRecipe(
  runes: Rune[],
  outputRank: number,
  intent: string
): CanonicalRecipe | undefined {
  if (runes.length !== 7) return undefined;
  const counts: Record<string, number> = {};
  for (const r of runes) {
    const k = getCanonicalKey(r);
    counts[k] = (counts[k] ?? 0) + 1;
  }

  const matches = CANONICAL_RECIPES.filter((recipe) => {
    if (recipe.outputRank !== outputRank) return false;
    const rKeys = Object.keys(recipe.ingredients);
    const cKeys = Object.keys(counts);
    return (
      rKeys.length === cKeys.length && rKeys.every((k) => counts[k] === recipe.ingredients[k])
    );
  });

  if (matches.length === 0) return undefined;
  if (matches.length === 1) return matches[0];

  const lower = intent.toLowerCase();
  let best = matches[0];
  let bestHits = -1;
  for (const m of matches) {
    const hits = (m.intentKeywords ?? []).reduce(
      (sum, kw) => sum + (lower.includes(kw) ? 1 : 0),
      0
    );
    if (hits > bestHits) {
      bestHits = hits;
      best = m;
    }
  }
  return best;
}

export interface SynthesisBreakdown {
  mode: SynthesisMode;
  outputRank: number;
  score: number;
  uniqueAlignments: string[];
  averageInputPurity: number;
  orderChaosClash: boolean;
  overreachDetected: boolean;
  overreachTerms: string[];
  isFlawless: boolean;
  flawedPrefix?: "Overstrained" | "Unstable" | "Cracked";
  matchedRecipe?: CanonicalRecipe;
  synergyLabel: string;
  synergyTone: "flawless" | "good" | "warn" | "danger";
  reasons: string[];
}

export function evaluateSynthesisPreview(
  runes: Rune[],
  intent: string
): SynthesisBreakdown {
  const mode = getSynthesisMode(runes);
  const outputRank = getOutputRank(runes, mode);
  const uniqueAlignments = getUniqueCanonicalAlignments(runes);
  const orderChaosClash =
    uniqueAlignments.includes("Order") && uniqueAlignments.includes("Chaos");
  const averageInputPurity =
    runes.length > 0
      ? Math.round(runes.reduce((sum, r) => sum + r.perfection, 0) / runes.length)
      : 100;

  const matchedRecipe = matchCanonicalRecipe(runes, outputRank, intent);
  const reasons: string[] = [];

  if (mode === "insufficient") {
    return {
      mode,
      outputRank,
      score: 0,
      uniqueAlignments,
      averageInputPurity,
      orderChaosClash,
      overreachDetected: false,
      overreachTerms: [],
      isFlawless: false,
      synergyLabel: "Load 2–6 runes (Compound) or 7 same-rank runes (Ascension)",
      synergyTone: "warn",
      reasons: ["Place at least 2 runes on the heptagonal ring to preview convergence."],
    };
  }

  const baseScore = mode === "ascension" ? 76 : 68;
  let synergyDelta = 0;

  if (orderChaosClash) {
    synergyDelta = -32;
    reasons.push("Order & Chaos clash tears at matrix stability (-32%).");
  } else if (matchedRecipe?.canonicalSynergyOverride) {
    synergyDelta = 12;
    reasons.push(`Canonical convergence harmonizes ${uniqueAlignments.length} alignments (+12%).`);
  } else if (uniqueAlignments.length <= 2) {
    synergyDelta = 12;
    reasons.push(`Tight alignment unity (${uniqueAlignments.length}) strengthens resonance (+12%).`);
  } else if (uniqueAlignments.length === 3) {
    synergyDelta = 8;
    reasons.push("Balanced tri-alignment synergy supports clean convergence (+8%).");
  } else if (uniqueAlignments.length === 4) {
    synergyDelta = -8;
    reasons.push("Four distinct alignments introduce conceptual drag (-8%).");
  } else {
    synergyDelta = -18 - (uniqueAlignments.length - 5) * 5;
    reasons.push(`Fragmented matrix (${uniqueAlignments.length} alignments) dilutes cohesion (${synergyDelta}%).`);
  }

  let purityDelta = 0;
  if (averageInputPurity >= 95) {
    purityDelta = 8;
    reasons.push(`Flawless input purity (${averageInputPurity}% avg) elevates output (+8%).`);
  } else if (averageInputPurity >= 80) {
    purityDelta = 2;
    reasons.push(`Solid input purity (${averageInputPurity}% avg) sustains resonance (+2%).`);
  } else if (averageInputPurity >= 65) {
    purityDelta = -10;
    reasons.push(`Sub-optimal inputs (${averageInputPurity}% avg) cap efficiency (-10%).`);
  } else {
    purityDelta = -18;
    reasons.push(`Fractured inputs (${averageInputPurity}% avg) destabilize convergence (-18%).`);
  }

  const intentEval = evaluateIntent(intent, runes);
  reasons.push(intentEval.reason);

  const overreach = detectOverreach(intent, outputRank);
  if (overreach.detected) {
    const ceiling = RANK_POWER_CEILINGS[outputRank];
    reasons.push(
      `Conceptual Overreach at Rank ${outputRank} (${ceiling?.tierName ?? "Tier"}): ${overreach.terms.join(", ")} (-${overreach.penalty}%).`
    );
  }

  let rawScore = baseScore + synergyDelta + purityDelta + intentEval.delta - overreach.penalty;
  const tightSynergy =
    (uniqueAlignments.length <= 3 || Boolean(matchedRecipe?.canonicalSynergyOverride)) &&
    !orderChaosClash;

  const isFlawlessEligible =
    outputRank >= 2 &&
    tightSynergy &&
    averageInputPurity >= 95 &&
    !overreach.detected &&
    intentEval.quality === "sharp" &&
    matchedRecipe?.canonicalMaxPerfection === undefined;

  if (isFlawlessEligible) {
    rawScore = 100;
    reasons.push("100% Flawless Convergence achieved — tight synergy, pure inputs, and focused Intent.");
  } else {
    rawScore = Math.min(96, rawScore);
  }

  if (matchedRecipe?.canonicalMaxPerfection !== undefined) {
    rawScore = Math.min(rawScore, matchedRecipe.canonicalMaxPerfection);
    reasons.push(matchedRecipe.canonicalNote);
  }

  if (overreach.detected) {
    rawScore = Math.min(rawScore, 48);
  } else if (orderChaosClash) {
    rawScore = Math.min(rawScore, 56);
  } else if (intentEval.quality === "vague" || intentEval.quality === "contradictory") {
    rawScore = Math.min(rawScore, 58);
  }

  const score =
    outputRank === 1 ? 100 : Math.max(15, Math.min(100, Math.round(rawScore)));
  const isFlawless = outputRank === 1 ? true : score === 100 && isFlawlessEligible;
  const flawedPrefix: SynthesisBreakdown["flawedPrefix"] = overreach.detected
    ? "Overstrained"
    : score <= 60
      ? orderChaosClash || intentEval.quality === "contradictory"
        ? "Unstable"
        : "Cracked"
      : undefined;

  let synergyLabel = "Balanced Synergy";
  let synergyTone: SynthesisBreakdown["synergyTone"] = "good";
  if (overreach.detected) {
    synergyLabel = `Overreach Warning — Exceeds Rank ${outputRank} Ceiling`;
    synergyTone = "danger";
  } else if (orderChaosClash) {
    synergyLabel = "Order/Chaos Clash — Severe Instability";
    synergyTone = "danger";
  } else if (isFlawless) {
    synergyLabel = "100% Flawless Synergy";
    synergyTone = "flawless";
  } else if (uniqueAlignments.length >= 4) {
    synergyLabel = `${uniqueAlignments.length} Alignments — Mild Friction`;
    synergyTone = "warn";
  } else if (intentEval.quality !== "sharp") {
    synergyLabel = "Tight Synergy — Sharpen Intent for 100% Flawless";
    synergyTone = "good";
  }

  return {
    mode,
    outputRank,
    score,
    uniqueAlignments,
    averageInputPurity,
    orderChaosClash,
    overreachDetected: overreach.detected,
    overreachTerms: overreach.terms,
    isFlawless,
    flawedPrefix,
    matchedRecipe,
    synergyLabel,
    synergyTone,
    reasons,
  };
}

const OFFLINE_ADJECTIVES: Record<string, string[]> = {
  Flame: ["Cinder", "Ember", "Searing", "Pyric"],
  Gale: ["Howling", "Shearing", "Tempest", "Zephyr"],
  Frost: ["Rime", "Glacial", "Crystalline", "Hoarfrost"],
  Earth: ["Bedrock", "Seismic", "Granite", "Telluric"],
  Storm: ["Voltaic", "Crackling", "Fulminant", "Thunder"],
  Shadow: ["Umbral", "Shrouded", "Dusk", "Gloom"],
  Light: ["Luminous", "Silvered", "Radiant", "Gleaming"],
  Force: ["Resonant", "Kinetic", "Harmonic", "Concussive"],
  Spatial: ["Warped", "Folded", "Rift", "Shifting"],
  Vitality: ["Verdant", "Thorned", "Sanguine", "Blooming"],
  Mind: ["Lucid", "Psychic", "Mnemonic", "Astral"],
  Order: ["Aegis", "Structured", "Tempered", "Warded"],
  Chaos: ["Frenzied", "Volatile", "Untamed", "Ravenous"],
};

const OFFLINE_NOUNS: Record<string, string[]> = {
  Flame: ["Lance", "Plume", "Crucible", "Flare"],
  Gale: ["Vortex", "Draft", "Cyclone", "Edge"],
  Frost: ["Spire", "Shroud", "Blizzard", "Mirror"],
  Earth: ["Bastion", "Quake", "Monolith", "Fissure"],
  Storm: ["Arc", "Squall", "Bolt", "Tempest"],
  Shadow: ["Veil", "Night", "Silhouette", "Eclipse"],
  Light: ["Beacon", "Halo", "Prism", "Gleam"],
  Force: ["Pulse", "Shockwave", "Impact", "Resonance"],
  Spatial: ["Anchor", "Step", "Expanse", "Fold"],
  Vitality: ["Canopy", "Bramble", "Bloom", "Vein"],
  Mind: ["Citadel", "Focus", "Mandate", "Echo"],
  Order: ["Ward", "Seal", "Bulwark", "Lattice"],
  Chaos: ["Maelstrom", "Fracture", "Surge", "Rupture"],
};

function hashString(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function offlineSynthesizeDetails(
  runes: Rune[],
  intent: string,
  breakdown: SynthesisBreakdown
): { name: string; description: string } {
  const ceiling = RANK_POWER_CEILINGS[breakdown.outputRank] ?? RANK_POWER_CEILINGS[1];
  const hash = hashString(
    `${runes.map(getCanonicalKey).sort().join("|")}::${intent.trim().toLowerCase()}::r${breakdown.outputRank}`
  );

  const counts = new Map<string, number>();
  for (const rune of runes) {
    for (const a of rune.alignments) {
      const k = resolveAlignmentKey(a);
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
  }
  const sorted = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => k);
  const primary = sorted[0] ?? "Force";
  const secondary = sorted[1] ?? primary;

  const uniqueKeys = new Set(runes.map(getCanonicalKey));
  let baseName: string;
  if (breakdown.mode === "ascension" && uniqueKeys.size === 1) {
    const clean = runes[0].name.replace(/^(Greater|Lesser|True)\s+/i, "");
    baseName = breakdown.outputRank === 2 ? `True ${clean}` : `Sovereign ${clean}`;
  } else {
    const adjs = OFFLINE_ADJECTIVES[primary] ?? OFFLINE_ADJECTIVES.Force;
    const nouns = OFFLINE_NOUNS[secondary] ?? OFFLINE_NOUNS.Force;
    baseName = `${adjs[hash % adjs.length]} ${nouns[(hash >> 3) % nouns.length]}`;
  }

  const name = breakdown.flawedPrefix ? `${breakdown.flawedPrefix} ${baseName}` : baseName;

  if (breakdown.overreachDetected) {
    return {
      name,
      description: `Conceptual overreach fractured the convergence (${breakdown.overreachTerms.join(", ")}). Clamped to Rank ${breakdown.outputRank} (${ceiling.tierName}): ${ceiling.misfireEffect}`,
    };
  }

  const ingredientSummary = Array.from(new Set(runes.map((r) => r.name)))
    .slice(0, 4)
    .join(", ");
  const intentClause = intent.trim()
    ? `anchored around "${intent.trim()}"`
    : "forged without crisp intent";

  const qualityNote = breakdown.isFlawless
    ? "100% Flawless equilibrium with zero mana leakage."
    : breakdown.flawedPrefix
      ? `Matrix fractures (${breakdown.flawedPrefix}) narrow effective output.`
      : `Operates cleanly within the Rank ${breakdown.outputRank} (${ceiling.tierName}) ceiling.`;

  return {
    name,
    description: `${breakdown.mode === "ascension" ? "Sevenfold Rank Ascension" : `${runes.length}-Rune Compound Fusion`} of ${ingredientSummary}, ${intentClause}. ${qualityNote}`,
  };
}

async function geminiSynthesizeDetails(
  apiKey: string,
  runes: Rune[],
  intent: string,
  breakdown: SynthesisBreakdown
): Promise<{ name: string; description: string } | null> {
  const ceiling = RANK_POWER_CEILINGS[breakdown.outputRank] ?? RANK_POWER_CEILINGS[1];
  const systemPrompt = `You are the Runebound Crucible Synthesis Engine.
Strict Rules:
- Output Rank is strictly Rank ${breakdown.outputRank} (${ceiling.tierName} tier).
- Power Ceiling: ${ceiling.scaleSummary} Examples: ${ceiling.examples}
- NEVER exceed the Rank ${breakdown.outputRank} ceiling.
- Deterministic Perfection Score: ${breakdown.score}%${breakdown.flawedPrefix ? ` (${breakdown.flawedPrefix})` : breakdown.isFlawless ? " (100% FLAWLESS)" : ""}.
- ${breakdown.overreachDetected ? `OVERREACH DETECTED (${breakdown.overreachTerms.join(", ")}): Scale down to an overstrained Rank ${breakdown.outputRank} misfire (${ceiling.misfireEffect}) and prefix the name with "${breakdown.flawedPrefix}".` : "Craft an evocative, grounded 2-4 word rune name and concise 1-2 sentence mechanical description strictly within this rank ceiling."}
- Return JSON with keys: name, description.`;

  const userPrompt = `Inputs: ${runes.map((r) => `${r.name} (R${r.rank}, ${r.alignments.join("/")}, ${r.perfection}%)`).join("; ")}
Intent: "${intent || "(No clear intent)"}"
Mode: ${breakdown.mode === "ascension" ? "7-Rune Rank Ascension" : `${runes.length}-Rune Compound Fusion`}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            name: { type: "STRING" },
            description: { type: "STRING" },
          },
          required: ["name", "description"],
        },
        temperature: 0.7,
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini API HTTP ${res.status}`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;
  const parsed = JSON.parse(text);
  if (!parsed?.name || !parsed?.description) return null;
  return { name: String(parsed.name), description: String(parsed.description) };
}

export interface SynthesisResult {
  rune: Rune;
  breakdown: SynthesisBreakdown;
  engineUsed: "canonical" | "gemini" | "offline";
  becameKeystone: boolean;
  domainUnlocked: boolean;
  warning?: string;
}

/**
 * Full synthesis execution with Mandatory Canon Fixes:
 * - First Rank 2 rune forged via 7-rune ascension is automatically stamped `isKeystone: true`.
 * - Any Rank 3+ ascension containing the current Keystone inherits `isKeystone: true`.
 * - Rank 1 runes remain 100% Flawless and `isKeystone: false`.
 */
export async function synthesizeRunes(
  inputs: Rune[],
  intent: string,
  currentKeystoneId: string | null,
  options?: { geminiApiKey?: string }
): Promise<SynthesisResult> {
  const breakdown = evaluateSynthesisPreview(inputs, intent);
  if (breakdown.mode === "insufficient") {
    throw new Error("Load 2–6 runes for Compound Fusion, or 7 same-rank runes for Rank Ascension.");
  }

  let engineUsed: SynthesisResult["engineUsed"] = "offline";
  let name = "";
  let description = "";
  let warning: string | undefined;

  if (breakdown.matchedRecipe && !breakdown.overreachDetected) {
    engineUsed = "canonical";
    name = breakdown.flawedPrefix
      ? `${breakdown.flawedPrefix} ${breakdown.matchedRecipe.name}`
      : breakdown.matchedRecipe.name;
    description = `${breakdown.matchedRecipe.description} ${breakdown.matchedRecipe.effectSummary}`;
  } else {
    const apiKey = options?.geminiApiKey?.trim();
    let geminiOut: { name: string; description: string } | null = null;
    if (apiKey) {
      try {
        geminiOut = await geminiSynthesizeDetails(apiKey, inputs, intent, breakdown);
      } catch (err) {
        warning =
          err instanceof Error
            ? `Gemini synthesis fallback (${err.message}); used deterministic arcane engine.`
            : "Gemini synthesis unavailable; used deterministic arcane engine.";
      }
    }
    if (geminiOut) {
      engineUsed = "gemini";
      const hasPrefix = /^(Cracked|Unstable|Overstrained)\s+/i.test(geminiOut.name);
      name =
        breakdown.flawedPrefix && !hasPrefix
          ? `${breakdown.flawedPrefix} ${geminiOut.name}`
          : geminiOut.name;
      description = geminiOut.description;
    } else {
      engineUsed = "offline";
      const offline = offlineSynthesizeDetails(inputs, intent, breakdown);
      name = offline.name;
      description = offline.description;
    }
  }

  const containsExistingKeystone = inputs.some(
    (r) => r.isKeystone || (currentKeystoneId !== null && r.id === currentKeystoneId)
  );
  const isFirstRank2Ascension =
    breakdown.mode === "ascension" &&
    breakdown.outputRank === 2 &&
    currentKeystoneId === null;
  const inheritsKeystone =
    breakdown.mode === "ascension" &&
    breakdown.outputRank >= 3 &&
    containsExistingKeystone;
  const becameKeystone =
    breakdown.outputRank >= 2 && (isFirstRank2Ascension || inheritsKeystone);

  const alignments =
    breakdown.matchedRecipe?.alignments ?? breakdown.uniqueAlignments.slice(0, 3);

  const rune = normalizeRuneCanon({
    id: `forged_${slugifyRuneName(name)}_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
    name,
    rank: breakdown.outputRank,
    perfection: breakdown.score,
    alignments: alignments.length > 0 ? alignments : ["Force"],
    isKeystone: becameKeystone,
    components: inputs.map((r) => r.name),
    description,
  });

  const domainUnlocked = rune.rank >= 4 && rune.isKeystone && rune.perfection >= 80;

  return {
    rune,
    breakdown,
    engineUsed,
    becameKeystone,
    domainUnlocked,
    warning,
  };
}

export function splitCraftedRune(rune: Rune): {
  constituents: Rune[];
  scaffoldingDelta: number;
  note: string;
} {
  if (rune.rank < 2 || !rune.components || rune.components.length === 0) {
    throw new Error("Only forged Rank 2+ runes with recorded components can be split.");
  }
  const targetRank = Math.max(1, rune.rank - 1);
  const constituents = rune.components.map((compName, idx) =>
    targetRank === 1
      ? createFlawlessRank1Rune(compName, `split_${idx}`)
      : normalizeRuneCanon({
          id: `split_${slugifyRuneName(compName)}_${Date.now()}_${idx}`,
          name: compName,
          rank: targetRank,
          perfection: Math.min(95, rune.perfection),
          alignments: [rune.alignments[idx % rune.alignments.length] ?? "Force"],
          isKeystone: false,
          description: `Extracted Rank ${targetRank} constituent split from ${rune.name}.`,
        })
  );
  return {
    constituents,
    scaffoldingDelta: 8,
    note: `Split ${rune.name} into ${constituents.length} constituent runes (Soul Scaffolding +8%).`,
  };
}

/**
 * Bridge helpers for syncing with public/runebound-crucible.html (Walkable 3D Soul Space)
 */
export function toCrucibleBridgePayload(
  soulSpace: Rune[],
  unattunedRunes: Rune[],
  geminiApiKey?: string
) {
  const convert = (r: Rune) => {
    const canon = normalizeRuneCanon(r);
    const key = getCanonicalKey(canon);
    const aligned = canon.alignments.map(resolveAlignmentKey);
    return {
      id: canon.id,
      canonicalKey: key,
      name: canon.name,
      rank: canon.rank,
      alignments: aligned.length > 0 ? aligned : ["Force"],
      purity: "Greater",
      perfection: canon.perfection,
      isKeystone: canon.isKeystone,
      description: canon.description ?? `Rank ${canon.rank} ${canon.name} rune.`,
      effectSummary: canon.description ?? `Rank ${canon.rank} manifestation.`,
      isFlawless: canon.perfection === 100,
      glyphSeed: `${key}-r${canon.rank}-p${canon.perfection}-${aligned.join("-")}`,
    };
  };

  return {
    soulSpace: {
      runes: soulSpace.map(convert),
      domainMilestoneUnlocked: soulSpace.some(
        (r) => r.rank >= 4 && r.isKeystone && r.perfection >= 80
      ),
    },
    sandboxRunes: unattunedRunes.map(convert),
    ...(geminiApiKey ? { geminiApiKey } : {}),
  };
}

export function fromCrucibleBridgeRunes(
  rawRunes: unknown[],
  currentKeystoneId: string | null
): { soulSpace: Rune[]; highestSoulRank: number; keystoneRuneId: string | null } {
  const mapped: Rune[] = [];
  for (const item of rawRunes) {
    if (!item || typeof item !== "object") continue;
    const r = item as Record<string, unknown>;
    mapped.push(
      normalizeRuneCanon({
        id: typeof r.id === "string" ? r.id : `bridge_${Date.now()}_${mapped.length}`,
        name: typeof r.name === "string" ? r.name : "Unknown Rune",
        rank: typeof r.rank === "number" ? r.rank : 1,
        perfection: typeof r.perfection === "number" ? r.perfection : 100,
        alignments: Array.isArray(r.alignments)
          ? r.alignments.map(String)
          : ["Force"],
        isKeystone: Boolean(r.isKeystone),
        components: Array.isArray(r.parentNames) ? r.parentNames.map(String) : undefined,
        description: typeof r.description === "string" ? r.description : undefined,
      })
    );
  }
  return enforceSoulSpaceCanon(mapped, currentKeystoneId);
}
