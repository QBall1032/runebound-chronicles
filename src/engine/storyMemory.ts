import type {
  ChapterSummary,
  ChronicleEntry,
  GameState,
  StoryMemoryState,
} from "./types";
import worldSlice from "../data/world-slice.json";
import { resolvePublicNpcCard } from "./loreArchivist";
import { DISCOVERY, hasDiscovery } from "./discoveries";

export const AUTO_CHAPTER_TURN_INTERVAL = 8;
export const MIN_MANUAL_CHAPTER_TURNS = 2;

export function buildDefaultStoryMemory(): StoryMemoryState {
  return {
    chapters: [],
    activeChapterNumber: 1,
    activeChapterStartTurn: 1,
    lastSummarizedTurn: 0,
    rollingSynopsis: "",
    persistentFacts: [],
  };
}

export function getUnsummarizedTurns(state: GameState): ChronicleEntry[] {
  const start = state.storyMemory?.activeChapterStartTurn ?? 1;
  return state.chronicle.filter(
    (c) => c.turn >= start && c.turn <= state.meta.turn
  );
}

function resolveFogSafeLocationLabel(state: GameState, locationId: string): string {
  if (
    locationId === "arbitage_host_dorm" &&
    !hasDiscovery(state, DISCOVERY.LOCATION_DORM)
  ) {
    return "Unfamiliar Room";
  }
  const found = worldSlice.locations.find((l) => l.id === locationId);
  return found ? found.name.split("—")[0].trim() : locationId;
}

/**
 * Builds the long-term campaign memory packet injected into every live GM prompt.
 * Strictly grounded in played history, NPC impressions, Investigation pins, and player scratchpad.
 */
export function buildMemoryPromptBlock(state: GameState): string {
  const mem = state.storyMemory ?? buildDefaultStoryMemory();
  const bookCap = state.meta.currentBook ?? 1;
  const sections: string[] = [];

  if (mem.rollingSynopsis.trim()) {
    sections.push(`- STORY SO FAR (Rolling Synopsis): ${mem.rollingSynopsis.trim()}`);
  }

  if (mem.chapters.length > 0) {
    const chapterLines: string[] = [];
    const olderCutoff = Math.max(0, mem.chapters.length - 6);
    mem.chapters.forEach((ch, idx) => {
      if (idx < olderCutoff) {
        chapterLines.push(
          `  * Chapter ${ch.chapterNumber} "${ch.title}" (Turns ${ch.turnStart}-${ch.turnEnd}, Days ${ch.dayStart}-${ch.dayEnd}): ${ch.summary}`
        );
      } else {
        const hooks =
          ch.promisesAndHooks.length > 0
            ? ` | Open Hooks: ${ch.promisesAndHooks.join("; ")}`
            : "";
        chapterLines.push(
          `  * Chapter ${ch.chapterNumber} "${ch.title}" (Turns ${ch.turnStart}-${ch.turnEnd}, Days ${ch.dayStart}-${ch.dayEnd}): ${ch.summary}${hooks}`
        );
      }
    });
    sections.push(`- CHAPTER LEDGER (${mem.chapters.length} sealed):\n${chapterLines.join("\n")}`);
  }

  if (mem.persistentFacts.length > 0) {
    sections.push(
      `- DURABLE STORY FACTS & PROMISES:\n${mem.persistentFacts
        .map((f) => `  * ${f}`)
        .join("\n")}`
    );
  }

  const metRels = Object.values(state.relationships).filter((r) => r.met);
  if (metRels.length > 0) {
    const relLines = metRels.map((r) => {
      const card = resolvePublicNpcCard(r.npcId, bookCap);
      const name = card ? card.displayName : r.npcId;
      const notes =
        r.memoryNotes.length > 0
          ? ` | Notes: ${r.memoryNotes.join("; ")}`
          : "";
      return `  * ${name} [${r.npcId}] (Affinity ${r.affinity}, Suspicion ${r.suspicion}%, Status: ${r.status})${notes}`;
    });
    sections.push(`- MET NPC RELATIONSHIPS & MEMORY NOTES:\n${relLines.join("\n")}`);
  }

  if (state.investigationBoard.pins.length > 0) {
    const pinLines = state.investigationBoard.pins
      .slice(-12)
      .map((p) => `  * [${p.category}] ${p.title}: ${p.detail}`);
    sections.push(`- ACTIVE INVESTIGATION BOARD LEADS:\n${pinLines.join("\n")}`);
  }

  if (state.investigationBoard.playerNotes.trim()) {
    sections.push(
      `- PLAYER SCRATCHPAD THEORIES: "${state.investigationBoard.playerNotes.trim().slice(0, 500)}"`
    );
  }

  if (sections.length === 0) {
    return "LONG-TERM STORY MEMORY: No prior chapters or established promises yet (Opening Day — preserve full mystery).";
  }

  return `LONG-TERM STORY MEMORY (MAINTAIN CONTINUITY WITH ALL PRIOR CHAPTERS, PROMISES & NPC IMPRESSIONS):\n${sections.join("\n")}`;
}

function firstSentence(text: string, maxLen = 150): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return "";
  const match = cleaned.match(/^(.+?[.!?])(?:\s|$)/);
  const sentence = match ? match[1] : cleaned;
  return sentence.length <= maxLen
    ? sentence
    : `${sentence.slice(0, maxLen - 1).trim()}…`;
}

function trimSynopsis(text: string, maxLen = 900): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLen) return cleaned;
  const slice = cleaned.slice(cleaned.length - maxLen);
  const firstPeriod = slice.indexOf(". ");
  if (firstPeriod >= 0 && firstPeriod < 220) {
    return slice.slice(firstPeriod + 2).trim();
  }
  return `…${slice.trim()}`;
}

function buildDeterministicChapterSummary(
  state: GameState,
  turns: ChronicleEntry[],
  customTitle?: string
): {
  chapter: ChapterSummary;
  rollingSynopsis: string;
  newPersistentFacts: string[];
} {
  const mem = state.storyMemory ?? buildDefaultStoryMemory();
  const chapterNumber = mem.activeChapterNumber;
  const firstTurn = turns[0];
  const lastTurn = turns[turns.length - 1];
  const bookCap = state.meta.currentBook ?? 1;

  const locationsVisited: string[] = [];
  for (const t of turns) {
    const label = resolveFogSafeLocationLabel(state, t.locationId);
    if (!locationsVisited.includes(label)) locationsVisited.push(label);
  }

  const speakerNames: string[] = [];
  for (const t of turns) {
    if (!t.speakerNpcId) continue;
    const name =
      resolvePublicNpcCard(t.speakerNpcId, bookCap)?.displayName ??
      t.speakerNpcId;
    if (!speakerNames.includes(name)) speakerNames.push(name);
  }

  const chapterPins = state.investigationBoard.pins.filter(
    (p) =>
      p.discoveredAtDay >= firstTurn.clockSnapshot.day &&
      p.discoveredAtDay <= lastTurn.clockSnapshot.day
  );

  const keyEvents: string[] = [];
  for (const t of turns) {
    const lead = firstSentence(t.narrative, 130);
    if (lead && !keyEvents.includes(lead)) {
      keyEvents.push(lead);
    }
  }
  const compactEvents = keyEvents.slice(0, 5);

  const openingHook = firstSentence(firstTurn.narrative, 160);
  const closingHook =
    turns.length > 1 ? firstSentence(lastTurn.narrative, 160) : "";

  const pinText =
    chapterPins.length > 0
      ? ` Leads uncovered: ${chapterPins.map((p) => p.title).join(", ")}.`
      : "";
  const speakerText =
    speakerNames.length > 0
      ? ` Encountered ${speakerNames.join(", ")}.`
      : "";

  const summary = [
    `Across ${turns.length} scene${turns.length === 1 ? "" : "s"} in ${locationsVisited.join(" -> ")}, ${openingHook}`,
    closingHook && closingHook !== openingHook ? closingHook : "",
    speakerText.trim(),
    pinText.trim(),
  ]
    .filter(Boolean)
    .join(" ");

  const promisesAndHooks = chapterPins
    .filter((p) => p.category === "open_question" || p.category === "physical_clue")
    .slice(0, 4)
    .map((p) => `${p.title}: ${p.detail}`);

  const npcImpressions = Object.values(state.relationships)
    .filter((r) => r.met && r.memoryNotes.length > 0)
    .slice(0, 4)
    .map((r) => {
      const name = resolvePublicNpcCard(r.npcId, bookCap)?.displayName ?? r.npcId;
      return `${name}: ${r.memoryNotes[r.memoryNotes.length - 1]}`;
    });

  const primaryLoc = locationsVisited[locationsVisited.length - 1] ?? "Uncharted Ground";
  const defaultTitle =
    chapterNumber === 1
      ? `Awakening — ${primaryLoc}`
      : `${primaryLoc} (Day ${lastTurn.clockSnapshot.day})`;

  const chapter: ChapterSummary = {
    chapterNumber,
    title: customTitle?.trim() || defaultTitle,
    turnStart: firstTurn.turn,
    turnEnd: lastTurn.turn,
    dayStart: firstTurn.clockSnapshot.day,
    dayEnd: lastTurn.clockSnapshot.day,
    summary,
    keyEvents: compactEvents,
    promisesAndHooks,
    npcImpressions,
    locationsVisited,
    createdAtIso: new Date().toISOString(),
    generatedBy: "deterministic",
  };

  const combinedSynopsis = mem.rollingSynopsis.trim()
    ? `${mem.rollingSynopsis.trim()} Ch.${chapterNumber} (${chapter.title}): ${summary}`
    : `Ch.${chapterNumber} (${chapter.title}): ${summary}`;

  const newPersistentFacts = chapterPins
    .filter((p) => p.category === "physical_clue" || p.category === "npc_quote")
    .slice(0, 2)
    .map((p) => `${p.title} — ${p.detail}`);

  return {
    chapter,
    rollingSynopsis: trimSynopsis(combinedSynopsis, 900),
    newPersistentFacts,
  };
}

interface GeminiChapterOutput {
  title?: string;
  summary?: string;
  keyEvents?: string[];
  promisesAndHooks?: string[];
  npcImpressions?: string[];
  rollingSynopsis?: string;
  newPersistentFacts?: string[];
}

export async function summarizeChapter(
  state: GameState,
  geminiApiKey?: string,
  customTitle?: string
): Promise<{
  chapter: ChapterSummary;
  rollingSynopsis: string;
  newPersistentFacts: string[];
} | null> {
  const turns = getUnsummarizedTurns(state);
  if (turns.length === 0) return null;

  const fallback = buildDeterministicChapterSummary(state, turns, customTitle);
  const key = geminiApiKey?.trim();
  if (!key) return fallback;

  try {
    const mem = state.storyMemory ?? buildDefaultStoryMemory();
    const bookCap = state.meta.currentBook ?? 1;
    const metNotes = Object.values(state.relationships)
      .filter((r) => r.met)
      .map((r) => {
        const name = resolvePublicNpcCard(r.npcId, bookCap)?.displayName ?? r.npcId;
        return `${name} (Aff ${r.affinity}, Susp ${r.suspicion}%): ${r.memoryNotes.join("; ") || "recently met"}`;
      });

    const scenesText = turns
      .map(
        (t) =>
          `[Scene ${t.turn} | Day ${t.clockSnapshot.day} ${String(t.clockSnapshot.hour).padStart(2, "0")}:${String(t.clockSnapshot.minute).padStart(2, "0")} | ${resolveFogSafeLocationLabel(state, t.locationId)}] Player: ${t.playerInput}\nProse: ${t.narrative}`
      )
      .join("\n\n---\n\n");

    const prompt = `You are a careful novel editor summarizing Chapter ${fallback.chapter.chapterNumber} of Maverick Ross's LitRPG campaign.

CRITICAL FOG-OF-DISCOVERY RULE:
- ONLY use facts, names, and terminology that actually appear in the scenes, prior synopsis, or persistent facts below!
- NEVER inject unrevealed world names, host names, magic jargon, or future canon plot spoilers not present in the played text.

PRIOR ROLLING SYNOPSIS:
${mem.rollingSynopsis || "(None yet)"}

EXISTING DURABLE FACTS:
${mem.persistentFacts.join(" | ") || "(None yet)"}

CURRENT MET NPC NOTES:
${metNotes.join("\n") || "(None yet)"}

CHAPTER ${fallback.chapter.chapterNumber} SCENES (Turns ${fallback.chapter.turnStart}–${fallback.chapter.turnEnd}):
${scenesText}

Return ONLY valid JSON:
{
  "title": "${customTitle?.trim() || "Evocative 3-7 word literary chapter title (no spoilers)"}",
  "summary": "2-4 sentence third-person past-tense summary of what happened in this chapter",
  "keyEvents": ["up to 5 crisp concrete plot beats"],
  "promisesAndHooks": ["unresolved mysteries, deals, deadlines, or lingering threads"],
  "npcImpressions": ["how met NPCs view Maverick at chapter end"],
  "rollingSynopsis": "Updated cohesive whole-story synopsis up to 850 characters combining prior synopsis and this chapter",
  "newPersistentFacts": ["0 to 3 durable facts, promises, or physical clues worth remembering forever"]
}`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.35,
        },
      }),
    });

    if (!res.ok) return fallback;
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return fallback;

    const parsed = JSON.parse(rawText) as GeminiChapterOutput;
    if (!parsed.summary?.trim()) return fallback;

    const chapter: ChapterSummary = {
      chapterNumber: fallback.chapter.chapterNumber,
      title: customTitle?.trim() || parsed.title?.trim() || fallback.chapter.title,
      turnStart: fallback.chapter.turnStart,
      turnEnd: fallback.chapter.turnEnd,
      dayStart: fallback.chapter.dayStart,
      dayEnd: fallback.chapter.dayEnd,
      summary: parsed.summary.trim(),
      keyEvents:
        Array.isArray(parsed.keyEvents) && parsed.keyEvents.length > 0
          ? parsed.keyEvents.map(String).slice(0, 6)
          : fallback.chapter.keyEvents,
      promisesAndHooks: Array.isArray(parsed.promisesAndHooks)
        ? parsed.promisesAndHooks.map(String).slice(0, 5)
        : fallback.chapter.promisesAndHooks,
      npcImpressions: Array.isArray(parsed.npcImpressions)
        ? parsed.npcImpressions.map(String).slice(0, 5)
        : fallback.chapter.npcImpressions,
      locationsVisited: fallback.chapter.locationsVisited,
      createdAtIso: new Date().toISOString(),
      generatedBy: "gemini",
    };

    const nextRolling = parsed.rollingSynopsis?.trim()
      ? trimSynopsis(parsed.rollingSynopsis, 900)
      : fallback.rollingSynopsis;

    const newPersistentFacts = Array.isArray(parsed.newPersistentFacts)
      ? parsed.newPersistentFacts.map(String).filter(Boolean).slice(0, 3)
      : [];

    return {
      chapter,
      rollingSynopsis: nextRolling,
      newPersistentFacts,
    };
  } catch {
    return fallback;
  }
}
