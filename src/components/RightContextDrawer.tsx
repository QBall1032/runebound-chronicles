import React, { useState } from "react";
import {
  BookmarkCheck,
  BookOpenText,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Edit3,
  Eye,
  FileSearch,
  Flame,
  Loader2,
  MapPin,
  MessageSquareQuote,
  Pin,
  Plus,
  Shield,
  Skull,
  Swords,
  Trash2,
  Users,
} from "lucide-react";
import type {
  GameState,
  InvestigationPin,
  NpcRuntimeState,
  Weekday,
} from "../engine/types";
import worldSlice from "../data/world-slice.json";
import { getPublicCanonBeat } from "../engine/gmClient";
import {
  resolvePublicNpcCard,
  type PublicNpcCard,
} from "../engine/loreArchivist";
import {
  AUTO_CHAPTER_TURN_INTERVAL,
  MIN_MANUAL_CHAPTER_TURNS,
} from "../engine/storyMemory";
import { DISCOVERY, hasDiscovery } from "../engine/discoveries";

export type DrawerTab = "scene" | "board" | "timetable" | "crucible";

interface RightContextDrawerProps {
  state: GameState;
  activeTab: DrawerTab;
  unsummarizedCount: number;
  isSummarizingChapter: boolean;
  onSelectTab: (tab: DrawerTab) => void;
  onUpdatePlayerNotes: (notes: string) => void;
  onSealChapter: () => void;
  onUpdateChapterTitle: (chapterNumber: number, title: string) => void;
  onAddMemoryFact: (fact: string) => void;
  onRemoveMemoryFact: (index: number) => void;
  onQuickTravel: (actionText: string) => void;
  crucibleSlot: React.ReactNode;
}

const PIN_STYLES: Record<
  InvestigationPin["category"],
  { label: string; className: string }
> = {
  physical_clue: {
    label: "Physical Clue",
    className: "border-amber-400/35 bg-amber-500/12 text-amber-200",
  },
  npc_quote: {
    label: "NPC Quote",
    className: "border-sky-400/35 bg-sky-500/12 text-sky-200",
  },
  open_question: {
    label: "Open Question",
    className: "border-rose-400/35 bg-rose-500/12 text-rose-200",
  },
  canon_rumor: {
    label: "Campus Rumor",
    className: "border-emerald-400/35 bg-emerald-500/12 text-emerald-200",
  },
};

function formatTime24(hour: number, minute: number): string {
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export const RightContextDrawer: React.FC<RightContextDrawerProps> = ({
  state,
  activeTab,
  unsummarizedCount,
  isSummarizingChapter,
  onSelectTab,
  onUpdatePlayerNotes,
  onSealChapter,
  onUpdateChapterTitle,
  onAddMemoryFact,
  onRemoveMemoryFact,
  onQuickTravel,
  crucibleSlot,
}) => {
  const [boardSubTab, setBoardSubTab] = useState<"clues" | "memory">("clues");
  const [newFactInput, setNewFactInput] = useState("");
  const [editingChapterNum, setEditingChapterNum] = useState<number | null>(null);
  const [draftChapterTitle, setDraftChapterTitle] = useState("");
  const [expandedChapters, setExpandedChapters] = useState<Record<number, boolean>>({});

  const knowsDorm = hasDiscovery(state, DISCOVERY.LOCATION_DORM);
  const knowsWorld = hasDiscovery(state, DISCOVERY.WORLD_ARBITAGE);
  const knowsSchedule = hasDiscovery(state, DISCOVERY.SCHEDULE_KNOWN);
  const knowsRumors = hasDiscovery(state, DISCOVERY.CAMPUS_RUMORS);
  const knowsMagic = hasDiscovery(state, DISCOVERY.SOUL_MAGIC);

  const bookCap = state.meta.currentBook ?? 1;
  const mem = state.storyMemory;
  const sealedChapters = mem?.chapters ?? [];
  const activeChapterNum = mem?.activeChapterNumber ?? 1;
  const persistentFacts = mem?.persistentFacts ?? [];

  const currentLoc = worldSlice.locations.find(
    (l) => l.id === state.meta.locationId
  );
  const isUnidentifiedDorm =
    state.meta.locationId === "arbitage_host_dorm" && !knowsDorm;

  const displayLocName = isUnidentifiedDorm
    ? "Unfamiliar Room"
    : currentLoc?.name ?? state.meta.locationId;
  const displayLocDesc = isUnidentifiedDorm
    ? "A cramped room with low timber rafters, a crude wooden extension nailed to the foot of the bed, a cracked washbasin mirror, a battered leather bag slung over a chair, and a latched plank door."
    : currentLoc?.description;

  const activeSpeaker = state.meta.activeSpeakerNpcId
    ? resolvePublicNpcCard(state.meta.activeSpeakerNpcId, bookCap)
    : null;
  const activeSpeakerRel = activeSpeaker
    ? state.relationships[activeSpeaker.id]
    : null;
  const activePortrait = activeSpeaker
    ? state.portraitCache[activeSpeaker.id]
    : null;
  const publicBeat = knowsRumors
    ? getPublicCanonBeat(state.gmState.canonCursor, bookCap)
    : null;

  const metNpcs = Object.values(state.relationships)
    .filter((rel) => rel.met)
    .map((rel) => ({
      rel,
      card: resolvePublicNpcCard(rel.npcId, bookCap),
    }))
    .filter(
      (item): item is { rel: NpcRuntimeState; card: PublicNpcCard } =>
        item.card !== null
    );

  const nowMinutes = state.meta.clock.hour * 60 + state.meta.clock.minute;
  const todayWeekday: Weekday = state.meta.clock.weekday;

  const tabs: {
    id: DrawerTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    { id: "scene", label: "Scene", icon: <Compass className="h-3.5 w-3.5" /> },
    {
      id: "board",
      label: "Board",
      icon: <FileSearch className="h-3.5 w-3.5" />,
      badge: state.investigationBoard.pins.length || undefined,
    },
    { id: "timetable", label: "Cast", icon: <Calendar className="h-3.5 w-3.5" /> },
    {
      id: "crucible",
      label: knowsMagic ? "Crucible" : "Inward",
      icon: knowsMagic ? (
        <Flame className="h-3.5 w-3.5" />
      ) : (
        <Eye className="h-3.5 w-3.5" />
      ),
    },
  ];

  return (
    <aside
      aria-label="Context Drawer"
      className="flex h-full flex-col border-l border-amber-500/15 bg-[#0d1019]/95"
    >
      {/* 4-Tab Bar */}
      <nav
        aria-label="Context Drawer Tabs"
        className="grid grid-cols-4 gap-1 border-b border-amber-500/15 bg-[#0b0e17] p-2"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`relative flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-semibold transition cursor-pointer ${
                isActive
                  ? "border border-amber-400/45 bg-amber-500/15 text-amber-100"
                  : "border border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span className="ml-0.5 rounded-full bg-amber-400/25 px-1.5 text-[9px] text-amber-200">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-3.5">
        {activeTab === "scene" && (
          <div className="space-y-3.5">
            {/* Location Card */}
            <div className="arcane-panel rounded-xl p-3.5">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300/80">
                    Current Surroundings
                  </p>
                  <h3 className="font-display text-sm font-bold text-amber-100">
                    {displayLocName}
                  </h3>
                </div>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {displayLocDesc}
              </p>

              {currentLoc && currentLoc.exits.length > 0 && (
                <div className="mt-3 border-t border-slate-800/80 pt-2.5">
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Way Out
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {!knowsWorld && state.meta.locationId === "arbitage_host_dorm" ? (
                      <button
                        type="button"
                        onClick={() =>
                          onQuickTravel(
                            "Open the latched wooden door and step out into the hallway"
                          )
                        }
                        className="rounded-md border border-slate-700/80 bg-[#0b0e17] px-2 py-1 text-[11px] text-slate-300 transition hover:border-amber-400/45 hover:text-amber-100 cursor-pointer"
                      >
                        → Latched Wooden Door
                      </button>
                    ) : (
                      currentLoc.exits.map((exitId) => {
                        const target = worldSlice.locations.find(
                          (l) => l.id === exitId
                        );
                        if (!target) return null;
                        return (
                          <button
                            key={exitId}
                            type="button"
                            onClick={() => onQuickTravel(`Head to ${target.name}`)}
                            className="rounded-md border border-slate-700/80 bg-[#0b0e17] px-2 py-1 text-[11px] text-slate-300 transition hover:border-amber-400/45 hover:text-amber-100 cursor-pointer"
                          >
                            → {target.name.split("—")[0].trim()}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Active Monster Encounter Card OR Webtoon Portrait Frame */}
            {state.encounter.active ? (
              <div className="rounded-xl border border-rose-500/45 bg-gradient-to-b from-rose-950/45 to-[#121624] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-rose-300">
                    <Swords className="h-3.5 w-3.5" />
                    Cinematic Exchange #{state.encounter.exchangeCount}
                  </span>
                  <span className="rounded border border-rose-400/40 bg-rose-500/15 px-1.5 py-0.5 font-mono-code text-[10px] text-rose-200">
                    Rank {state.encounter.enemyRank ?? 1}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-950/60">
                    <Skull className="h-7 w-7 text-rose-300" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-display text-base font-bold text-rose-100">
                      {state.encounter.enemyName}
                    </h4>
                    <p className="font-mono-code text-xs text-rose-200/85">
                      HP {state.encounter.enemyHp} / {state.encounter.enemyMaxHp}
                    </p>
                  </div>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-600 to-orange-400 transition-all duration-300"
                    style={{
                      width: `${Math.round(
                        ((state.encounter.enemyHp ?? 0) /
                          Math.max(1, state.encounter.enemyMaxHp ?? 1)) *
                          100
                      )}%`,
                    }}
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {state.encounter.traits.map((t) => (
                    <span
                      key={t}
                      className="rounded border border-rose-400/25 bg-rose-500/10 px-2 py-0.5 text-[10px] text-rose-200"
                    >
                      {t.replace(/_/g, " ")}
                    </span>
                  ))}
                </div>
              </div>
            ) : activeSpeaker ? (
              <div className="arcane-panel overflow-hidden rounded-xl">
                <div className="relative aspect-[3/4] w-full max-h-[300px] overflow-hidden bg-[#0a0d16]">
                  {activePortrait ? (
                    <img
                      src={activePortrait.imageUrlOrDataUri}
                      alt={activeSpeaker.displayName}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-500">
                      <Users className="h-8 w-8 opacity-60" />
                      <span className="text-xs">Rendering Webtoon portrait...</span>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b0d14] via-[#0b0d14]/80 to-transparent p-3.5 pt-10">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300/90">
                      Active Speaker
                    </p>
                    <h4 className="font-display text-base font-bold text-amber-100">
                      {activeSpeaker.displayName}
                    </h4>
                    <p className="text-[11px] text-slate-300">
                      {activeSpeaker.role}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 border-t border-amber-500/15 p-3 text-xs">
                  <div className="rounded-lg border border-slate-800 bg-[#0b0e17] px-2.5 py-1.5">
                    <span className="block text-[10px] text-slate-500">Affinity</span>
                    <span className="font-mono-code font-semibold text-emerald-300">
                      {activeSpeakerRel?.affinity ?? activeSpeaker.startingAffinity}
                    </span>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#0b0e17] px-2.5 py-1.5">
                    <span className="block text-[10px] text-slate-500">Suspicion</span>
                    <span className="font-mono-code font-semibold text-amber-300">
                      {activeSpeakerRel?.suspicion ?? 0}%
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="arcane-panel-subtle rounded-xl p-4 text-center">
                <MessageSquareQuote className="mx-auto h-6 w-6 text-slate-600" />
                <p className="mt-2 text-xs font-medium text-slate-300">
                  Alone in the Room
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Whoever Maverick meets next will appear here with a cached Webtoon portrait.
                </p>
              </div>
            )}

            {/* Public Campus Pulse (ONLY appears after Maverick actually hears rumors!) */}
            {publicBeat && (
              <div className="arcane-panel-subtle rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  <Shield className="h-3.5 w-3.5 text-amber-400/80" />
                  <span>Overheard Word</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {publicBeat.publicVisibility}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "board" && (
          <div id="investigation-board-panel" className="space-y-3.5">
            {/* Board Sub-Tab Switcher */}
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-800/90 bg-[#0a0d16] p-1">
              <button
                id="subtab-board-clues"
                type="button"
                onClick={() => setBoardSubTab("clues")}
                className={`rounded-lg py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                  boardSubTab === "clues"
                    ? "border border-amber-400/40 bg-amber-500/15 text-amber-100"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Clues &amp; Notes ({state.investigationBoard.pins.length})
              </button>
              <button
                id="subtab-board-memory"
                type="button"
                onClick={() => setBoardSubTab("memory")}
                className={`rounded-lg py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                  boardSubTab === "memory"
                    ? "border border-sky-400/40 bg-sky-500/15 text-sky-100"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Chapters &amp; Memory ({sealedChapters.length})
              </button>
            </div>

            {boardSubTab === "clues" ? (
              <>
                <div className="arcane-panel rounded-xl p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300/85">
                      <Pin className="h-3.5 w-3.5" />
                      Pinned Leads ({state.investigationBoard.pins.length})
                    </span>
                  </div>

                  {state.investigationBoard.pins.length === 0 ? (
                    <p className="mt-3 rounded-lg border border-dashed border-slate-800 bg-[#0a0d16] p-3 text-xs text-slate-500">
                      Nothing pinned yet. Examine the room, search the bag, focus inward, or talk to whoever is outside—clues appear here automatically as Maverick uncovers them.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {state.investigationBoard.pins.map((pin) => {
                        const style = PIN_STYLES[pin.category];
                        return (
                          <div
                            key={pin.id}
                            className="rounded-lg border border-slate-800/90 bg-[#0b0e18] p-2.5 space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`rounded border px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${style.className}`}
                              >
                                {style.label}
                              </span>
                              <span className="font-mono-code text-[10px] text-slate-500">
                                Day {pin.discoveredAtDay}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-amber-100">
                              {pin.title}
                            </p>
                            <p className="text-[11px] leading-relaxed text-slate-300">
                              {pin.detail}
                            </p>
                            <p className="text-[10px] text-slate-500">
                              Source: {pin.sourceLocationOrNpc}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Persistent Player Scratchpad */}
                <div className="arcane-panel-subtle rounded-xl p-3.5">
                  <label
                    htmlFor="investigation-scratchpad"
                    className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400"
                  >
                    Maverick&apos;s Scratchpad (Auto-Saved)
                  </label>
                  <textarea
                    id="investigation-scratchpad"
                    rows={5}
                    value={state.investigationBoard.playerNotes}
                    onChange={(e) => onUpdatePlayerNotes(e.target.value)}
                    placeholder="Write down your own theories as you figure out where you are and who this body belongs to..."
                    className="mt-2 w-full rounded-lg border border-slate-800 bg-[#090c14] p-2.5 text-xs leading-relaxed text-slate-200 placeholder:text-slate-600 focus:border-amber-400/50 focus:outline-none"
                  />
                </div>
              </>
            ) : (
              <div id="chapters-memory-panel" className="space-y-3.5">
                {/* Active Chapter Progress & Seal Trigger */}
                <div className="arcane-panel rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-sky-300/85">
                        Active Chapter {activeChapterNum}
                      </p>
                      <p className="font-mono-code text-[11px] text-slate-300">
                        {unsummarizedCount} / {AUTO_CHAPTER_TURN_INTERVAL} turns to auto-recap
                      </p>
                    </div>
                    <button
                      id="btn-drawer-seal-chapter"
                      type="button"
                      disabled={
                        isSummarizingChapter ||
                        unsummarizedCount < MIN_MANUAL_CHAPTER_TURNS
                      }
                      onClick={onSealChapter}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-sky-100 transition hover:bg-sky-500/25 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                    >
                      {isSummarizingChapter ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <BookmarkCheck className="h-3.5 w-3.5" />
                      )}
                      <span>Seal Chapter Now</span>
                    </button>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-500 to-amber-400 transition-all duration-300"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            (unsummarizedCount / AUTO_CHAPTER_TURN_INTERVAL) * 100
                          )
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Story So Far (Rolling Synopsis) */}
                {mem?.rollingSynopsis?.trim() && (
                  <div className="arcane-panel-subtle rounded-xl p-3.5 space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300/85">
                      <BookOpenText className="h-3.5 w-3.5" />
                      Story So Far
                    </span>
                    <p className="text-xs leading-relaxed text-slate-200">
                      {mem.rollingSynopsis}
                    </p>
                  </div>
                )}

                {/* Sealed Chapters Ledger */}
                <div className="arcane-panel rounded-xl p-3.5 space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-sky-300/85">
                    <BookmarkCheck className="h-3.5 w-3.5" />
                    Sealed Chapters ({sealedChapters.length})
                  </span>

                  {sealedChapters.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-slate-800 bg-[#0a0d16] p-3 text-xs text-slate-500">
                      No sealed chapters yet. Play {MIN_MANUAL_CHAPTER_TURNS}+ scenes and click &ldquo;End Chapter&rdquo; (or hit {AUTO_CHAPTER_TURN_INTERVAL} scenes for auto-summary) so the GM preserves long-term continuity across the whole campaign.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {sealedChapters.map((ch) => {
                        const isExpanded =
                          expandedChapters[ch.chapterNumber] ??
                          ch.chapterNumber ===
                            sealedChapters[sealedChapters.length - 1]?.chapterNumber;
                        const isEditing = editingChapterNum === ch.chapterNumber;

                        return (
                          <div
                            key={ch.chapterNumber}
                            className="rounded-lg border border-slate-800/90 bg-[#0b0e18] p-2.5 space-y-1.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              {isEditing ? (
                                <form
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    onUpdateChapterTitle(
                                      ch.chapterNumber,
                                      draftChapterTitle
                                    );
                                    setEditingChapterNum(null);
                                  }}
                                  className="flex flex-1 items-center gap-1"
                                >
                                  <input
                                    type="text"
                                    value={draftChapterTitle}
                                    onChange={(e) =>
                                      setDraftChapterTitle(e.target.value)
                                    }
                                    className="flex-1 rounded border border-sky-400/50 bg-[#090c14] px-2 py-0.5 text-xs text-slate-100 focus:outline-none"
                                    autoFocus
                                  />
                                  <button
                                    type="submit"
                                    className="rounded border border-sky-500/40 bg-sky-500/15 p-1 text-sky-200 hover:bg-sky-500/25 cursor-pointer"
                                    aria-label="Save chapter title"
                                  >
                                    <Check className="h-3 w-3" />
                                  </button>
                                </form>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedChapters((prev) => ({
                                      ...prev,
                                      [ch.chapterNumber]: !isExpanded,
                                    }))
                                  }
                                  className="flex flex-1 items-start gap-1.5 text-left cursor-pointer"
                                >
                                  {isExpanded ? (
                                    <ChevronDown className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-300" />
                                  ) : (
                                    <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                                  )}
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold text-amber-100">
                                      Ch.{ch.chapterNumber}: {ch.title}
                                    </p>
                                    <p className="font-mono-code text-[10px] text-slate-500">
                                      Scenes {ch.turnStart}–{ch.turnEnd} · Days{" "}
                                      {ch.dayStart}–{ch.dayEnd}
                                    </p>
                                  </div>
                                </button>
                              )}

                              {!isEditing && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingChapterNum(ch.chapterNumber);
                                    setDraftChapterTitle(ch.title);
                                  }}
                                  className="rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-amber-200 cursor-pointer"
                                  title="Rename chapter"
                                  aria-label={`Rename Chapter ${ch.chapterNumber}`}
                                >
                                  <Edit3 className="h-3 w-3" />
                                </button>
                              )}
                            </div>

                            {isExpanded && (
                              <div className="space-y-1.5 border-t border-slate-800/70 pt-2 text-[11px] leading-relaxed text-slate-300">
                                <p>{ch.summary}</p>
                                {ch.keyEvents.length > 0 && (
                                  <ul className="space-y-0.5 text-[10px] text-slate-400">
                                    {ch.keyEvents.map((ev, idx) => (
                                      <li key={idx}>• {ev}</li>
                                    ))}
                                  </ul>
                                )}
                                {ch.promisesAndHooks.length > 0 && (
                                  <p className="text-[10px] text-sky-200/85">
                                    <span className="font-semibold">Hooks:</span>{" "}
                                    {ch.promisesAndHooks.join(" · ")}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Durable Story Facts & Promises */}
                <div className="arcane-panel-subtle rounded-xl p-3.5 space-y-2.5">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300/85">
                    Durable Story Facts &amp; Promises ({persistentFacts.length})
                  </span>
                  <p className="text-[11px] text-slate-400">
                    Facts pinned here are fed to the GM on every future turn so vows, bargains, and plot commitments stay consistent.
                  </p>

                  {persistentFacts.length > 0 && (
                    <ul className="space-y-1.5">
                      {persistentFacts.map((fact, idx) => (
                        <li
                          key={`${fact}-${idx}`}
                          className="flex items-start justify-between gap-2 rounded-lg border border-slate-800/80 bg-[#090c14] px-2.5 py-1.5 text-[11px] text-slate-200"
                        >
                          <span>{fact}</span>
                          <button
                            type="button"
                            onClick={() => onRemoveMemoryFact(idx)}
                            className="shrink-0 rounded p-0.5 text-slate-500 hover:text-rose-300 cursor-pointer"
                            aria-label="Remove memory fact"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const val = newFactInput.trim();
                      if (!val) return;
                      onAddMemoryFact(val);
                      setNewFactInput("");
                    }}
                    className="flex gap-1.5 pt-1"
                  >
                    <input
                      id="input-add-memory-fact"
                      type="text"
                      value={newFactInput}
                      onChange={(e) => setNewFactInput(e.target.value)}
                      placeholder="Add promise or canon note to remember..."
                      className="flex-1 rounded-lg border border-slate-800 bg-[#090c14] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-600 focus:border-amber-400/50 focus:outline-none"
                    />
                    <button
                      id="btn-add-memory-fact"
                      type="submit"
                      disabled={!newFactInput.trim()}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-500/25 disabled:opacity-45 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Pin</span>
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "timetable" && (
          <div className="space-y-4">
            {/* Weekly Schedule (Hidden until discovered!) */}
            <div className="arcane-panel rounded-xl p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300/85">
                {knowsSchedule
                  ? `Schedule · ${todayWeekday}`
                  : "Schedule (Unknown)"}
              </p>

              {!knowsSchedule ? (
                <p className="mt-2.5 rounded-lg border border-dashed border-slate-800 bg-[#0a0d16] p-3 text-xs text-slate-500">
                  Maverick has no idea what day it is or where he&apos;s supposed to be. Check his belongings or ask someone outside to figure out his schedule.
                </p>
              ) : (
                <div className="mt-2.5 space-y-2">
                  {state.player.timetable.map((entry) => {
                    const isToday = entry.weekdays.includes(todayWeekday);
                    const startMin = entry.startHour * 60 + entry.startMinute;
                    const endMin = startMin + entry.durationMinutes;
                    const isNow =
                      isToday && nowMinutes >= startMin && nowMinutes < endMin;
                    const isUpcoming = isToday && nowMinutes < startMin;
                    const loc = worldSlice.locations.find(
                      (l) => l.id === entry.locationId
                    );

                    return (
                      <div
                        key={entry.id}
                        className={`rounded-lg border p-2.5 transition ${
                          isNow
                            ? "border-amber-400/60 bg-amber-500/12"
                            : isUpcoming
                              ? "border-slate-700/90 bg-[#0d111e]"
                              : "border-slate-800/70 bg-[#0a0d16] opacity-75"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-code text-[11px] font-semibold text-amber-200">
                            {formatTime24(entry.startHour, entry.startMinute)} (
                            {entry.durationMinutes}m)
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase ${
                              isNow
                                ? "bg-amber-400/25 text-amber-100"
                                : entry.mandatory
                                  ? "bg-rose-500/15 text-rose-200"
                                  : "bg-slate-800 text-slate-400"
                            }`}
                          >
                            {isNow
                              ? "In Progress"
                              : entry.mandatory
                                ? "Mandatory"
                                : "Optional"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-semibold text-slate-100">
                          {entry.title}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {loc?.name ?? entry.locationId} ·{" "}
                          {entry.weekdays.map((d) => d.slice(0, 3)).join("/")}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Met Cast */}
            <div className="arcane-panel-subtle rounded-xl p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                People Met ({metNpcs.length})
              </p>
              {metNpcs.length === 0 ? (
                <p className="mt-2.5 text-xs text-slate-500">
                  Maverick hasn&apos;t met or spoken with anyone yet.
                </p>
              ) : (
                <div className="mt-2.5 space-y-2">
                  {metNpcs.map(({ rel, card }) => {
                    const portrait = state.portraitCache[card.id];
                    const recentNotes = rel.memoryNotes.slice(-2);
                    return (
                      <div
                        key={card.id}
                        className="flex items-start gap-2.5 rounded-lg border border-slate-800/90 bg-[#0b0e18] p-2.5"
                      >
                        {portrait ? (
                          <img
                            src={portrait.imageUrlOrDataUri}
                            alt={card.displayName}
                            className="h-12 w-10 shrink-0 rounded-md border border-amber-500/25 object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-12 w-10 shrink-0 items-center justify-center rounded-md border border-slate-800 bg-slate-900 text-xs text-slate-500">
                            ?
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-amber-100">
                            {card.displayName}
                          </p>
                          <p className="truncate text-[10px] text-slate-400">
                            {card.role}
                          </p>
                          <div className="mt-1 flex items-center gap-3 font-mono-code text-[10px]">
                            <span className="text-emerald-300">
                              Aff: {rel.affinity}
                            </span>
                            <span className="text-amber-300">
                              Susp: {rel.suspicion}%
                            </span>
                          </div>
                          {recentNotes.length > 0 && (
                            <ul className="mt-1.5 space-y-0.5 border-t border-slate-800/70 pt-1 text-[10px] text-slate-300">
                              {recentNotes.map((note, nIdx) => (
                                <li key={nIdx} className="truncate" title={note}>
                                  • {note}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "crucible" && crucibleSlot}
      </div>
    </aside>
  );
};
