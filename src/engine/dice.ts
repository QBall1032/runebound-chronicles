import type { GameState, RollContext } from "./types";

const RISKY_VERBS =
  /\b(attack|strike|cast|fire|blast|dodge|leap|jump|run|sprint|climb|bluff|lie|persuade|negotiate|haggle|barter|sneak|steal|grab|catch|channel|fuse|overcharge|confront|intimidate|search|inspect|examine|investigate|defend|brace|parry|flee|retreat|shoot|launch|bargain|plead)\b/i;

const CREATIVITY_KEYWORDS = [
  /\b(fire|flame).*(wind|gale|draft|gust)|(wind|gale|draft|gust).*(fire|flame)\b/i,
  /\b(lightning|arc|shock).*(ground|metal|water|stone|brace)\b/i,
  /\b(stone|wall|pillar|table|rafter|terrain|angle|leverage|flank|cover|high ground)\b/i,
  /\b(reach|7'2|wingspan|stride|height|duck|pivot|cooldown|spacing|kite)\b/i,
  /\b(margin|supply|demand|discount|ledger|terms|contract|leverage|offer|counteroffer)\b/i,
];

function rollD20(): number {
  return Math.floor(Math.random() * 20) + 1;
}

export function isRiskyOrContestedAction(input: string, state: GameState): boolean {
  if (state.encounter.active || state.meta.phase === "afterlife") return true;
  return RISKY_VERBS.test(input);
}

/**
 * Rolls a real hidden D20 before calling the Game Master on risky or contested actions.
 * Rewards creative gamer tactics, business negotiation, terrain use, and rune synergy
 * with Advantage (2d20 take higher) and +1 to +5 tactical creativity bonuses.
 */
export function buildRollContext(input: string, state: GameState): RollContext | null {
  if (!isRiskyOrContestedAction(input, state)) {
    return null;
  }

  const trimmed = input.trim();
  const creativityHits = CREATIVITY_KEYWORDS.reduce(
    (sum, rx) => sum + (rx.test(trimmed) ? 1 : 0),
    0
  );
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;

  let creativityBonus = Math.min(5, creativityHits * 2 + (wordCount >= 12 ? 1 : 0));
  const grantAdvantage = creativityHits >= 2 || (creativityHits >= 1 && wordCount >= 10);

  // Evaluate Maverick's active physical traits
  const traits = state.player.physicalProfile.activeTraits;
  let traitModifier = 0;

  const isAgilityOrTightSpace =
    /\b(dodge|duck|sneak|sprint|leap|balance|climb|door|rafter|corridor|stairs)\b/i.test(trimmed);
  const isReachOrLeverage =
    /\b(reach|grab|swing|parry|high|shelf|strike|keep.*distance|stride|zone)\b/i.test(trimmed);

  if (traits.includes("proprioception_shock") && isAgilityOrTightSpace) {
    traitModifier -= 2;
  }
  if (traits.includes("long_reach") && isReachOrLeverage) {
    traitModifier += 2;
  }

  // Clamp creativity bonus 0..5
  creativityBonus = Math.max(0, Math.min(5, creativityBonus));

  const firstRoll = rollD20();
  const secondD20 = grantAdvantage ? rollD20() : undefined;
  const chosenRaw = secondD20 !== undefined ? Math.max(firstRoll, secondD20) : firstRoll;
  const effectiveTotal = chosenRaw + creativityBonus + traitModifier;

  let outcomeBand: RollContext["outcomeBand"];
  if (chosenRaw === 1) {
    outcomeBand = "critical_fail";
  } else if (chosenRaw === 20 || effectiveTotal >= 20) {
    outcomeBand = "critical_success";
  } else if (effectiveTotal >= 14) {
    outcomeBand = "success";
  } else if (effectiveTotal >= 9) {
    outcomeBand = "partial_success";
  } else {
    outcomeBand = "fail";
  }

  return {
    d20Raw: firstRoll,
    ...(secondD20 !== undefined ? { secondD20 } : {}),
    creativityBonus,
    traitModifier,
    effectiveTotal,
    outcomeBand,
  };
}
