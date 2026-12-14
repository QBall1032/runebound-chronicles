import type { GameState, RollContext, TurnResponse } from "./types";
import worldSlice from "../data/world-slice.json";
import canonBeats from "../data/canon-beats.json";
import { detectOverreach } from "./runeEngine";
import { RANK_POWER_CEILINGS } from "../data/crucibleCatalog";
import { DISCOVERY, hasDiscovery } from "./discoveries";
import {
  buildGmLoreContext,
  getBook1EventGates,
  getTimelineForBook,
} from "./loreArchivist";
import { buildMemoryPromptBlock } from "./storyMemory";

export interface TurnZeroSealResult {
  hostMysteryPayload: Record<string, unknown>;
  afterlifePayload: Record<string, unknown>;
}

const OFFLINE_MYSTERY_SEEDS = [
  {
    hostBackground:
      "Callum Vance was a quiet General-Track scholarship student who financed extra Catchpaper by running off-book parcels between the Outer Arcade and the Transport Cannon perimeter.",
    swapCause:
      "During a late-night delivery near an unstable boundary marker outside Arbitage, a cracked brass transit talisman sheared across a stray spatial-soul resonance, swapping Callum's consciousness with Maverick Ross's soul from Earth.",
    interestedParties: [
      "Gideon Marsh (waiting on a missing courier receipt tied to the cracked brass token)",
      "A cautious Arbitage archivist tracking unlicensed boundary-marker transit",
    ],
    placedClues: [
      { location: "arbitage_host_dorm", clue: "Initialed errand ledger marked 'C.V.' with an unfinished midnight pickup entry" },
      { location: "arbitage_host_dorm", clue: "Cracked brass token humming faintly with residual spatial static" },
      { location: "arbitage_courtyard", clue: "Faculty Skinwalker precaution notice posted fresh beside the notice board" },
      { location: "campus_market", clue: "Gideon Marsh remembers Callum asking about cheap Catchpaper and a midnight drop" },
      { location: "transport_cannon_pad", clue: "Tim logged Callum lingering near the brass gauge housing past curfew" },
    ],
  },
  {
    hostBackground:
      "Callum Vance was a lanky scholarship courier from a frontier mill town trying to gather seven compatible Rank 1 runes without noble backing.",
    swapCause:
      "He attempted to stabilize an undocumented counterfeit Catchpaper scrap in his dorm before dawn; the rebound fractured his soul anchor and pulled Maverick Ross across the veil in his place.",
    interestedParties: [
      "Bramwell Oakhart (worried because Callum barely slept all week before today)",
      "An outer-market fence who sold Callum the flawed scrap",
    ],
    placedClues: [
      { location: "arbitage_host_dorm", clue: "Faint ash smudge and scorched parchment corner hidden in the courier satchel" },
      { location: "arbitage_host_dorm", clue: "Initialed errand ledger listing 3 copper owed for a 'quiet transfer'" },
      { location: "general_lecture_hall", clue: "Professor Korr notices his handwriting and posture shifted overnight" },
      { location: "campus_market", clue: "Gideon warns students about off-brand Catchpaper circulating near the arcade" },
    ],
  },
];

const OFFLINE_AFTERLIFE_SEEDS = [
  {
    thresholdName: "The Brass Ledger of Unfinished Threads",
    guardian: "The Tally-Keeper — a faceless robed auditor seated behind an endless slate counter",
    trialNature:
      "Return requires proving the value of an unfinished mortal ledger and accepting a binding Soul Scaffolding scar plus a specific vow.",
    escalatingCost:
      "First return: +15% permanent Soul Scaffolding scar and a Binding Debt. Each subsequent death increases trial DC and demands surrendering an attuned rune or memory.",
  },
  {
    thresholdName: "The Hollow Kiln Between Ranks",
    guardian: "An ember-eyed kiln warden weighing cracked rune shards on iron scales",
    trialNature:
      "To claw back to Arbitage, Maverick must hold his sense of self together under kiln pressure and pay a toll in scaffolding integrity.",
    escalatingCost:
      "First return: +15% Soul Scaffolding scar and 'Kiln-Marked' debt. Further deaths double the toll and risk permanent dissolution.",
  },
];

/**
 * Turn-0 Blind Initialization:
 * Silently seals BOTH hostMystery.hiddenPayload AND ironman.afterlifePayload.
 * NEVER logs either payload to the console or renders them in the UI.
 */
export async function sealTurnZeroSecrets(
  geminiApiKey?: string
): Promise<TurnZeroSealResult> {
  const apiKey = geminiApiKey?.trim();
  if (apiKey) {
    try {
      const prompt = `Generate and blindly seal two private Game Master payloads for a new campaign of "Runebound Chronicles: Maverick Ross" (set in Arbitage Academy, Book 1 era of Return of the Runebound Professor).
1. hostMysteryPayload: Callum Vance's true pre-swap history, what caused the body swap with Maverick Ross (college business major & gamer from Earth), who is quietly looking for Callum, and 5 concrete discoverable clues distributed across Arbitage.
2. afterlifePayload: The secret nature of the Hardcore Ironman Afterlife Threshold (guardian, trial mechanic, and escalating permanent cost for returning if HP hits 0).
Keep everything strictly grounded in early Book 1 lore without future spoilers. Return valid JSON with keys "hostMysteryPayload" and "afterlifePayload".`;

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.9,
          },
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text);
          if (parsed?.hostMysteryPayload && parsed?.afterlifePayload) {
            return {
              hostMysteryPayload: parsed.hostMysteryPayload,
              afterlifePayload: parsed.afterlifePayload,
            };
          }
        }
      }
    } catch {
      // Silently fall back to offline blind seal
    }
  }

  const mIdx = Math.floor(Math.random() * OFFLINE_MYSTERY_SEEDS.length);
  const aIdx = Math.floor(Math.random() * OFFLINE_AFTERLIFE_SEEDS.length);
  return {
    hostMysteryPayload: OFFLINE_MYSTERY_SEEDS[mIdx],
    afterlifePayload: OFFLINE_AFTERLIFE_SEEDS[aIdx],
  };
}

/**
 * Pure-Mystery Turn 1 Opening Scene:
 * Maverick has ZERO idea where he is, whose body he's in, what world this is,
 * what the four geometric hums inside his chest are, or what's in the bag across the room.
 */
export function getOpeningTurnResponse(): TurnResponse {
  return {
    narrative: `Maverick Ross came awake with the distinct, disorienting sensation that someone had stretched his skeleton overnight and forgotten to update the controls.

He sat up too fast, swung his legs off a narrow, lumpy mattress, and immediately clipped the crown of his skull against a low timber beam. The dull *thwack* rattled straight down his jaw. Worse, his feet didn't find the floorboards where a five-foot-eleven guy expected them to—his shins banged against a crude wooden plank-and-crate extension nailed clumsily onto the foot of the bedframe.

"What the hell..." Maverick muttered, lifting a hand to rub the fresh knot on his head—and froze.

That deep, rough voice wasn't his. Neither were the long, pale, corded forearms sticking out of the rolled cuffs of a coarse gray tunic. Even hunched over on the edge of the mattress, his knees nearly reached a scarred wooden desk across the cramped, peeling-plaster room. Wherever he was, it wasn't his apartment, it wasn't his campus dorm back on Earth, and this impossibly tall, lanky frame—easily over seven feet—wasn't his body.

Crisp morning light slanted through a small leaded window, catching dust motes above a porcelain washbasin with a cracked mirror, a battered leather bag slung over the back of a wooden chair, and a latched plank door. Somewhere muffled beyond the walls, footsteps clattered and iron bells began chiming in a steady, unfamiliar rhythm. Beneath it all, deep behind his sternum, four faint, distinct geometric impressions hummed like quiet tuning forks—alongside three empty spaces that felt strangely hollow.

Maverick exhaled slowly, forcing his pulse down. No panic. He had no idea where he was, whose skin he was wearing, or what was humming inside his chest—which meant he needed information before he opened that door.`,
    systemLogs: [
      "Location: Unfamiliar Room (Cramped, low timber rafters)",
      "Body: Unknown (7'2\" Lanky Build) — Proprioception feels off; arms and stride are far longer than expected",
      "Internal Sensation: 4 unidentified geometric imprints humming behind his sternum",
      "Visible Nearby: Cracked washbasin mirror, battered leather bag on chair, latched wooden door",
    ],
    proposedDelta: {
      minutesElapsed: 0,
      nextLocationId: "arbitage_host_dorm",
      activeSpeakerNpcId: null,
    },
    suggestedActions: [
      "Look into the cracked washbasin mirror to see whose face is staring back",
      "Search the battered leather bag draped over the wooden chair",
      "Close his eyes and focus on the four strange geometric hums inside his chest",
      "Press his ear to the latched wooden door and listen to what's outside",
    ],
  };
}

function buildGmSystemPrompt(
  state: GameState,
  playerInput: string,
  rollContext: RollContext | null
): string {
  const currentLoc = worldSlice.locations.find((l) => l.id === state.meta.locationId);
  const rankCeiling = RANK_POWER_CEILINGS[state.player.highestSoulRank] ?? RANK_POWER_CEILINGS[1];
  const bookCap = state.meta.currentBook ?? 1;

  const metNpcIds = Object.values(state.relationships)
    .filter((r) => r.met)
    .map((r) => r.npcId);

  const loreContext = buildGmLoreContext({
    currentBook: bookCap,
    locationId: state.meta.locationId,
    activeSpeakerNpcId: state.meta.activeSpeakerNpcId,
    playerInput,
    recentNarrativeText: state.chronicle
      .slice(-2)
      .map((c) => c.narrative)
      .join("\n"),
    canonCursor: state.gmState.canonCursor,
    metNpcIds,
  });

  const memoryBlock = buildMemoryPromptBlock(state);

  const knownList = Object.entries(DISCOVERY)
    .filter(([, flag]) => hasDiscovery(state, flag))
    .map(([k]) => k);
  const unknownList = Object.entries(DISCOVERY)
    .filter(([, flag]) => !hasDiscovery(state, flag))
    .map(([k, flag]) => `${k} (unlock via rippleFlagsAdded: "${flag}")`);

  return `You are the AI Game Master for "Runebound Chronicles: Maverick Ross", a parallel-canon LitRPG text adventure set in Book ${bookCap} of Return of the Runebound Professor.

CRITICAL MYSTERY RULE (ABSOLUTE TOP PRIORITY):
Maverick Ross is a college-age business major and gamer from Earth who JUST woke up with ZERO prior knowledge of this world, his host body, magic, runes, the academy, or the local economy.
- EVERYTHING he has not yet discovered MUST remain a genuine mystery!
- NEVER use in-world terms Maverick hasn't learned yet in prose OR systemLogs!
  - If WORLD_ARBITAGE is unknown, do NOT say "Arbitage Academy" or "General Track".
  - If LOCATION_DORM is unknown, do NOT say "Lower Commons Dormitory — Room 14".
  - If player.discoveredHostName is null, do NOT say "Callum" or "Callum Vance" unless an NPC speaks his name or he reads it in-scene.
  - If SOUL_MAGIC / RUNES_IDENTIFIED is unknown, do NOT say "Soul Space", "Rank 1", "Keystone", or name the runes "Fire/Wind/Lightning/Stone" until he focuses on them, tests them, or hears someone explain runes! Describe them perceptually (warm ember hum, restless draft, sharp static snap, heavy dense weight).
  - If CATCHPAPER_KNOWN is unknown, describe Catchpaper as "blank glossy parchment squares with faint ink-sheen" until someone tells him what they are.
  - If SCHEDULE_KNOWN is unknown, do NOT mention Professor Korr or 09:00 Foundational Rune Stability until he finds a schedule or someone tells him!
  - If CAMPUS_RUMORS is unknown, do NOT mention Skinwalkers or Magus Vermil until he reads a notice or overhears people!
- Whenever Maverick naturally discovers one of the unknown facts in-scene, emit the matching flag string in proposedDelta.rippleFlagsAdded so his UI unlocks progressively!

ALREADY DISCOVERED BY MAVERICK: ${knownList.length > 0 ? knownList.join(", ") : "NOTHING YET (Complete Blind Start)"}
STILL UNKNOWN TO MAVERICK: ${unknownList.join("; ")}

HARD RULES:
1. PERSPECTIVE: Strictly Third-Person Limited (Past Tense) anchored inside Maverick Ross's perception. NEVER reveal offscreen events or NPC private thoughts.
2. PROTAGONIST VOICE: Grounded college business major & gamer (formerly 5'11", red hair, medium build) suddenly stuck in a 7'2" lanky body. Dry humor, practical instincts, zero unearned exposition.
3. NOVEL-FIRST + CLEAN LOGS: Vivid 2-4 paragraph novel prose in "narrative". Keep numbers/clues/roll results strictly in "systemLogs" — and never spoil unknown jargon in systemLogs either.
4. SEPARATION OF POWERS: You may NEVER add, remove, or fuse runes inside player.soulSpace. Monster rune harvests ONLY go in proposedDelta.lootAlignments (100% Flawless Rank 1 runes in inventory.unattunedRunes).
5. POWER CEILING: Maverick is Rank ${state.player.highestSoulRank} (${rankCeiling.tierName}: ${rankCeiling.scaleSummary}). Trying high-rank feats triggers Overreach backlash.
6. FLUID CLOCK: Advance realistic minutes via proposedDelta.minutesElapsed.
7. BLIND-SEALED SECRETS (GM EYES ONLY — NEVER DUMP RAW TO PLAYER):
   - True Host Name: ${state.gmState.hostMystery.trueHostName} (Currently known to Maverick: ${state.player.discoveredHostName ?? "UNKNOWN"})
   - Sealed Host Mystery: ${JSON.stringify(state.gmState.hostMystery.hiddenPayload ?? {})}
   - Sealed Afterlife Threshold: ${JSON.stringify(state.gmState.ironman.afterlifePayload ?? {})}
8. INVESTIGATION BOARD & DURABLE MEMORY: Whenever Maverick uncovers a clue, quote, rumor, or pressing mystery, append an item to proposedDelta.pinsAdded. Use proposedDelta.memoryFactAdded sparingly ONLY when a major promise, binding deal, permanent discovery, or lasting consequence happens that future chapters must remember.
9. CANON FIREWALL (Book ${bookCap} — Cursor ${state.gmState.canonCursor}): Valid NPC IDs: ${loreContext.validNpcSummary}. Valid location IDs: ${worldSlice.locations.map((l) => l.id).join(", ")}. Valid monster IDs: ${worldSlice.monsters.map((m) => m.id).join(", ")}.
10. CURRENT STATE (Chapter ${state.storyMemory?.activeChapterNumber ?? 1}, Turn ${state.meta.turn}):
   - Clock: Day ${state.meta.clock.day} ${state.meta.clock.weekday} ${String(state.meta.clock.hour).padStart(2, "0")}:${String(state.meta.clock.minute).padStart(2, "0")}
   - Location ID: ${state.meta.locationId} (${currentLoc?.name ?? state.meta.locationId})
   - HP: ${state.player.hp}/${state.player.maxHp}, Soul Energy: ${state.player.soulEnergy}/${state.player.maxSoulEnergy}, Stability: ${state.player.soulStability}%, Scaffolding Damage: ${state.player.scaffoldingDamage}%
   - Currency: ${state.player.currency.gold}gp ${state.player.currency.silver}sp ${state.player.currency.copper}cp
   - Active Traits: ${state.player.physicalProfile.activeTraits.join(", ")}
   - Soul Space Runes: ${state.player.soulSpace.map((r) => `${r.name} (R${r.rank})`).join(", ")}
   - Inventory: Catchpaper x${state.player.inventory.catchpaper}, Items: ${state.player.inventory.items.join(", ")}
   - Encounter: ${state.encounter.active ? `${state.encounter.enemyName} (HP ${state.encounter.enemyHp}/${state.encounter.enemyMaxHp}, Exchange #${state.encounter.exchangeCount})` : "None"}
   - Hidden RollContext: ${rollContext ? JSON.stringify(rollContext) : "None"}

${memoryBlock}

${loreContext.promptBlock}

Return ONLY valid JSON matching TurnResponse:
{
  "narrative": "string",
  "systemLogs": ["string"],
  "proposedDelta": {
    "minutesElapsed": number,
    "hpDelta": number,
    "soulEnergyDelta": number,
    "soulStabilityDelta": number,
    "scaffoldingDamageDelta": number,
    "enemyHpDelta": number,
    "startEncounterMonsterId": string | null,
    "endEncounter": boolean,
    "discoveredHostName": string | null,
    "traitsAdded": string[],
    "traitsRemoved": string[],
    "pinsAdded": [{ "id": "string", "category": "physical_clue"|"npc_quote"|"open_question"|"canon_rumor", "title": "string", "detail": "string", "sourceLocationOrNpc": "string" }],
    "lootAlignments": [{ "alignment": "string", "rank": 1 }],
    "itemsAdded": string[],
    "itemsRemoved": string[],
    "catchpaperDelta": number,
    "currencyCopperDelta": number,
    "relationshipDeltas": [{ "npcId": "string", "affinityDelta": number, "suspicionDelta": number, "noteAdded": string | null }],
    "rippleFlagsAdded": string[],
    "memoryFactAdded": string | null,
    "nextPhase": "academy"|"expedition"|"crucible"|"afterlife",
    "nextLocationId": string | null,
    "activeSpeakerNpcId": string | null
  },
  "suggestedActions": ["string", "string", "string"]
}`;
}

async function callGeminiGm(
  apiKey: string,
  state: GameState,
  playerInput: string,
  rollContext: RollContext | null
): Promise<TurnResponse | null> {
  const recentHistory = state.chronicle
    .slice(-8)
    .map(
      (c) =>
        `[Turn ${c.turn} | ${c.locationId}] Player: ${c.playerInput}\nNarrative: ${c.narrative}`
    )
    .join("\n\n---\n\n");

  const userPrompt = `${recentHistory ? `RECENT CHRONICLE:\n${recentHistory}\n\n` : ""}PLAYER ACTION:\n${playerInput}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: buildGmSystemPrompt(state, playerInput, rollContext) }],
      },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.78,
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini GM HTTP ${res.status}`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;
  const parsed = JSON.parse(text) as TurnResponse;
  if (!parsed?.narrative || !parsed?.proposedDelta) return null;
  return {
    narrative: parsed.narrative,
    systemLogs: Array.isArray(parsed.systemLogs) ? parsed.systemLogs : [],
    proposedDelta: parsed.proposedDelta,
    suggestedActions:
      Array.isArray(parsed.suggestedActions) && parsed.suggestedActions.length > 0
        ? parsed.suggestedActions.slice(0, 4)
        : [
            "Look around carefully for more clues",
            "Test what he just noticed",
            "Check what lies beyond the door",
          ],
  };
}

/**
 * Progressive-Discovery Offline Story Engine:
 * Honors full fog-of-discovery so Maverick starts totally blind and uncovers
 * every detail organically through inspection, experimentation, and dialogue.
 */
function runOfflineTurn(
  state: GameState,
  playerInput: string,
  rollContext: RollContext | null
): TurnResponse {
  const lower = playerInput.toLowerCase();
  const loc = state.meta.locationId;
  const knowsMagic = hasDiscovery(state, DISCOVERY.SOUL_MAGIC);
  const knowsWorld = hasDiscovery(state, DISCOVERY.WORLD_ARBITAGE);
  const knowsSatchel = hasDiscovery(state, DISCOVERY.SATCHEL_SEARCHED);
  const overreach = detectOverreach(playerInput, state.player.highestSoulRank);

  // 1. Overreach guardrail
  if (overreach.detected) {
    const ceiling = RANK_POWER_CEILINGS[state.player.highestSoulRank] ?? RANK_POWER_CEILINGS[1];
    return {
      narrative: `Maverick pushed far too hard against the strange geometric hums inside his chest, trying to force something colossal through channels that felt barely wide enough for a spark.

The impressions behind his sternum hissed like cold water hitting hot cast iron. Instead of a world-shaking blast, only a ragged, sputtering spit of sparks and dry wind coughed off his knuckles, snapping back up his forearm with a nauseating jolt of recoil. Maverick stumbled half a pace, catching himself on his lanky frame while his ears rang. Whatever power lived inside this body, it had a brutal hard cap—and pushing past it hurt.`,
      systemLogs: [
        knowsMagic
          ? `[OVERREACH GUARDRAIL] Clamped to Rank ${state.player.highestSoulRank} (${ceiling.tierName}) ceiling.`
          : "[INTERNAL RECOIL] Pushing too hard fractured his focus — severe backlash felt.",
        "Equilibrium -10% · Internal Energy -12",
      ],
      proposedDelta: {
        minutesElapsed: 5,
        soulEnergyDelta: -12,
        soulStabilityDelta: -10,
      },
      suggestedActions: [
        "Steady his breathing and examine the smaller sensations carefully",
        "Search the room for clues before testing anything else",
        "Check what's beyond the wooden door",
      ],
    };
  }

  // 2. Active Combat — Cinematic Exchange Resolution
  if (state.encounter.active) {
    const enemyName = state.encounter.enemyName ?? "Unknown Beast";
    const monster = worldSlice.monsters.find((m) => m.id === state.encounter.enemyId);
    const total = rollContext?.effectiveTotal ?? 13;
    const isFlee = /\b(flee|retreat|run away|cannon|tether|escape)\b/i.test(lower);

    if (isFlee) {
      return {
        narrative: `Maverick didn't bother trading ego with a monster. He snapped a sharp burst of wind into the loose grit at the ${enemyName}'s feet, pivoted on his long stride, and sprinted back toward the basalt rise marking the recall perimeter.

His lanky legs ate ground faster than he expected once he stopped overthinking them, though his shoulder clipped an overhanging stone rib on the sprint back. Panting hard, he reached the safe line and let the tugging astral pull drag him back to the stone launch pad.`,
        systemLogs: [
          "Tactical Retreat — Disengaged from Combat",
          "Time +35 min · Returned to Launch Pad",
        ],
        proposedDelta: {
          minutesElapsed: 35,
          soulEnergyDelta: -8,
          endEncounter: true,
          nextPhase: "academy",
          nextLocationId: "transport_cannon_pad",
          activeSpeakerNpcId: "npc_tim",
        },
        suggestedActions: [
          "Catch his breath and ask Tim about safer hunting routes",
          "Head back to the market stalls to restock",
          "Return to the courtyard",
        ],
      };
    }

    const strongHit = total >= 14;
    const dmgToEnemy = strongHit ? 22 : total >= 9 ? 14 : 6;
    const dmgToPlayer = strongHit ? 6 : total >= 9 ? 12 : 20;
    const remainingHp = (state.encounter.enemyHp ?? 35) - dmgToEnemy;

    if (remainingHp <= 0) {
      const dropAlignment = monster?.dropPool[0] ?? "Wind";
      const hasCatchpaper = state.player.inventory.catchpaper > 0;
      return {
        narrative: `Maverick read the ${enemyName}'s lunge like a telegraphed boss wind-up, using every inch of his seven-foot-two reach to stay half a beat outside its kill zone. He snapped a sharp gust into a low flare of heat, blinding the beast's rush before bracing his heel in the ash and finishing the exchange with a crackling static arc.

The ${enemyName} hit the charred scrub hard and went still. A bright geometric shimmer drifted upward from its cooling body—a clean ${dropAlignment} sigil.${
          hasCatchpaper
            ? " Moving fast before the light frayed, Maverick yanked one of those glossy parchment squares from his satchel and slapped it over the floating shape. Ink flared gold across the sheet, sealing the sigil intact."
            : " Without any of that strange parchment left, he could only watch the floating light dissolve into the scorched breeze."
        }`,
        systemLogs: [
          `Exchange #${state.encounter.exchangeCount} — Victory! (${dmgToEnemy} dmg dealt, ${dmgToPlayer} dmg taken)`,
          hasCatchpaper
            ? `Sealed an unattuned ${dropAlignment} rune onto parchment`
            : "No parchment left — the floating sigil dissipated.",
          "Time +20 min",
        ],
        proposedDelta: {
          minutesElapsed: 20,
          hpDelta: -dmgToPlayer,
          soulEnergyDelta: -14,
          enemyHpDelta: -dmgToEnemy,
          endEncounter: true,
          rippleFlagsAdded: [DISCOVERY.SOUL_MAGIC, DISCOVERY.RUNES_IDENTIFIED],
          ...(hasCatchpaper
            ? {
                catchpaperDelta: -1,
                lootAlignments: [{ alignment: dropAlignment, rank: 1 }],
              }
            : {}),
        },
        suggestedActions: [
          "Focus inward to inspect the newly sealed rune",
          "Return to the launch pad before pushing his luck",
          "Scout deeper along the scorched ridge for another creature",
        ],
      };
    }

    return {
      narrative: `Maverick committed to the exchange, bracing his long frame against the cracked basalt and channeling his instincts in a tight sequence. ${
        strongHit
          ? `His timing and reach paid off cleanly—staggering the ${enemyName} backward across the cinders while he took only a grazing claw across his sleeve.`
          : `His unfamiliar center of gravity betrayed him by half a step. His counter clipped the ${enemyName} hard enough to draw smoke and a snarl, but its follow-through raked painfully across his ribs before he could roll clear.`
      }

The ${enemyName} circled low through the ash, hurt and wary, gearing up for the decisive next exchange.`,
      systemLogs: [
        `Exchange #${state.encounter.exchangeCount} — Dealt ${dmgToEnemy} dmg · Took ${dmgToPlayer} HP`,
        `Enemy Remaining HP: ${remainingHp}/${state.encounter.enemyMaxHp ?? 35}`,
      ],
      proposedDelta: {
        minutesElapsed: 6,
        hpDelta: -dmgToPlayer,
        soulEnergyDelta: -10,
        enemyHpDelta: -dmgToEnemy,
      },
      suggestedActions: [
        "Combo gust + spark to blind its flank and finish with a grounded arc",
        "Use his 7'2\" reach and solid footing to bait its lunge and counter-strike",
        "Disengage and sprint back toward the recall perimeter",
      ],
    };
  }

  // 3. Focusing inward on the 4 strange geometric hums (unlocks magic & identifies the 4 runes!)
  if (
    /\b(focus|chest|sternum|hum|hums|imprint|imprints|geometric|inward|meditate|magic|power|test.*rune|sense.*inside)\b/i.test(
      lower
    )
  ) {
    return {
      narrative: `Maverick sat still on the edge of the bed, shut his eyes, and leaned his attention inward toward the strange hum behind his ribs.

The instant he focused, the darkness behind his eyelids snapped into sharp geometric relief. Floating in an unseen inner chamber—a neat heptagonal ring of seven equal spaces—sat four bright, razor-crisp sigils, with three empty voids beside them. As his mind brushed each shape, an unmistakable physical impression answered back: the dry crackle of **Fire**, the restless pull of **Wind**, the needle-sharp snap of **Lightning**, and the stubborn, grounded weight of **Stone**.

He opened his eyes and held up his right hand, nudging just a hair of attention toward the warm sigil. A tiny, obedient bead of orange flame flickered an inch above his calloused thumb—no bigger than a lighter spark, cleanly contained—before he snapped his hand shut in shock and snuffed it out.

*Okay,* Maverick thought, staring at his faintly singed fingertip. *Actual magic. Four clean elemental symbols sitting in a seven-slot ring inside my head. Definitely not Kansas anymore.*`,
      systemLogs: [
        "Discovery Unlocked: Inner Geometric Space & 4 Elemental Runes identified (Fire, Wind, Lightning, Stone)",
        "Crucible Tab Unlocked: You can now inspect and experiment with your 7-slot ring",
        "Time +8 min · Internal Energy -2",
      ],
      proposedDelta: {
        minutesElapsed: 8,
        soulEnergyDelta: -2,
        rippleFlagsAdded: [DISCOVERY.SOUL_MAGIC, DISCOVERY.RUNES_IDENTIFIED],
        pinsAdded: [
          {
            id: "pin_inner_ring",
            category: "open_question",
            title: "Four Elemental Sigils in a 7-Slot Ring",
            detail:
              "Behind his sternum sits an inner space holding 4 crisp geometric runes (Fire, Wind, Lightning, Stone) with 3 empty slots remaining. Still unclear what happens if all 7 fill up.",
            sourceLocationOrNpc: "Personal Experiment",
          },
        ],
      },
      suggestedActions: [
        knowsSatchel
          ? "Press his ear to the wooden door and peek out into the hallway"
          : "Search the battered leather bag draped over the wooden chair",
        "Check his reflection in the cracked washbasin mirror",
        "Open the Crucible tab to examine the 7-slot ring more closely",
      ],
    };
  }

  // 4. Searching the battered leather bag in the room (reveals coins, ledger, token, mysterious glossy parchment—NOT calling it Catchpaper yet!)
  if (
    loc === "arbitage_host_dorm" &&
    /\b(bag|satchel|ledger|token|brass|inspect|rummage|desk|search|clue|inventory|belongings|pockets)\b/i.test(
      lower
    )
  ) {
    return {
      narrative: `Maverick ducked clear of the low rafter and hauled the battered leather bag onto the scarred desk, emptying it piece by piece.

First came a small drawstring pouch holding nine dull metal coins—one pale silver piece and eight tarnished copper ones, stamped with an unfamiliar crest. Next came two crisp, folded squares of oddly glossy parchment that felt faintly slick with static, though both sheets were completely blank. Finally, he pulled out a stitched pocket ledger, a cracked brass disc stamped with worn grooves, and a crumpled slip of paper folded into the side seam.

Flipping open the pocket ledger, Maverick scanned tight, hurried handwriting listing small deliveries: *2 cp — North Hall ink parcel; 3 cp — Arcade parcel to G.M.* Stamped inside the front cover were the faded initials **"C.V."**—and on the last page, closed in a rush, sat an undated midnight scribble: *"Outer perimeter marker. Bring brass token. Do NOT log at Cannon Pad."*

When his thumb brushed the cracked brass disc, a faint static tingle jumped up his knuckle—eerily similar to the uneasy tremor humming inside his own chest. On the crumpled slip of paper sat a printed room number—**Lower Commons, Room 14**—and a cramped weekly schedule listing a **09:00 Monday** session in North Hall.`,
      systemLogs: [
        "Discovery Unlocked: Satchel Contents, Coin Pouch (1 silver, 8 copper), Room Identity (Lower Commons, Room 14), and Weekly Schedule Slip",
        "Unknown Item Found: 2× Blank Glossy Parchment Squares (purpose unknown)",
        "Investigation Board Updated: 2 physical clues pinned",
        "Time +10 min",
      ],
      proposedDelta: {
        minutesElapsed: 10,
        rippleFlagsAdded: [
          DISCOVERY.SATCHEL_SEARCHED,
          DISCOVERY.CURRENCY_KNOWN,
          DISCOVERY.LOCATION_DORM,
          DISCOVERY.SCHEDULE_KNOWN,
          DISCOVERY.CLOCK_KNOWN,
        ],
        pinsAdded: [
          {
            id: "pin_errand_ledger",
            category: "physical_clue",
            title: "Initialed Errand Ledger ('C.V.')",
            detail:
              "Tracks small deliveries for 'G.M.' and ends on an unlogged midnight entry referencing an outer perimeter marker, a brass token, and a 'Cannon Pad'.",
            sourceLocationOrNpc: "Lower Commons — Room 14",
          },
          {
            id: "pin_brass_token",
            category: "physical_clue",
            title: "Cracked Brass Token",
            detail:
              "Fractured brass disc giving off a faint static tingle that resonates oddly with the hum inside Maverick's chest.",
            sourceLocationOrNpc: "Lower Commons — Room 14",
          },
        ],
      },
      suggestedActions: [
        "Look into the cracked washbasin mirror to see whose face is staring back",
        knowsMagic
          ? "Peek out through the wooden door into the hallway"
          : "Close his eyes and focus on the four strange geometric hums inside his chest",
        "Open the door and see who lives in the hallway outside",
      ],
    };
  }

  // 5. Mirror check in Room 14
  if (
    loc === "arbitage_host_dorm" &&
    /\b(mirror|reflection|washbasin|face|body|reach|stretch)\b/i.test(lower)
  ) {
    return {
      narrative: `Maverick ducked beneath the low crossbeam and leaned over the porcelain washbasin, squinting into the silvered glass split diagonally by a hairline crack.

A complete stranger stared back. Pale, sharp-jawed, dark hollows smudged under tired gray eyes, dark hair falling messy over a brow that sat a full foot higher off the floor than Maverick's old five-foot-eleven self. None of his red hair, none of his old shoulders—just an impossibly lean, seven-foot-two frame whose collarbones pushed against a coarse gray tunic.

He tested his reach carefully, spreading his arms until his fingertips brushed opposite plaster walls without even locking his elbows. Clumsy in tight rooms, sure—his brain kept misjudging doorframes and rafters by three inches—but in an open space, that wingspan was absurd.`,
      systemLogs: [
        "Investigation Board Updated: Open Question logged",
        "Time +7 min · Still adjusting to 7'2\" frame (Proprioception Shock active)",
      ],
      proposedDelta: {
        minutesElapsed: 7,
        pinsAdded: [
          {
            id: "pin_host_appearance",
            category: "open_question",
            title: "Stranger in the Mirror (7'2\" Build)",
            detail:
              "Exhausted, sharp-jawed young man with dark hair and gray eyes—nothing like Maverick's original 5'11\" red-haired Earth body.",
            sourceLocationOrNpc: "Unfamiliar Room",
          },
        ],
      },
      suggestedActions: [
        knowsSatchel
          ? "Open the latched wooden door and see who's in the hallway"
          : "Search the battered leather bag draped over the wooden chair",
        knowsMagic
          ? "Open the latched wooden door and step out into the hallway"
          : "Close his eyes and focus on the four strange geometric hums inside his chest",
        "Listen at the wooden door before stepping outside",
      ],
    };
  }

  // 6. Listening at / stepping out the wooden door -> Meeting Bramwell 'Bram' Oakhart!
  if (
    /\b(door|hallway|neighbor|room 15|bram|knock|listen|peek|step out|outside|corridor)\b/i.test(
      lower
    ) &&
    (loc === "arbitage_host_dorm" || loc === "arbitage_courtyard") &&
    !/\b(courtyard|notice board|plaza)\b/i.test(lower)
  ) {
    const alreadyMet = state.relationships["npc_bram"]?.met;
    return {
      narrative: alreadyMet
        ? `Bramwell Oakhart hovered outside Room 15 with ink smudged across his cuff and a rolled parchment tucked under one arm. "Still waking up, Callum? Come on—if we're late to North Hall, Korr's going to lock the upper doors and dock us half a grade just for breathing."`
        : `Maverick eased the iron latch back and cracked the wooden door open, remembering just in time to duck his chin beneath the low lintel.

The narrow wooden corridor smelled of damp cedar and candle wax. Across the hallway, another door swung open simultaneously—and a sandy-haired guy his own age in a patched dark tunic nearly walked straight into Maverick's ribs. He blinked up, grinning sheepishly while clutching a rolled parchment with ink-stained fingers.

"Whoa—easy there, Callum!" the guy laughed, hitching his strap. "Did you sleep at all, or did Gideon work you past curfew again? You look like you forgot how tall your own doorway is. Come on—Arbitage doesn't hand out free dorm and dining plans to guys who miss Professor Korr's Monday nine o'clock, and there's a fresh faculty notice out in the courtyard about those Skinwalker warnings. You walking over with me, or still grabbing your Catchpaper?"

*Callum. Arbitage. A free dorm and dining plan. Professor Korr at nine. Skinwalkers.* Maverick kept his expression carefully blank, filing every single word away like an emergency briefing. *Okay. Don't blink. Act like you belong here.*`,
      systemLogs: [
        "Discovery Unlocked: Host Name ('Callum'), Setting (Arbitage Academy), Student Plan Active, and Schedule Context",
        "Active Speaker: Bramwell 'Bram' Oakhart (Hallway Neighbor, Room 15)",
        "Investigation Board Updated: Bram's comment about Gideon & curfew pinned",
        "Time +10 min",
      ],
      proposedDelta: {
        minutesElapsed: 10,
        discoveredHostName: state.player.discoveredHostName ?? "Callum Vance",
        activeSpeakerNpcId: "npc_bram",
        rippleFlagsAdded: [
          DISCOVERY.LOCATION_DORM,
          DISCOVERY.WORLD_ARBITAGE,
          DISCOVERY.STUDENT_PLAN_KNOWN,
          DISCOVERY.SCHEDULE_KNOWN,
          DISCOVERY.CLOCK_KNOWN,
          DISCOVERY.CATCHPAPER_KNOWN,
        ],
        relationshipDeltas: [
          {
            npcId: "npc_bram",
            affinityDelta: 2,
            suspicionDelta: 0,
            noteAdded: "Greeted Maverick as Callum outside Room 14.",
          },
        ],
        pinsAdded: [
          {
            id: "pin_bram_quote",
            category: "npc_quote",
            title: "Neighbor Mentions Gideon, Curfew & Skinwalkers",
            detail:
              "Bramwell 'Bram' Oakhart called Maverick 'Callum', asked if Gideon worked him past curfew, and warned about a fresh faculty Skinwalker notice in the courtyard.",
            sourceLocationOrNpc: "Bramwell 'Bram' Oakhart",
          },
        ],
      },
      suggestedActions: [
        "Play it cool and walk with Bram out to Arbitage Courtyard",
        "Casually ask Bram what Gideon had him running last night without sounding clueless",
        "Head straight toward North Hall for Professor Korr's 09:00 class",
        "Slip back inside briefly to finish checking his room first",
      ],
    };
  }

  // 7. Arbitage Courtyard & Notice Board
  if (/\b(courtyard|notice board|walk with bram|plaza)\b/i.test(lower)) {
    return {
      narrative: `Cool morning air swept across the broad flagstones of Arbitage Courtyard. Streams of students in navy, slate, and patched scholarship coats crossed between sparring circles and tall stone lecture halls, their chatter echoing off the arches.

Near the central archway, a heavy timber notice board stood papered with parchment slips. Pinned dead-center on stiff cream stock sat a fresh faculty proclamation stamped with the academy crest: **PRECAUTIONARY ADVISORY — REPORT UNCHARACTERISTIC CONDUCT, MEMORY LAPSES, OR SUSPICIOUS CAMPUS ACTIVITY TO FACULTY IMMEDIATELY.** Beside it, two students murmured in low voices about a disgraced instructor named Magus Vermil surviving some border-woods ambush and showing up back on campus acting completely unlike himself.

Maverick shoved his hands into his pockets, quietly appreciating the terrible timing. Waking up in someone else's seven-foot-two frame during an active campus shapeshifter warning meant zero margin for sloppy bluffs.`,
      systemLogs: [
        "Discovery Unlocked: Arbitage Courtyard & Early Campus Rumors",
        "Investigation Board Updated: Skinwalker Advisory & Vermil Rumor pinned",
        "Time +12 min",
      ],
      proposedDelta: {
        minutesElapsed: 12,
        nextLocationId: "arbitage_courtyard",
        nextPhase: "academy",
        activeSpeakerNpcId: null,
        rippleFlagsAdded: [
          DISCOVERY.WORLD_ARBITAGE,
          DISCOVERY.CAMPUS_RUMORS,
          DISCOVERY.CLOCK_KNOWN,
        ],
        pinsAdded: [
          {
            id: "pin_skinwalker_notice",
            category: "canon_rumor",
            title: "Faculty Skinwalker Precaution Active",
            detail:
              "Official notice warns students to report uncharacteristic behavior or strange memory gaps to faculty immediately.",
            sourceLocationOrNpc: "Arbitage Courtyard Notice Board",
          },
          {
            id: "pin_vermil_rumor",
            category: "canon_rumor",
            title: "Rumor: Magus Vermil's Strange Return",
            detail:
              "Students whisper that disgraced Rank 1 instructor Magus Vermil survived a border-woods ambush and is acting weirdly pragmatic.",
            sourceLocationOrNpc: "Arbitage Courtyard",
          },
        ],
      },
      suggestedActions: [
        "Head into North Hall for Professor Korr's 09:00 lecture",
        "Walk toward the Outer Arcade & Market Stalls to find Gideon",
        "Check out the stone launch platform people call the Transport Cannon Pad",
        "Return to Lower Commons Room 14",
      ],
    };
  }

  // 8. Professor Korr's Lecture Hall
  if (/\b(korr|lecture|north hall|class|theory|stability|attend)\b/i.test(lower)) {
    const minutesToNine =
      state.meta.clock.hour < 9
        ? (9 - state.meta.clock.hour) * 60 - state.meta.clock.minute
        : 0;
    const elapsed = minutesToNine + 90;
    return {
      narrative: `Maverick ducked through the tall oak doors of North Hall and wedged his knees under a scarred amphitheater bench near the back row—still sitting a head taller than everyone around him.

At the stroke of nine, Professor Helena Korr strode to the slate lectern, silver-streaked dark hair pinned tight with a bronze hairpin and chalk dust already lining her navy cuff. She didn't waste breath on pleasantries.

"Seven slots," Korr barked, rapping chalk sharply against a heptagonal diagram. "Not six, not eight, and none of that imaginary 'core rune' nonsense from cheap frontier pamphlets. Every Rank 1 rune in your Soul Space is already Flawless—stop blaming your ingredients when your intent is muddy. You do not earn a Keystone until you ascend seven runes cleanly into Rank 2. Vance—sit up straight, you're blocking two rows behind you, and tell me why four clashing alignments bleed efficiency."

Every piece clicked into place in Maverick's head at once—*Soul Space, Rank 1, seven equal slots, no Keystone until Rank 2.* He leaned forward, answering in blunt gamer optimization terms: too many competing tags dilute synergy and waste output. Korr's brow ticked up a fraction of an inch in surprise before she drove the hall through ninety grueling minutes of stability drills.`,
      systemLogs: [
        `Time +${elapsed} min · Attended Foundational Rune Stability (North Hall)`,
        "Discovery Unlocked: Full Rune System Mechanics (Soul Space, Rank 1 Flawless, Rank 2 Auto-Keystone)",
        "Active Speaker: Professor Helena Korr (Affinity +4) · Soul Stability +4%",
      ],
      proposedDelta: {
        minutesElapsed: elapsed,
        soulStabilityDelta: 4,
        nextLocationId: "general_lecture_hall",
        nextPhase: "academy",
        activeSpeakerNpcId: "npc_korr",
        discoveredHostName: state.player.discoveredHostName ?? "Callum Vance",
        rippleFlagsAdded: [
          DISCOVERY.WORLD_ARBITAGE,
          DISCOVERY.SOUL_MAGIC,
          DISCOVERY.RUNES_IDENTIFIED,
          DISCOVERY.SCHEDULE_KNOWN,
          DISCOVERY.CLOCK_KNOWN,
        ],
        relationshipDeltas: [
          {
            npcId: "npc_korr",
            affinityDelta: 4,
            suspicionDelta: 0,
            noteAdded: "Gave a sharp, practical answer on alignment drag during Monday lecture.",
          },
        ],
      },
      suggestedActions: [
        "Walk to the Outer Arcade & Market Stalls to meet Gideon Marsh",
        "Head to Arbitage Courtyard to check the notice board",
        "Visit the Astral Transport Cannon Pad",
      ],
    };
  }

  // 9. Campus Market & Gideon Marsh
  if (/\b(market|gideon|g\.m\.|arcade|broker|catchpaper|shop|haggle|courier)\b/i.test(lower)) {
    const buyingCatchpaper = /\b(buy|purchase|haggle|catchpaper)\b/i.test(lower);
    const canAfford =
      state.player.currency.gold * 100 +
        state.player.currency.silver * 10 +
        state.player.currency.copper >=
      5;

    if (buyingCatchpaper && canAfford) {
      return {
        narrative: `Maverick leaned an elbow onto the counter and eyed Gideon's stack of glossy Catchpaper with the calm calculation of a business major who had read too many supply-chain case studies.

"Five copper a sheet for off-peak stock, Gideon," Maverick said evenly, sliding the coins out where they caught the lantern light. "Half the General Track won't touch the outer grounds until exam week. Move volume now instead of sitting on inventory."

Gideon Marsh paused, brass coin scale tilted between his fingers, the weathered scar over his eyebrow creasing into an appreciative smirk. "Heh. Look at Callum growing teeth overnight. Fine—five copper, one sheet, no refunds if you scorch it. Swing back at 16:30 if you want a courier run for real silver."`,
        systemLogs: [
          "Time +15 min · Negotiated Catchpaper discount with Gideon Marsh",
          "Currency -5 cp · Inventory: +1 Catchpaper · Gideon Affinity +5",
        ],
        proposedDelta: {
          minutesElapsed: 15,
          currencyCopperDelta: -5,
          catchpaperDelta: 1,
          nextLocationId: "campus_market",
          activeSpeakerNpcId: "npc_gideon",
          discoveredHostName: state.player.discoveredHostName ?? "Callum Vance",
          rippleFlagsAdded: [
            DISCOVERY.CURRENCY_KNOWN,
            DISCOVERY.CATCHPAPER_KNOWN,
            DISCOVERY.WORLD_ARBITAGE,
          ],
          relationshipDeltas: [
            {
              npcId: "npc_gideon",
              affinityDelta: 5,
              suspicionDelta: 0,
              noteAdded: "Negotiated a clean 5cp discount on Catchpaper.",
            },
          ],
        },
        suggestedActions: [
          "Ask Gideon carefully about the cracked brass token and last night's courier drop",
          "Walk over to the Astral Transport Cannon Pad",
          "Head back to Arbitage Courtyard",
        ],
      };
    }

    return {
      narrative: `Canopied stalls crowded the stone colonnade of the Outer Arcade, smelling of parchment glue, scorched hide, and cheap spiced tea.

Behind a narrow oak counter weighed down with brass scales and neat stacks of glossy square parchment—labeled *Catchpaper — Seals Rank 1 Monster Runes*—a lean, scarred broker glanced up as Maverick's lanky shadow fell across his ledger. Shrewd amber eyes flicked from Maverick's face down to the worn satchel at his hip.

"Well, well—Vance," Gideon Marsh drawled, tapping a knuckle against the counter. "Thought you'd slept through morning bell. Catchpaper's six copper a sheet today, five if you make a half-decent argument, and my courier board opens at 16:30 if you're trying to earn actual silver. You buying, selling, or bringing back that brass transit receipt you owed me?"`,
      systemLogs: [
        "Discovery Unlocked: Catchpaper Purpose & Market Coin Rates",
        "Active Speaker: Gideon Marsh (Campus Market & Catchpaper Broker)",
        "Time +15 min",
      ],
      proposedDelta: {
        minutesElapsed: 15,
        nextLocationId: "campus_market",
        nextPhase: "academy",
        activeSpeakerNpcId: "npc_gideon",
        discoveredHostName: state.player.discoveredHostName ?? "Callum Vance",
        rippleFlagsAdded: [
          DISCOVERY.WORLD_ARBITAGE,
          DISCOVERY.CURRENCY_KNOWN,
          DISCOVERY.CATCHPAPER_KNOWN,
        ],
        relationshipDeltas: [
          {
            npcId: "npc_gideon",
            affinityDelta: 1,
            suspicionDelta: 0,
            noteAdded: "Met at the Outer Arcade; asked about a brass transit receipt.",
          },
        ],
        pinsAdded: [
          {
            id: "pin_gideon_receipt",
            category: "npc_quote",
            title: "Gideon Expects a Brass Transit Receipt",
            detail:
              "Gideon Marsh asked Maverick for a 'brass transit receipt' Callum supposedly owed him from a recent run.",
            sourceLocationOrNpc: "Gideon Marsh",
          },
        ],
      },
      suggestedActions: [
        "Haggle with Gideon to buy a sheet of Catchpaper for 5 copper",
        "Question Gideon carefully about the brass transit receipt without blowing cover",
        "Head to the Astral Transport Cannon Pad",
      ],
    };
  }

  // 10. Transport Cannon Pad & Tim
  if (
    /\b(cannon|tim|launch pad|pad)\b/i.test(lower) &&
    !/\b(scorched|hunt|launch into|fire the cannon)\b/i.test(lower)
  ) {
    return {
      narrative: `The stone launch platform smelled of ozone, hot brass, and scrubbed limestone. At its center stood a massive inscribed launch ring surrounded by ticking brass gauges, where a sturdy technician in heavy canvas gloves adjusted a regulator valve.

Tim looked up as Maverick approached, squinting into the glare with calm, weathered eyes. "Morning, Callum. Early to be eyeing the Transport Cannon, isn't it? Default tether's set to twenty-four hours as usual—outer Scorched Acres fringe is clear for Rank 1 runs, three copper for launch alignment if you're hunting. Just don't push past the basalt ridges solo unless you want me reeling back an empty coat."`,
      systemLogs: [
        "Time +15 min · Location: Astral Transport Cannon Pad",
        "Active Speaker: Tim (Transport Cannon Operator)",
      ],
      proposedDelta: {
        minutesElapsed: 15,
        nextLocationId: "transport_cannon_pad",
        nextPhase: "academy",
        activeSpeakerNpcId: "npc_tim",
        discoveredHostName: state.player.discoveredHostName ?? "Callum Vance",
        rippleFlagsAdded: [DISCOVERY.WORLD_ARBITAGE, DISCOVERY.CURRENCY_KNOWN],
        relationshipDeltas: [
          {
            npcId: "npc_tim",
            affinityDelta: 1,
            suspicionDelta: 0,
            noteAdded: "Checked in at the Astral Transport Cannon Pad.",
          },
        ],
      },
      suggestedActions: [
        "Pay 3 copper to launch to the Scorched Acres — Outer Fringe",
        "Ask Tim if he saw Callum near the brass gauges late last night",
        "Head back to the Outer Arcade & Market Stalls",
      ],
    };
  }

  // 11. Launching into Scorched Acres -> Cinematic Exchange Combat!
  if (/\b(scorched|hunt|launch|expedition|monster|fight|combat|scout deeper)\b/i.test(lower)) {
    const monster =
      worldSlice.monsters[Math.floor(Math.random() * worldSlice.monsters.length)];
    return {
      narrative: `The launch ring hummed to a bone-rattling crescendo—and snapped Maverick across miles of scorched air in a single stomach-dropping blink.

He landed staggering on cracked basalt overlooking charred scrubland under a bruised slate sky. Before his equilibrium even finished settling, loose scree rattled twenty paces to his left.

A **${monster.name}** coiled low across a jagged basalt rib, eyes locked onto Maverick's silhouette. No tutorial popups, no respawn timer—just claws, basalt, and whatever instincts and a seven-foot-two wingspan could buy him.`,
      systemLogs: [
        "Time +30 min · Arrived at Scorched Acres — Outer Fringe (24h Return Tether Active)",
        `[COMBAT STARTED] ${monster.name} (Rank ${monster.rank} · ${monster.maxHp} HP)`,
      ],
      proposedDelta: {
        minutesElapsed: 30,
        currencyCopperDelta: loc === "transport_cannon_pad" ? -3 : 0,
        nextPhase: "expedition",
        nextLocationId: "scorched_acres_fringe",
        activeSpeakerNpcId: null,
        startEncounterMonsterId: monster.id,
      },
      suggestedActions: [
        "Chain Wind + Fire to blind its approach and strike with a grounded Lightning arc",
        "Brace with Stone footing and use his 7'2\" reach to punish its lunge",
        "Create distance with a sharp gust and retreat toward the recall perimeter",
      ],
    };
  }

  // Generic grounded fallback respecting Fog-of-Discovery!
  const currentLocObj = worldSlice.locations.find((l) => l.id === loc);
  const safeLocName =
    loc === "arbitage_host_dorm" && !hasDiscovery(state, DISCOVERY.LOCATION_DORM)
      ? "the unfamiliar room"
      : currentLocObj?.name ?? "the area";

  return {
    narrative: `Maverick paused in ${safeLocName}, testing his move — "${playerInput}" — with the cautious, low-profile rhythm of someone still piecing together the rules of a world he didn't ask to wake up in.

${
      rollContext
        ? rollContext.outcomeBand === "critical_success" ||
          rollContext.outcomeBand === "success"
          ? "His timing and long reach paid off cleanly, letting him probe his surroundings carefully without drawing unwanted attention."
          : "He moved half a beat clumsier than intended in this seven-foot-two frame, catching a cuff on the edge of the timber, though he recovered quickly."
        : "Quiet details continued to settle into place around him while he weighed what to examine next."
    }

(Tip: Add a Gemini API key in **Settings** anytime for fully dynamic AI Game Master improvisation on every custom action, or keep investigating clues, dialogue, and locations offline.)`,
    systemLogs: [
      `Time +8 min · Location: ${knowsWorld || hasDiscovery(state, DISCOVERY.LOCATION_DORM) ? currentLocObj?.name ?? loc : "Unfamiliar Room"}`,
      ...(rollContext
        ? [
            `Hidden Check: ${rollContext.outcomeBand.replace("_", " ").toUpperCase()} (Total ${rollContext.effectiveTotal})`,
          ]
        : []),
    ],
    proposedDelta: {
      minutesElapsed: 8,
    },
    suggestedActions: [
      knowsSatchel
        ? "Open the door and see who is out in the hallway"
        : "Search the battered leather bag on the chair",
      knowsMagic
        ? "Check the cracked washbasin mirror"
        : "Focus inward on the four strange geometric hums inside his chest",
      knowsWorld
        ? "Head out to Arbitage Courtyard"
        : "Listen at the wooden door to see what's beyond this room",
    ],
  };
}

export async function runGmTurn(
  state: GameState,
  playerInput: string,
  rollContext: RollContext | null,
  geminiApiKey?: string
): Promise<{ response: TurnResponse; usedGemini: boolean; fallbackNote?: string }> {
  const apiKey = geminiApiKey?.trim();
  if (apiKey) {
    try {
      const live = await callGeminiGm(apiKey, state, playerInput, rollContext);
      if (live) {
        return { response: live, usedGemini: true };
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gemini request failed";
      const offline = runOfflineTurn(state, playerInput, rollContext);
      return {
        response: offline,
        usedGemini: false,
        fallbackNote: `Live GM unavailable (${msg}) — resolved via Offline Story Engine.`,
      };
    }
  }

  return {
    response: runOfflineTurn(state, playerInput, rollContext),
    usedGemini: false,
  };
}

export function getPublicCanonBeat(cursorId: string, currentBook = 1) {
  const beat = canonBeats.beats.find((b) => b.id === cursorId);
  if (beat) {
    return {
      id: beat.id,
      title: beat.title,
      phase: beat.phase,
      timeWindow: beat.timeWindow,
      publicVisibility: beat.publicVisibility,
    };
  }
  const book1Gate = getBook1EventGates(false).find((g) => g.id === cursorId);
  if (book1Gate) {
    return {
      id: book1Gate.id,
      title: book1Gate.title,
      phase: book1Gate.phase,
      timeWindow: book1Gate.timeWindow,
      publicVisibility: book1Gate.publicVisibility,
    };
  }
  const timeline = getTimelineForBook(currentBook, false);
  const milestone = timeline.milestones.find((m) => m.id === cursorId);
  if (!milestone) return null;
  return {
    id: milestone.id,
    title: milestone.title,
    phase: milestone.phase,
    timeWindow: milestone.timeWindow,
    publicVisibility: milestone.publicVisibility,
  };
}
