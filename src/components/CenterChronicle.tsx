import React, { useEffect, useRef, useState } from "react";
import {
  BookmarkCheck,
  BookOpen,
  Download,
  Loader2,
  RotateCcw,
  Send,
  Settings,
  Sparkles,
  Terminal,
} from "lucide-react";
import type { GameState } from "../engine/types";
import { formatClock } from "../engine/markdownExporter";
import { DISCOVERY, hasDiscovery } from "../engine/discoveries";
import {
  AUTO_CHAPTER_TURN_INTERVAL,
  MIN_MANUAL_CHAPTER_TURNS,
} from "../engine/storyMemory";
import worldSlice from "../data/world-slice.json";

interface CenterChronicleProps {
  state: GameState;
  suggestedActions: string[];
  isThinking: boolean;
  isSummarizingChapter: boolean;
  unsummarizedCount: number;
  hasGeminiKey: boolean;
  onSubmitAction: (actionText: string) => void;
  onSealChapter: () => void;
  onExportMarkdown: () => void;
  onOpenSettings: () => void;
  onResetGame: () => void;
}

export const CenterChronicle: React.FC<CenterChronicleProps> = ({
  state,
  suggestedActions,
  isThinking,
  isSummarizingChapter,
  unsummarizedCount,
  hasGeminiKey,
  onSubmitAction,
  onSealChapter,
  onExportMarkdown,
  onOpenSettings,
  onResetGame,
}) => {
  const [input, setInput] = useState("");
  const feedEndRef = useRef<HTMLDivElement>(null);

  const knowsDorm = hasDiscovery(state, DISCOVERY.LOCATION_DORM);
  const knowsClock = hasDiscovery(state, DISCOVERY.CLOCK_KNOWN);
  const mem = state.storyMemory;
  const sealedChapters = mem?.chapters ?? [];
  const activeChapterNumber = mem?.activeChapterNumber ?? 1;
  const activeChapterStartTurn = mem?.activeChapterStartTurn ?? 1;
  const canSealManually =
    !isThinking &&
    !isSummarizingChapter &&
    unsummarizedCount >= MIN_MANUAL_CHAPTER_TURNS;

  const resolveLocLabel = (locId: string) => {
    if (locId === "arbitage_host_dorm" && !knowsDorm) {
      return "Unfamiliar Room";
    }
    const loc = worldSlice.locations.find((l) => l.id === locId);
    return loc ? loc.name : locId;
  };

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.chronicle.length, sealedChapters.length, isThinking]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isThinking) return;
    setInput("");
    onSubmitAction(trimmed);
  };

  const disabled =
    isThinking || state.gmState.ironman.status === "PERMANENT_DEATH";

  return (
    <main className="flex h-full flex-col bg-[#0b0d14]">
      {/* Chronicle Header */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/15 bg-[#0e121e]/95 px-5 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-500/10">
            <BookOpen className="h-4.5 w-4.5 text-amber-300" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display truncate text-sm sm:text-base font-bold tracking-wider text-amber-100">
              Runebound Chronicles
            </h1>
            <p className="truncate text-[11px] text-slate-400">
              Chapter {activeChapterNumber} · {resolveLocLabel(state.meta.locationId)} · Turn {state.meta.turn}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-seal-chapter"
            type="button"
            disabled={!canSealManually}
            onClick={onSealChapter}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1.5 text-xs font-medium text-sky-100 transition hover:bg-sky-500/20 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            title={
              unsummarizedCount < MIN_MANUAL_CHAPTER_TURNS
                ? `Play at least ${MIN_MANUAL_CHAPTER_TURNS} scenes in this chapter to seal a recap (${unsummarizedCount}/${AUTO_CHAPTER_TURN_INTERVAL})`
                : `Seal Chapter ${activeChapterNumber} into Long-Term Story Memory`
            }
          >
            {isSummarizingChapter ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-300" />
            ) : (
              <BookmarkCheck className="h-3.5 w-3.5 text-sky-300" />
            )}
            <span>End Chapter</span>
            <span className="rounded bg-sky-950/80 px-1 py-0.5 font-mono-code text-[10px] text-sky-200/90">
              {unsummarizedCount}/{AUTO_CHAPTER_TURN_INTERVAL}
            </span>
          </button>

          <button
            id="btn-export-markdown"
            type="button"
            onClick={onExportMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-xs font-medium text-amber-100 transition hover:bg-amber-500/20 cursor-pointer"
            title="Export Chronicle as a clean Webnovel Markdown document (0 AI tokens)"
          >
            <Download className="h-3.5 w-3.5 text-amber-300" />
            <span>{sealedChapters.length > 0 ? "Export Book (.md)" : "Export Chapter (.md)"}</span>
          </button>

          <button
            id="btn-open-settings"
            type="button"
            onClick={onOpenSettings}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              hasGeminiKey
                ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20"
                : "border-slate-700/90 bg-[#131724] text-slate-300 hover:border-amber-400/40 hover:text-amber-100"
            }`}
            title="Configure Gemini API Key & view Rank 1-10 Power Ceilings"
          >
            <Settings className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {hasGeminiKey ? "Gemini Live" : "Offline GM"}
            </span>
          </button>

          <button
            id="btn-new-game"
            type="button"
            onClick={onResetGame}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#131724] px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:border-rose-500/40 hover:text-rose-200 cursor-pointer"
            title="Start a New Game with a fresh Turn-0 Blind Seal"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden md:inline">New Game</span>
          </button>
        </div>
      </header>

      {/* Novel-First Scrolling Story Feed */}
      <div
        id="chronicle-feed"
        className="flex-1 overflow-y-auto px-5 py-6 sm:px-8"
      >
        <div className="mx-auto max-w-[68ch] space-y-8">
          {state.chronicle.map((entry) => {
            const paragraphs = entry.narrative
              .split(/\n\s*\n/)
              .map((p) => p.trim())
              .filter(Boolean);

            const startsSealed = sealedChapters.find(
              (c) => c.turnStart === entry.turn
            );
            const endsSealed = sealedChapters.find(
              (c) => c.turnEnd === entry.turn
            );
            const startsActive =
              !startsSealed && entry.turn === activeChapterStartTurn;

            return (
              <React.Fragment key={entry.turn}>
                {(startsSealed || startsActive) && (
                  <div className="flex items-center gap-3 pt-1">
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-500/35 to-amber-500/15" />
                    <span className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-300/90">
                      {startsSealed
                        ? `Chapter ${startsSealed.chapterNumber} · ${startsSealed.title}`
                        : `Chapter ${activeChapterNumber} · Active`}
                    </span>
                    <div className="h-px flex-1 bg-gradient-to-l from-transparent via-amber-500/35 to-amber-500/15" />
                  </div>
                )}

                <article className="space-y-4 border-b border-slate-800/70 pb-7 last:border-b-0">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono-code uppercase tracking-wider text-amber-400/80">
                      Scene {entry.turn} ·{" "}
                      {knowsClock
                        ? formatClock(entry.clockSnapshot)
                        : `Day ${entry.clockSnapshot.day} · Morning`}
                    </span>
                    <span className="truncate text-slate-500">
                      {resolveLocLabel(entry.locationId)}
                    </span>
                  </div>

                  {entry.turn > 1 && entry.playerInput && (
                    <div className="rounded-lg border-l-2 border-amber-400/60 bg-[#121725]/85 px-3.5 py-2 text-xs italic text-amber-100/90">
                      &ldquo;{entry.playerInput}&rdquo;
                    </div>
                  )}

                  <div className="novel-prose font-prose text-[18px] leading-[1.78] tracking-[0.005em] text-[#e8e4da]">
                    {paragraphs.map((para, idx) => (
                      <p key={idx}>
                        {para
                          .split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
                          .map((part, pIdx) => {
                            if (part.startsWith("**") && part.endsWith("**")) {
                              return (
                                <strong
                                  key={pIdx}
                                  className="font-semibold text-amber-100"
                                >
                                  {part.slice(2, -2)}
                                </strong>
                              );
                            }
                            if (part.startsWith("*") && part.endsWith("*")) {
                              return (
                                <em key={pIdx} className="italic text-[#f2eee4]">
                                  {part.slice(1, -1)}
                                </em>
                              );
                            }
                            return <React.Fragment key={pIdx}>{part}</React.Fragment>;
                          })}
                      </p>
                    ))}
                  </div>

                  {entry.systemLogs.length > 0 && (
                    <div className="rounded-xl border border-amber-500/20 bg-[#0f1421] px-3.5 py-2.5">
                      <div className="mb-1.5 flex items-center gap-1.5 font-mono-code text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300/85">
                        <Terminal className="h-3 w-3" />
                        <span>[System Log]</span>
                      </div>
                      <ul className="space-y-1 font-mono-code text-[11px] leading-relaxed text-slate-300">
                        {entry.systemLogs.map((log, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-amber-400/70">›</span>
                            <span>{log}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {endsSealed && (
                    <div
                      id={`chapter-recap-${endsSealed.chapterNumber}`}
                      className="rounded-xl border border-sky-400/35 bg-gradient-to-br from-sky-950/40 via-[#101726] to-[#0d111b] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-sky-300">
                          <BookmarkCheck className="h-3.5 w-3.5" />
                          Chapter {endsSealed.chapterNumber} Complete — {endsSealed.title}
                        </span>
                        <span className="font-mono-code text-[10px] text-slate-400">
                          Scenes {endsSealed.turnStart}–{endsSealed.turnEnd}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-200">
                        {endsSealed.summary}
                      </p>
                      {endsSealed.promisesAndHooks.length > 0 && (
                        <p className="text-[11px] text-sky-200/80">
                          <span className="font-semibold text-sky-200">Lingering Hooks:</span>{" "}
                          {endsSealed.promisesAndHooks.join(" · ")}
                        </p>
                      )}
                    </div>
                  )}
                </article>
              </React.Fragment>
            );
          })}

          {isThinking && (
            <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/25 bg-[#121725] px-4 py-3 text-xs text-amber-200">
              <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
              <span>Resolving hidden D20 & drafting the next scene...</span>
            </div>
          )}

          <div ref={feedEndRef} />
        </div>
      </div>

      {/* Suggested Actions + Command Bar */}
      <div className="border-t border-amber-500/15 bg-[#0e121e]/95 px-4 py-3.5 sm:px-6">
        <div className="mx-auto max-w-[68ch] space-y-2.5">
          {suggestedActions.length > 0 && !disabled && (
            <div className="flex flex-wrap gap-1.5" aria-label="Suggested actions">
              {suggestedActions.map((act, idx) => (
                <button
                  key={idx}
                  id={`suggested-action-${idx}`}
                  type="button"
                  onClick={() => onSubmitAction(act)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/25 bg-[#141a2b] px-2.5 py-1.5 text-left text-xs text-slate-200 transition hover:border-amber-400/55 hover:bg-[#1a2236] hover:text-amber-100 cursor-pointer"
                >
                  <Sparkles className="h-3 w-3 shrink-0 text-amber-400/80" />
                  <span>{act}</span>
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              id="command-input"
              type="text"
              value={input}
              disabled={disabled}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                state.encounter.active
                  ? "Describe Maverick's tactical move (terrain, 7'2\" reach, rune combo)..."
                  : "What does Maverick do next? (Type freely or pick an action above)"
              }
              className="flex-1 rounded-xl border border-slate-700/90 bg-[#0a0d15] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none disabled:opacity-50"
            />
            <button
              id="btn-submit-command"
              type="submit"
              disabled={disabled || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/18 px-4 py-2.5 text-xs font-semibold text-amber-100 transition hover:bg-amber-500/28 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Act</span>
            </button>
          </form>
        </div>
      </div>
    </main>
  );
};
