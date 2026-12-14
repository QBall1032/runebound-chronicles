import type { GameState } from "./types";

export const DISCOVERY = {
  LOCATION_DORM: "discovery:location_dorm",
  WORLD_ARBITAGE: "discovery:world_arbitage",
  CLOCK_KNOWN: "discovery:clock_known",
  SATCHEL_SEARCHED: "discovery:satchel_searched",
  CURRENCY_KNOWN: "discovery:currency_known",
  CATCHPAPER_KNOWN: "discovery:catchpaper_known",
  STUDENT_PLAN_KNOWN: "discovery:student_plan_known",
  SCHEDULE_KNOWN: "discovery:schedule_known",
  SOUL_MAGIC: "discovery:soul_magic",
  RUNES_IDENTIFIED: "discovery:runes_identified",
  CAMPUS_RUMORS: "discovery:campus_rumors",
} as const;

export type DiscoveryFlag = (typeof DISCOVERY)[keyof typeof DISCOVERY];

export function hasDiscovery(state: GameState, flag: DiscoveryFlag): boolean {
  return state.gmState.rippleFlags.includes(flag);
}
