import type {
  ChapterSummary,
  Currency,
  GameState,
  InWorldClock,
  InvestigationPin,
  NpcRuntimeState,
  PortraitAsset,
  ProposedDelta,
  Rune,
  StoryMemoryState,
  TurnResponse,
  Weekday,
} from "./types";
import playerInit from "../data/player-init.json";
import npcsData from "../data/npcs.json";
import worldSlice from "../data/world-slice.json";
import {
  canAttuneRune,
  createFlawlessRank1Rune,
  enforceSoulSpaceCanon,
  normalizeRuneCanon,
  splitCraftedRune,
} from "./runeEngine";
import { getValidNpcIdsForBook } from "./loreArchivist";
import { buildDefaultStoryMemory } from "./storyMemory";

const WEEKDAYS: Weekday[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function appendUniqueFacts(
  existing: string[],
  incoming: string[],
  maxFacts = 30
): string[] {
  const seen = new Set(existing.map((f) => f.trim().toLowerCase()));
  const next = [...existing];
  for (const raw of incoming) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      next.push(trimmed);
    }
  }
  return next.length > maxFacts ? next.slice(next.length - maxFacts) : next;
}

export function advanceClock(clock: InWorldClock, minutesToAdd: number): InWorldClock {
  const safeMinutes = Math.max(0, Math.round(minutesToAdd));
  if (safeMinutes === 0) return clock;

  const totalMinutes = clock.hour * 60 + clock.minute + safeMinutes;
  const extraDays = Math.floor(totalMinutes / 1440);
  const remMinutes = totalMinutes % 1440;
  const nextHour = Math.floor(remMinutes / 60);
  const nextMinute = remMinutes % 60;

  const currentIdx = WEEKDAYS.indexOf(clock.weekday);
  const nextWeekday = WEEKDAYS[(currentIdx + extraDays) % 7];

  return {
    day: clock.day + extraDays,
    weekday: nextWeekday,
    hour: nextHour,
    minute: nextMinute,
  };
}

export function applyCopperDelta(currency: Currency, copperDelta: number): Currency {
  const currentTotal =
    currency.gold * 100 + currency.silver * 10 + currency.copper;
  const nextTotal = Math.max(0, currentTotal + Math.round(copperDelta));
  const gold = Math.floor(nextTotal / 100);
  const rem = nextTotal % 100;
  const silver = Math.floor(rem / 10);
  const copper = rem % 10;
  return { gold, silver, copper };
}

/**
 * Seamlessly hydrates older localStorage saves that predate meta.currentBook or storyMemory.
 */
export function hydrateGameState(raw: GameState): GameState {
  const defaultMem = buildDefaultStoryMemory();
  const rawMem = (raw as Partial<GameState>).storyMemory as
    | Partial<StoryMemoryState>
    | undefined;

  const hydratedMem: StoryMemoryState = {
    chapters: Array.isArray(rawMem?.chapters) ? rawMem.chapters : [],
    activeChapterNumber:
      typeof rawMem?.activeChapterNumber === "number" &&
      rawMem.activeChapterNumber >= 1
        ? rawMem.activeChapterNumber
        : defaultMem.activeChapterNumber,
    activeChapterStartTurn:
      typeof rawMem?.activeChapterStartTurn === "number" &&
      rawMem.activeChapterStartTurn >= 1
        ? rawMem.activeChapterStartTurn
        : defaultMem.activeChapterStartTurn,
    lastSummarizedTurn:
      typeof rawMem?.lastSummarizedTurn === "number" &&
      rawMem.lastSummarizedTurn >= 0
        ? rawMem.lastSummarizedTurn
        : defaultMem.lastSummarizedTurn,
    rollingSynopsis:
      typeof rawMem?.rollingSynopsis === "string"
        ? rawMem.rollingSynopsis
        : "",
    persistentFacts: Array.isArray(rawMem?.persistentFacts)
      ? rawMem.persistentFacts
      : [],
  };

  const mergedRelationships: Record<string, NpcRuntimeState> = {
    ...(raw.relationships ?? {}),
  };
  for (const npc of npcsData.npcs) {
    if (!mergedRelationships[npc.id]) {
      mergedRelationships[npc.id] = {
        npcId: npc.id,
        met: false,
        affinity: npc.startingAffinity,
        suspicion: 0,
        status: "unmet",
        memoryNotes: [],
      };
    }
  }

  return {
    ...raw,
    meta: {
      ...raw.meta,
      currentBook:
        typeof raw.meta?.currentBook === "number" && raw.meta.currentBook >= 1
          ? raw.meta.currentBook
          : 1,
    },
    relationships: mergedRelationships,
    storyMemory: hydratedMem,
  };
}

export function createInitialGameState(): GameState {
  const raw = structuredClone(playerInit) as unknown as GameState;
  const canon = enforceSoulSpaceCanon(raw.player.soulSpace, raw.player.keystoneRuneId);

  const relationships: Record<string, NpcRuntimeState> = {};
  for (const npc of npcsData.npcs) {
    relationships[npc.id] = {
      npcId: npc.id,
      met: false,
      affinity: npc.startingAffinity,
      suspicion: 0,
      status: "unmet",
      memoryNotes: [],
    };
  }

  return hydrateGameState({
    ...raw,
    player: {
      ...raw.player,
      soulSpace: canon.soulSpace,
      highestSoulRank: canon.highestSoulRank,
      keystoneRuneId: canon.keystoneRuneId,
      inventory: {
        ...raw.player.inventory,
        unattunedRunes: raw.player.inventory.unattunedRunes.map(normalizeRuneCanon),
      },
    },
    relationships,
    storyMemory: raw.storyMemory ?? buildDefaultStoryMemory(),
  });
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

export type GameAction =
  | {
      type: "SEAL_TURN_ZERO";
      hostMysteryPayload: Record<string, unknown>;
      afterlifePayload: Record<string, unknown>;
    }
  | {
      type: "COMMIT_TURN";
      playerInput: string;
      response: TurnResponse;
      extraSystemLogs?: string[];
    }
  | {
      type: "COMMIT_CHAPTER_SUMMARY";
      chapter: ChapterSummary;
      rollingSynopsis: string;
      newPersistentFacts: string[];
    }
  | {
      type: "UPDATE_CHAPTER_TITLE";
      chapterNumber: number;
      title: string;
    }
  | {
      type: "ADD_MEMORY_FACT";
      fact: string;
    }
  | {
      type: "REMOVE_MEMORY_FACT";
      index: number;
    }
  | {
      type: "SET_PLAYER_NOTES";
      notes: string;
    }
  | {
      type: "CACHE_PORTRAIT";
      asset: PortraitAsset;
    }
  | {
      type: "ATTUNE_UNATTUNED_RUNE";
      runeId: string;
    }
  | {
      type: "COMMIT_CRUCIBLE_SYNTHESIS";
      forgedRune: Rune;
      consumedSoulSpaceIds: string[];
      consumedUnattunedIds: string[];
      becameKeystone: boolean;
      target: "soul_space" | "inventory";
      scaffoldingDelta?: number;
      soulStabilityDelta?: number;
      systemLog: string;
    }
  | {
      type: "SPLIT_SOUL_RUNE";
      runeId: string;
    }
  | {
      type: "EXTRACT_SOUL_RUNE";
      runeId: string;
    }
  | {
      type: "SYNC_FROM_3D_BRIDGE";
      soulSpace: Rune[];
      highestSoulRank: number;
      keystoneRuneId: string | null;
      unattunedRunes: Rune[];
    }
  | {
      type: "TRIGGER_PERMANENT_DEATH";
      finalNarrative: string;
    }
  | {
      type: "RETURN_FROM_AFTERLIFE";
      debt: string;
      scaffoldingScar: number;
      narrative: string;
      systemLogs: string[];
    }
  | {
      type: "RESET_GAME";
      freshState: GameState;
    };

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "RESET_GAME":
      return hydrateGameState(action.freshState);

    case "SEAL_TURN_ZERO":
      return {
        ...state,
        gmState: {
          ...state.gmState,
          hostMystery: {
            ...state.gmState.hostMystery,
            sealed: true,
            generatedOnTurnZero: true,
            hiddenPayload: action.hostMysteryPayload,
          },
          ironman: {
            ...state.gmState.ironman,
            afterlifeSealed: true,
            afterlifePayload: action.afterlifePayload,
          },
        },
      };

    case "SET_PLAYER_NOTES":
      return {
        ...state,
        investigationBoard: {
          ...state.investigationBoard,
          playerNotes: action.notes,
        },
      };

    case "COMMIT_CHAPTER_SUMMARY": {
      if (action.chapter.turnEnd <= state.storyMemory.lastSummarizedTurn) {
        return state;
      }
      const nextFacts = appendUniqueFacts(
        state.storyMemory.persistentFacts,
        action.newPersistentFacts,
        30
      );
      return {
        ...state,
        storyMemory: {
          chapters: [...state.storyMemory.chapters, action.chapter],
          activeChapterNumber: action.chapter.chapterNumber + 1,
          activeChapterStartTurn: action.chapter.turnEnd + 1,
          lastSummarizedTurn: action.chapter.turnEnd,
          rollingSynopsis: action.rollingSynopsis,
          persistentFacts: nextFacts,
        },
      };
    }

    case "UPDATE_CHAPTER_TITLE": {
      const nextTitle = action.title.trim();
      if (!nextTitle) return state;
      return {
        ...state,
        storyMemory: {
          ...state.storyMemory,
          chapters: state.storyMemory.chapters.map((ch) =>
            ch.chapterNumber === action.chapterNumber
              ? { ...ch, title: nextTitle }
              : ch
          ),
        },
      };
    }

    case "ADD_MEMORY_FACT": {
      const nextFacts = appendUniqueFacts(
        state.storyMemory.persistentFacts,
        [action.fact],
        30
      );
      if (nextFacts.length === state.storyMemory.persistentFacts.length) {
        return state;
      }
      return {
        ...state,
        storyMemory: {
          ...state.storyMemory,
          persistentFacts: nextFacts,
        },
      };
    }

    case "REMOVE_MEMORY_FACT":
      return {
        ...state,
        storyMemory: {
          ...state.storyMemory,
          persistentFacts: state.storyMemory.persistentFacts.filter(
            (_, idx) => idx !== action.index
          ),
        },
      };

    case "CACHE_PORTRAIT":
      return {
        ...state,
        portraitCache: {
          ...state.portraitCache,
          [action.asset.npcId]: action.asset,
        },
      };

    case "ATTUNE_UNATTUNED_RUNE": {
      const target = state.player.inventory.unattunedRunes.find((r) => r.id === action.runeId);
      if (!target) return state;
      const normalized = normalizeRuneCanon(target);
      const check = canAttuneRune(state.player.soulSpace, normalized);
      if (!check.allowed) return state;

      const canon = enforceSoulSpaceCanon(
        [...state.player.soulSpace, normalized],
        state.player.keystoneRuneId
      );

      return {
        ...state,
        player: {
          ...state.player,
          soulSpace: canon.soulSpace,
          highestSoulRank: canon.highestSoulRank,
          keystoneRuneId: canon.keystoneRuneId,
          inventory: {
            ...state.player.inventory,
            unattunedRunes: state.player.inventory.unattunedRunes.filter(
              (r) => r.id !== action.runeId
            ),
          },
        },
      };
    }

    case "COMMIT_CRUCIBLE_SYNTHESIS": {
      const normalized = normalizeRuneCanon(action.forgedRune);
      const nextUnattunedBase = state.player.inventory.unattunedRunes.filter(
        (r) => !action.consumedUnattunedIds.includes(r.id)
      );

      let nextSoulSpace = state.player.soulSpace.filter(
        (r) => !action.consumedSoulSpaceIds.includes(r.id)
      );
      let nextKeystoneId = state.player.keystoneRuneId;
      let nextUnattuned = nextUnattunedBase;

      if (action.target === "soul_space") {
        const capCheck = canAttuneRune(nextSoulSpace, normalized);
        if (capCheck.allowed) {
          nextSoulSpace = [...nextSoulSpace, normalized];
          if (action.becameKeystone && normalized.rank >= 2) {
            nextKeystoneId = normalized.id;
          }
        } else {
          nextUnattuned = [normalized, ...nextUnattuned];
        }
      } else {
        nextUnattuned = [normalized, ...nextUnattuned];
      }

      const canon = enforceSoulSpaceCanon(nextSoulSpace, nextKeystoneId);
      const nextClock = advanceClock(state.meta.clock, 15);

      return {
        ...state,
        meta: {
          ...state.meta,
          clock: nextClock,
        },
        player: {
          ...state.player,
          soulSpace: canon.soulSpace,
          highestSoulRank: canon.highestSoulRank,
          keystoneRuneId: canon.keystoneRuneId,
          soulStability: clamp(
            state.player.soulStability + (action.soulStabilityDelta ?? 0),
            0,
            100
          ),
          scaffoldingDamage: Math.max(
            0,
            state.player.scaffoldingDamage + (action.scaffoldingDelta ?? 0)
          ),
          inventory: {
            ...state.player.inventory,
            unattunedRunes: nextUnattuned,
          },
        },
      };
    }

    case "SPLIT_SOUL_RUNE": {
      const target = state.player.soulSpace.find((r) => r.id === action.runeId);
      if (!target || target.rank < 2 || !target.components?.length) return state;
      const result = splitCraftedRune(target);
      const remaining = state.player.soulSpace.filter((r) => r.id !== action.runeId);
      const canon = enforceSoulSpaceCanon(
        remaining,
        state.player.keystoneRuneId === action.runeId ? null : state.player.keystoneRuneId
      );

      return {
        ...state,
        player: {
          ...state.player,
          soulSpace: canon.soulSpace,
          highestSoulRank: canon.highestSoulRank,
          keystoneRuneId: canon.keystoneRuneId,
          scaffoldingDamage: state.player.scaffoldingDamage + result.scaffoldingDelta,
          soulStability: clamp(state.player.soulStability - 6, 0, 100),
          inventory: {
            ...state.player.inventory,
            unattunedRunes: [...result.constituents, ...state.player.inventory.unattunedRunes],
          },
        },
      };
    }

    case "EXTRACT_SOUL_RUNE": {
      const target = state.player.soulSpace.find((r) => r.id === action.runeId);
      if (!target) return state;
      const remaining = state.player.soulSpace.filter((r) => r.id !== action.runeId);
      const canon = enforceSoulSpaceCanon(
        remaining,
        state.player.keystoneRuneId === action.runeId ? null : state.player.keystoneRuneId
      );

      return {
        ...state,
        player: {
          ...state.player,
          soulSpace: canon.soulSpace,
          highestSoulRank: canon.highestSoulRank,
          keystoneRuneId: canon.keystoneRuneId,
          scaffoldingDamage: state.player.scaffoldingDamage + 6,
          soulStability: clamp(state.player.soulStability - 8, 0, 100),
          inventory: {
            ...state.player.inventory,
            unattunedRunes: [
              normalizeRuneCanon({ ...target, isKeystone: false }),
              ...state.player.inventory.unattunedRunes,
            ],
          },
        },
      };
    }

    case "SYNC_FROM_3D_BRIDGE": {
      const canon = enforceSoulSpaceCanon(action.soulSpace, action.keystoneRuneId);
      return {
        ...state,
        player: {
          ...state.player,
          soulSpace: canon.soulSpace,
          highestSoulRank: canon.highestSoulRank,
          keystoneRuneId: canon.keystoneRuneId,
          inventory: {
            ...state.player.inventory,
            unattunedRunes: action.unattunedRunes.map(normalizeRuneCanon),
          },
        },
      };
    }

    case "TRIGGER_PERMANENT_DEATH":
      return {
        ...state,
        meta: {
          ...state.meta,
          turn: state.meta.turn + 1,
          phase: "afterlife",
        },
        gmState: {
          ...state.gmState,
          ironman: {
            ...state.gmState.ironman,
            status: "PERMANENT_DEATH",
          },
        },
        chronicle: [
          ...state.chronicle,
          {
            turn: state.meta.turn + 1,
            clockSnapshot: state.meta.clock,
            locationId: state.meta.locationId,
            playerInput: "[Afterlife Threshold]",
            narrative: action.finalNarrative,
            systemLogs: ["[IRONMAN] Permanent Death recorded. The thread has snapped."],
            speakerNpcId: null,
          },
        ],
      };

    case "RETURN_FROM_AFTERLIFE":
      return {
        ...state,
        meta: {
          ...state.meta,
          turn: state.meta.turn + 1,
          phase: "academy",
          locationId: "arbitage_host_dorm",
          activeSpeakerNpcId: null,
          clock: advanceClock(state.meta.clock, 90),
        },
        player: {
          ...state.player,
          hp: Math.max(15, Math.round(state.player.maxHp * 0.35)),
          soulStability: clamp(state.player.soulStability - 15, 10, 100),
          scaffoldingDamage: state.player.scaffoldingDamage + action.scaffoldingScar,
        },
        encounter: { active: false, exchangeCount: 0, traits: [] },
        gmState: {
          ...state.gmState,
          ironman: {
            ...state.gmState.ironman,
            status: "ALIVE",
            afterlifeDebts: [...state.gmState.ironman.afterlifeDebts, action.debt],
          },
        },
        chronicle: [
          ...state.chronicle,
          {
            turn: state.meta.turn + 1,
            clockSnapshot: advanceClock(state.meta.clock, 90),
            locationId: "arbitage_host_dorm",
            playerInput: "[Afterlife Bargain Accepted]",
            narrative: action.narrative,
            systemLogs: action.systemLogs,
            speakerNpcId: null,
          },
        ],
      };

    case "COMMIT_TURN": {
      const delta: ProposedDelta = action.response.proposedDelta ?? {};
      const nextTurn = state.meta.turn + 1;
      const nextClock = advanceClock(state.meta.clock, delta.minutesElapsed ?? 0);

      // Strictly clamp vitals
      const nextHp = clamp(
        state.player.hp + (delta.hpDelta ?? 0),
        0,
        state.player.maxHp
      );
      const nextSoulEnergy = clamp(
        state.player.soulEnergy + (delta.soulEnergyDelta ?? 0),
        0,
        state.player.maxSoulEnergy
      );
      const nextSoulStability = clamp(
        state.player.soulStability + (delta.soulStabilityDelta ?? 0),
        0,
        100
      );
      const nextScaffolding = Math.max(
        0,
        state.player.scaffoldingDamage + (delta.scaffoldingDamageDelta ?? 0)
      );

      // Currency normalization (never below 0)
      const nextCurrency = applyCopperDelta(
        state.player.currency,
        delta.currencyCopperDelta ?? 0
      );

      // Traits update
      const traitSet = new Set(state.player.physicalProfile.activeTraits);
      for (const t of delta.traitsAdded ?? []) traitSet.add(t);
      for (const t of delta.traitsRemoved ?? []) traitSet.delete(t);

      // Items update
      let nextItems = [...state.player.inventory.items];
      for (const removed of delta.itemsRemoved ?? []) {
        const idx = nextItems.indexOf(removed);
        if (idx >= 0) nextItems.splice(idx, 1);
      }
      for (const added of delta.itemsAdded ?? []) {
        if (!nextItems.includes(added)) nextItems.push(added);
      }

      // STRICT GUARDRAIL: AI NEVER touches player.soulSpace.
      // Any lootAlignments strictly instantiate as 100% Flawless Rank 1 runes in inventory.unattunedRunes.
      const lootRunes: Rune[] = (delta.lootAlignments ?? []).map((loot, idx) =>
        createFlawlessRank1Rune(loot.alignment, `t${nextTurn}_${idx}`)
      );

      const nextCatchpaper = Math.max(
        0,
        state.player.inventory.catchpaper + (delta.catchpaperDelta ?? 0)
      );

      // Investigation Board auto-pins (deduplicated by title/id)
      const existingPinTitles = new Set(
        state.investigationBoard.pins.map((p) => p.title.toLowerCase())
      );
      const newPins: InvestigationPin[] = [];
      for (const pin of delta.pinsAdded ?? []) {
        if (!existingPinTitles.has(pin.title.toLowerCase())) {
          existingPinTitles.add(pin.title.toLowerCase());
          newPins.push({
            ...pin,
            id: pin.id || `pin_${nextTurn}_${newPins.length}`,
            discoveredAtDay: nextClock.day,
          });
        }
      }

      // Location & Speaker validation
      const validLocationIds = new Set(worldSlice.locations.map((l) => l.id));
      const nextLocationId =
        delta.nextLocationId && validLocationIds.has(delta.nextLocationId)
          ? delta.nextLocationId
          : state.meta.locationId;

      const validNpcIds = getValidNpcIdsForBook(state.meta.currentBook ?? 1);
      const nextSpeakerNpcId =
        delta.activeSpeakerNpcId === null
          ? null
          : delta.activeSpeakerNpcId && validNpcIds.has(delta.activeSpeakerNpcId)
            ? delta.activeSpeakerNpcId
            : state.meta.activeSpeakerNpcId;

      // Relationships update + auto-mark met when speaker appears (supports dynamic canon cast)
      const nextRelationships = { ...state.relationships };
      if (nextSpeakerNpcId) {
        const existing = nextRelationships[nextSpeakerNpcId] ?? {
          npcId: nextSpeakerNpcId,
          met: false,
          affinity: 0,
          suspicion: 0,
          status: "unmet",
          memoryNotes: [],
        };
        nextRelationships[nextSpeakerNpcId] = {
          ...existing,
          met: true,
          status: existing.status === "unmet" ? "acquainted" : existing.status,
        };
      }
      for (const rel of delta.relationshipDeltas ?? []) {
        if (!validNpcIds.has(rel.npcId)) continue;
        const cur = nextRelationships[rel.npcId] ?? {
          npcId: rel.npcId,
          met: false,
          affinity: 0,
          suspicion: 0,
          status: "unmet",
          memoryNotes: [],
        };
        const notes = [...cur.memoryNotes];
        if (rel.noteAdded && !notes.includes(rel.noteAdded)) {
          notes.push(rel.noteAdded);
        }
        nextRelationships[rel.npcId] = {
          ...cur,
          met: true,
          affinity: clamp(cur.affinity + (rel.affinityDelta ?? 0), -100, 100),
          suspicion: clamp(cur.suspicion + (rel.suspicionDelta ?? 0), 0, 100),
          status: cur.status === "unmet" ? "acquainted" : cur.status,
          memoryNotes: notes,
        };
      }

      // Encounter state (Cinematic Exchanges)
      let nextEncounter = { ...state.encounter };
      if (delta.startEncounterMonsterId) {
        const monster = worldSlice.monsters.find(
          (m) => m.id === delta.startEncounterMonsterId
        );
        if (monster) {
          nextEncounter = {
            active: true,
            enemyId: monster.id,
            enemyName: monster.name,
            enemyRank: monster.rank,
            enemyHp: monster.maxHp,
            enemyMaxHp: monster.maxHp,
            exchangeCount: 1,
            traits: [...monster.traits],
          };
        }
      } else if (nextEncounter.active) {
        const nextEnemyHp = clamp(
          (nextEncounter.enemyHp ?? 0) + (delta.enemyHpDelta ?? 0),
          0,
          nextEncounter.enemyMaxHp ?? 35
        );
        if (delta.endEncounter || nextEnemyHp <= 0) {
          nextEncounter = { active: false, exchangeCount: 0, traits: [] };
        } else {
          nextEncounter = {
            ...nextEncounter,
            enemyHp: nextEnemyHp,
            exchangeCount: nextEncounter.exchangeCount + 1,
          };
        }
      }

      // Hardcore Ironman Threshold Check (HP hits 0)
      const triggeredAfterlife = nextHp <= 0;
      const nextPhase = triggeredAfterlife
        ? "afterlife"
        : delta.nextPhase ?? state.meta.phase;

      const nextIronman = triggeredAfterlife
        ? {
            ...state.gmState.ironman,
            status: "IN_AFTERLIFE" as const,
            deathCount: state.gmState.ironman.deathCount + 1,
          }
        : state.gmState.ironman;

      // Canon & ripples
      const rippleSet = new Set(state.gmState.rippleFlags);
      for (const flag of delta.rippleFlagsAdded ?? []) rippleSet.add(flag);

      // Re-assert Soul Space canon invariants untouched
      const soulCanon = enforceSoulSpaceCanon(
        state.player.soulSpace,
        state.player.keystoneRuneId
      );

      const baseStoryMem = state.storyMemory ?? buildDefaultStoryMemory();
      const nextPersistentFacts = delta.memoryFactAdded?.trim()
        ? appendUniqueFacts(
            baseStoryMem.persistentFacts,
            [delta.memoryFactAdded],
            30
          )
        : baseStoryMem.persistentFacts;

      const combinedLogs = [
        ...(action.extraSystemLogs ?? []),
        ...(action.response.systemLogs ?? []),
      ];
      if (lootRunes.length > 0) {
        combinedLogs.push(
          `Harvested unattuned Rank 1 Flawless rune(s): ${lootRunes.map((r) => r.name).join(", ")}`
        );
      }
      if (triggeredAfterlife) {
        combinedLogs.push(
          "CRITICAL: HP reached 0. Hardcore Ironman — pulled into the Afterlife Threshold."
        );
      }

      return {
        ...state,
        meta: {
          ...state.meta,
          turn: nextTurn,
          clock: nextClock,
          phase: nextPhase,
          locationId: nextLocationId,
          activeSpeakerNpcId: nextSpeakerNpcId,
        },
        player: {
          ...state.player,
          discoveredHostName:
            delta.discoveredHostName ?? state.player.discoveredHostName,
          physicalProfile: {
            ...state.player.physicalProfile,
            activeTraits: Array.from(traitSet),
          },
          hp: nextHp,
          soulEnergy: nextSoulEnergy,
          soulStability: nextSoulStability,
          scaffoldingDamage: nextScaffolding,
          soulSpace: soulCanon.soulSpace,
          highestSoulRank: soulCanon.highestSoulRank,
          keystoneRuneId: soulCanon.keystoneRuneId,
          currency: nextCurrency,
          inventory: {
            catchpaper: nextCatchpaper,
            unattunedRunes: [
              ...lootRunes,
              ...state.player.inventory.unattunedRunes,
            ],
            items: nextItems,
          },
        },
        encounter: nextEncounter,
        investigationBoard: {
          ...state.investigationBoard,
          pins: [...state.investigationBoard.pins, ...newPins],
        },
        relationships: nextRelationships,
        chronicle: [
          ...state.chronicle,
          {
            turn: nextTurn,
            clockSnapshot: nextClock,
            locationId: nextLocationId,
            playerInput: action.playerInput,
            narrative: action.response.narrative,
            systemLogs: combinedLogs,
            speakerNpcId: nextSpeakerNpcId,
          },
        ],
        storyMemory: {
          ...baseStoryMem,
          persistentFacts: nextPersistentFacts,
        },
        gmState: {
          ...state.gmState,
          ironman: nextIronman,
          canonCursor: delta.advanceBeatId ?? state.gmState.canonCursor,
          rippleFlags: Array.from(rippleSet),
        },
      };
    }

    default:
      return state;
  }
}
