import type { ChronicleEntry, GameState, InWorldClock } from "./types";
import worldSlice from "../data/world-slice.json";
import { DISCOVERY, hasDiscovery } from "./discoveries";
import { resolvePublicNpcCard } from "./loreArchivist";

export function formatClock(clock: InWorldClock): string {
  const hh = String(clock.hour).padStart(2, "0");
  const mm = String(clock.minute).padStart(2, "0");
  return `Day ${clock.day} · ${clock.weekday} · ${hh}:${mm}`;
}

function getLocationName(state: GameState, locationId: string): string {
  if (
    locationId === "arbitage_host_dorm" &&
    !hasDiscovery(state, DISCOVERY.LOCATION_DORM)
  ) {
    return "Unfamiliar Room";
  }
  const loc = worldSlice.locations.find((l) => l.id === locationId);
  return loc ? loc.name : locationId;
}

function appendSceneBlock(
  lines: string[],
  state: GameState,
  entry: ChronicleEntry,
  knowsClock: boolean
): void {
  const locName = getLocationName(state, entry.locationId);
  const timeStr = knowsClock
    ? formatClock(entry.clockSnapshot)
    : `Day ${entry.clockSnapshot.day} · Morning`;
  lines.push(`## Scene ${entry.turn} — ${locName}`);
  lines.push(`*${timeStr}*`);
  lines.push(``);
  if (entry.turn > 1 && entry.playerInput.trim()) {
    lines.push(`> **Action:** ${entry.playerInput.trim()}`);
    lines.push(``);
  }
  lines.push(entry.narrative.trim());
  lines.push(``);
  if (entry.systemLogs.length > 0) {
    lines.push(`\`\`\`text`);
    lines.push(`[System Log]`);
    for (const log of entry.systemLogs) {
      lines.push(`- ${log}`);
    }
    lines.push(`\`\`\``);
    lines.push(``);
  }
  lines.push(`---`);
  lines.push(``);
}

/**
 * Pure client-side Markdown exporter (0 AI tokens).
 * Formats sealed chapters and ongoing scenes from `state.chronicle` into a clean multi-chapter webnovel `.md` book.
 */
export function buildChapterMarkdown(state: GameState): string {
  const hostDisplay = state.player.discoveredHostName
    ? `${state.player.earthName} (in ${state.player.discoveredHostName}'s body)`
    : `${state.player.earthName} (Host: Unknown, ${state.player.physicalProfile.height} Lanky Build)`;

  const knowsClock = hasDiscovery(state, DISCOVERY.CLOCK_KNOWN);
  const knowsMagic = hasDiscovery(state, DISCOVERY.SOUL_MAGIC);
  const mem = state.storyMemory;
  const sealedChapters = mem?.chapters ?? [];
  const activeChapterNum = mem?.activeChapterNumber ?? 1;
  const lastSummarizedTurn = mem?.lastSummarizedTurn ?? 0;
  const bookCap = state.meta.currentBook ?? 1;

  const lines: string[] = [
    `# Runebound Chronicles — Maverick Ross`,
    ``,
    `> **Protagonist:** ${hostDisplay}  `,
    `> **In-World Time:** ${knowsClock ? formatClock(state.meta.clock) : `Day ${state.meta.clock.day} · Morning`}  `,
    `> **Current Location:** ${getLocationName(state, state.meta.locationId)}  `,
    knowsMagic
      ? `> **Soul Rank:** Rank ${state.player.highestSoulRank} (${state.player.soulSpace.filter((r) => r.rank === state.player.highestSoulRank).length}/7 Slots)  `
      : `> **Condition:** Mortal Transmigrator (Unidentified Awakening)  `,
    `> **Chapters Sealed:** ${sealedChapters.length}`,
    ``,
  ];

  if (mem?.rollingSynopsis?.trim()) {
    lines.push(`## Story So Far`);
    lines.push(``);
    lines.push(mem.rollingSynopsis.trim());
    lines.push(``);
  }

  const remainingTurns = state.chronicle.filter(
    (entry) => entry.turn > lastSummarizedTurn
  );

  if (sealedChapters.length > 0) {
    lines.push(`## Table of Contents`);
    lines.push(``);
    for (const ch of sealedChapters) {
      lines.push(
        `- **Chapter ${ch.chapterNumber}: ${ch.title}** (Scenes ${ch.turnStart}–${ch.turnEnd}, Days ${ch.dayStart}–${ch.dayEnd})`
      );
    }
    if (remainingTurns.length > 0) {
      lines.push(
        `- **Chapter ${activeChapterNum}: In Progress** (Scenes ${remainingTurns[0].turn}–${remainingTurns[remainingTurns.length - 1].turn})`
      );
    }
    lines.push(``);
  }

  lines.push(`---`);
  lines.push(``);

  // Render each sealed chapter with its scenes
  for (const ch of sealedChapters) {
    lines.push(`# Chapter ${ch.chapterNumber} — ${ch.title}`);
    lines.push(
      `*Scenes ${ch.turnStart}–${ch.turnEnd} · Days ${ch.dayStart}–${ch.dayEnd}*`
    );
    lines.push(``);
    lines.push(`> **Chapter Summary:** ${ch.summary}`);
    lines.push(``);
    if (ch.keyEvents.length > 0) {
      lines.push(`**Key Beats:**`);
      for (const ev of ch.keyEvents) {
        lines.push(`- ${ev}`);
      }
      lines.push(``);
    }

    const chapterEntries = state.chronicle.filter(
      (e) => e.turn >= ch.turnStart && e.turn <= ch.turnEnd
    );
    for (const entry of chapterEntries) {
      appendSceneBlock(lines, state, entry, knowsClock);
    }
  }

  // Render active in-progress chapter scenes
  if (remainingTurns.length > 0) {
    lines.push(`# Chapter ${activeChapterNum} — In Progress`);
    lines.push(``);
    for (const entry of remainingTurns) {
      appendSceneBlock(lines, state, entry, knowsClock);
    }
  }

  if (mem?.persistentFacts && mem.persistentFacts.length > 0) {
    lines.push(`## Durable Story Facts & Promises`);
    lines.push(``);
    for (const fact of mem.persistentFacts) {
      lines.push(`- ${fact}`);
    }
    lines.push(``);
  }

  if (state.investigationBoard.pins.length > 0) {
    lines.push(`## Investigation Board Summary`);
    lines.push(``);
    for (const pin of state.investigationBoard.pins) {
      lines.push(
        `- **[${pin.category.replace("_", " ").toUpperCase()}] ${pin.title}** *(Day ${pin.discoveredAtDay}, ${pin.sourceLocationOrNpc})*: ${pin.detail}`
      );
    }
    lines.push(``);
  }

  const metRels = Object.values(state.relationships).filter((r) => r.met);
  if (metRels.length > 0) {
    lines.push(`## Cast Met`);
    lines.push(``);
    for (const rel of metRels) {
      const card = resolvePublicNpcCard(rel.npcId, bookCap);
      const name = card?.displayName ?? rel.npcId;
      const role = card?.role ? ` — *${card.role}*` : "";
      const notes =
        rel.memoryNotes.length > 0
          ? ` Notes: ${rel.memoryNotes.join("; ")}`
          : "";
      lines.push(
        `- **${name}**${role} (Affinity: ${rel.affinity}, Suspicion: ${rel.suspicion}%).${notes}`
      );
    }
    lines.push(``);
  }

  return lines.join("\n");
}

export function downloadChapterMarkdown(state: GameState): void {
  const md = buildChapterMarkdown(state);
  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const activeCh = state.storyMemory?.activeChapterNumber ?? 1;
  a.download = `runebound-maverick-ch${activeCh}-day${state.meta.clock.day}-turn${state.meta.turn}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
