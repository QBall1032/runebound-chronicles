import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Crown,
  Eye,
  Flame,
  HelpCircle,
  Loader2,
  Scissors,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { GameState, Rune } from "../engine/types";
import {
  canAttuneRune,
  evaluateSynthesisPreview,
  getSoulSpaceCapacity,
  synthesizeRunes,
  type SynthesisResult,
} from "../engine/runeEngine";
import { DISCOVERY, hasDiscovery } from "../engine/discoveries";
import { RuneGlyph } from "./RuneGlyph";

interface SlottedRune {
  rune: Rune;
  source: "soul_space" | "inventory";
}

interface CruciblePanelProps {
  state: GameState;
  geminiApiKey: string;
  onCommitSynthesis: (payload: {
    forgedRune: Rune;
    consumedSoulSpaceIds: string[];
    consumedUnattunedIds: string[];
    becameKeystone: boolean;
    target: "soul_space" | "inventory";
    soulStabilityDelta: number;
    systemLog: string;
  }) => void;
  onAttuneRune: (runeId: string) => void;
  onSplitRune: (runeId: string) => void;
  onExtractRune: (runeId: string) => void;
  onOpen3DSoulSpace: () => void;
  onFocusInward: () => void;
}

function heptagonCoords(index: number) {
  const rad = ((-90 + (index * 360) / 7) * Math.PI) / 180;
  return {
    leftPct: 50 + 37.5 * Math.cos(rad),
    topPct: 50 + 37.5 * Math.sin(rad),
    svgX: 150 + 112 * Math.cos(rad),
    svgY: 150 + 112 * Math.sin(rad),
  };
}

export const CruciblePanel: React.FC<CruciblePanelProps> = ({
  state,
  geminiApiKey,
  onCommitSynthesis,
  onAttuneRune,
  onSplitRune,
  onExtractRune,
  onOpen3DSoulSpace,
  onFocusInward,
}) => {
  const knowsMagic = hasDiscovery(state, DISCOVERY.SOUL_MAGIC);
  const [slots, setSlots] = useState<(SlottedRune | null)[]>(() =>
    Array(7).fill(null)
  );
  const [intent, setIntent] = useState("");
  const [isForging, setIsForging] = useState(false);
  const [result, setResult] = useState<SynthesisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadedItems = useMemo(
    () => slots.filter((s): s is SlottedRune => s !== null),
    [slots]
  );
  const loadedRunes = useMemo(
    () => loadedItems.map((s) => s.rune),
    [loadedItems]
  );
  const loadedIds = useMemo(
    () => new Set(loadedItems.map((s) => s.rune.id)),
    [loadedItems]
  );

  const preview = useMemo(
    () => evaluateSynthesisPreview(loadedRunes, intent),
    [loadedRunes, intent]
  );

  const capacity = getSoulSpaceCapacity(state.player.soulSpace);
  const willAutoCrownKeystone =
    preview.mode === "ascension" &&
    preview.outputRank === 2 &&
    state.player.keystoneRuneId === null;
  const willInheritKeystone =
    preview.mode === "ascension" &&
    preview.outputRank >= 3 &&
    loadedRunes.some(
      (r) => r.isKeystone || r.id === state.player.keystoneRuneId
    );

  const handleLoadRune = (rune: Rune, source: "soul_space" | "inventory") => {
    if (loadedIds.has(rune.id)) return;
    setErrorMsg(null);
    setResult(null);
    setSlots((prev) => {
      const idx = prev.findIndex((s) => s === null);
      if (idx === -1) {
        setErrorMsg("All 7 heptagonal slots are filled. Unload a slot first.");
        return prev;
      }
      const next = [...prev];
      next[idx] = { rune, source };
      return next;
    });
  };

  const handleUnloadSlot = (idx: number) => {
    setResult(null);
    setErrorMsg(null);
    setSlots((prev) => {
      const next = [...prev];
      next[idx] = null;
      return next;
    });
  };

  const handleLoadAllSoulSpace = () => {
    const next: (SlottedRune | null)[] = Array(7).fill(null);
    state.player.soulSpace.slice(0, 7).forEach((rune, idx) => {
      next[idx] = { rune, source: "soul_space" };
    });
    setSlots(next);
    setResult(null);
    setErrorMsg(null);
  };

  const handleClearRing = () => {
    setSlots(Array(7).fill(null));
    setResult(null);
    setErrorMsg(null);
  };

  const handleForge = async () => {
    if (loadedItems.length < 2 || isForging) return;
    setIsForging(true);
    setErrorMsg(null);
    try {
      const synth = await synthesizeRunes(
        loadedRunes,
        intent,
        state.player.keystoneRuneId,
        { geminiApiKey }
      );
      setResult(synth);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Synthesis failed.");
    } finally {
      setIsForging(false);
    }
  };

  const handleCommitResult = (target: "soul_space" | "inventory") => {
    if (!result) return;
    const consumedSoulSpaceIds = loadedItems
      .filter((s) => s.source === "soul_space")
      .map((s) => s.rune.id);
    const consumedUnattunedIds = loadedItems
      .filter((s) => s.source === "inventory")
      .map((s) => s.rune.id);

    const stabilityDelta = result.breakdown.overreachDetected ? -8 : 0;
    onCommitSynthesis({
      forgedRune: result.rune,
      consumedSoulSpaceIds,
      consumedUnattunedIds,
      becameKeystone: result.becameKeystone,
      target,
      soulStabilityDelta: stabilityDelta,
      systemLog: `Forged ${result.rune.name} (R${result.rune.rank} · ${result.rune.perfection}% ${result.rune.badge}${result.becameKeystone ? " · KEYSTONE" : ""})`,
    });
    setSlots(Array(7).fill(null));
    setIntent("");
    setResult(null);
  };

  const synergyToneClasses: Record<typeof preview.synergyTone, string> = {
    flawless: "border-amber-400/55 bg-amber-500/15 text-amber-200",
    good: "border-emerald-500/35 bg-emerald-500/10 text-emerald-200",
    warn: "border-amber-500/30 bg-amber-500/10 text-amber-200",
    danger: "border-rose-500/45 bg-rose-500/15 text-rose-200",
  };

  const canCommitToSoulSpace = result
    ? canAttuneRune(
        state.player.soulSpace,
        result.rune,
        loadedItems
          .filter((s) => s.source === "soul_space")
          .map((s) => s.rune.id)
      ).allowed
    : false;

  if (!knowsMagic) {
    return (
      <div id="crucible-panel" className="space-y-3.5">
        <div className="arcane-panel rounded-xl p-4 space-y-3 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-amber-400/35 bg-amber-500/10">
            <Eye className="h-5 w-5 text-amber-300" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-300/80">
              Unidentified Sensation
            </p>
            <h3 className="font-display mt-0.5 text-sm font-bold text-amber-100">
              Four Hums Behind His Sternum
            </h3>
          </div>
          <p className="text-xs leading-relaxed text-slate-300">
            Maverick can feel four faint, distinct geometric vibrations resting somewhere behind his ribs, arranged around three empty hollows—but he has no idea what they are or how they work yet.
          </p>

          {/* Shrouded 7-point silhouette */}
          <div className="relative mx-auto aspect-square w-full max-w-[200px]">
            <svg viewBox="0 0 300 300" className="h-full w-full" aria-hidden="true">
              <circle
                cx="150"
                cy="150"
                r="112"
                fill="none"
                stroke="rgba(217, 167, 74, 0.22)"
                strokeWidth="1.2"
                strokeDasharray="5 5"
              />
              <polygon
                points={Array.from({ length: 7 })
                  .map((_, i) => {
                    const c = heptagonCoords(i);
                    return `${c.svgX.toFixed(1)},${c.svgY.toFixed(1)}`;
                  })
                  .join(" ")}
                fill="rgba(217, 167, 74, 0.03)"
                stroke="rgba(217, 167, 74, 0.25)"
                strokeWidth="1"
              />
            </svg>
            {Array.from({ length: 7 }).map((_, idx) => {
              const pos = heptagonCoords(idx);
              const occupied = idx < state.player.soulSpace.length;
              return (
                <div
                  key={idx}
                  style={{ left: `${pos.leftPct}%`, top: `${pos.topPct}%` }}
                  className={`absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border ${
                    occupied
                      ? "border-amber-400/50 bg-[#141a2b] text-amber-200 animate-nexus-pulse"
                      : "border-slate-800 bg-[#0b0e17] text-slate-700"
                  }`}
                >
                  {occupied ? (
                    <HelpCircle className="h-4 w-4" />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-700" />
                  )}
                </div>
              );
            })}
          </div>

          <button
            id="btn-focus-inward"
            type="button"
            onClick={onFocusInward}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/18 px-3 py-2.5 text-xs font-semibold text-amber-100 transition hover:bg-amber-500/28 cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5 text-amber-300" />
            Focus Inward &amp; Probe the Four Hums
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="crucible-panel" className="space-y-3.5">
      {/* Header + 3D Soul Space Launcher */}
      <div className="arcane-panel rounded-xl p-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300/85">
              Runebound Crucible
            </p>
            <p className="text-[11px] text-slate-400">
              7 Equal Slots · No Core Rune · Cap {capacity.countAtHighestRank}/7 R{capacity.highestRank}
            </p>
          </div>
          <button
            id="btn-walk-3d-soul-space"
            type="button"
            onClick={onOpen3DSoulSpace}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/45 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-amber-100 transition hover:bg-amber-500/25 cursor-pointer"
            title="Open your full Walkable 3D Soul Space synced via RuneboundBridge"
          >
            <Box className="h-3.5 w-3.5 text-amber-300" />
            <span>3D Soul Space</span>
          </button>
        </div>
      </div>

      {/* 7-Slot Heptagonal Ring (No Core Slot) */}
      <div className="arcane-panel rounded-xl p-3.5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Heptagonal Convergence ({loadedItems.length}/7)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleLoadAllSoulSpace}
              className="rounded border border-slate-700 bg-[#0b0e17] px-2 py-0.5 text-[10px] text-slate-300 transition hover:border-amber-400/40 hover:text-amber-100 cursor-pointer"
            >
              Load Soul Space
            </button>
            {loadedItems.length > 0 && (
              <button
                type="button"
                onClick={handleClearRing}
                className="rounded border border-slate-800 bg-[#0b0e17] px-2 py-0.5 text-[10px] text-slate-400 transition hover:text-rose-300 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[268px]">
          <svg
            viewBox="0 0 300 300"
            className="h-full w-full select-none"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="crucible-nexus" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f5c86b" stopOpacity="0.32" />
                <stop offset="55%" stopColor="#d9a74a" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#0b0d14" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Outer & Inner arcane rings */}
            <circle
              cx="150"
              cy="150"
              r="128"
              fill="none"
              stroke="rgba(217, 167, 74, 0.2)"
              strokeWidth="1"
              strokeDasharray="4 6"
              className="origin-center animate-slow-spin"
            />
            <circle
              cx="150"
              cy="150"
              r="112"
              fill="none"
              stroke="rgba(217, 167, 74, 0.25)"
              strokeWidth="1.2"
            />
            <polygon
              points={Array.from({ length: 7 })
                .map((_, i) => {
                  const c = heptagonCoords(i);
                  return `${c.svgX.toFixed(1)},${c.svgY.toFixed(1)}`;
                })
                .join(" ")}
              fill="rgba(217, 167, 74, 0.03)"
              stroke="rgba(217, 167, 74, 0.35)"
              strokeWidth="1.2"
            />

            {/* Convergence rays from filled slots to center nexus */}
            {slots.map((slot, i) => {
              if (!slot) return null;
              const c = heptagonCoords(i);
              return (
                <line
                  key={i}
                  x1={c.svgX}
                  y1={c.svgY}
                  x2="150"
                  y2="150"
                  stroke={
                    preview.synergyTone === "danger"
                      ? "rgba(244, 63, 94, 0.65)"
                      : "rgba(245, 200, 107, 0.55)"
                  }
                  strokeWidth="1.6"
                  strokeDasharray="4 3"
                />
              );
            })}

            {/* Pure Convergence Nexus (NO core rune slot!) */}
            <circle
              cx="150"
              cy="150"
              r="42"
              fill="url(#crucible-nexus)"
              className="origin-center animate-nexus-pulse"
            />
            <circle
              cx="150"
              cy="150"
              r="24"
              fill="#0b0d14"
              stroke="rgba(245, 200, 107, 0.45)"
              strokeWidth="1.2"
            />
          </svg>

          {/* Center Nexus Label */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono-code text-[10px] font-bold text-amber-200">
              {preview.mode === "ascension"
                ? `R${preview.outputRank}`
                : preview.mode === "compound"
                  ? `R${preview.outputRank}`
                  : "NEXUS"}
            </span>
            <span className="text-[8px] uppercase tracking-wider text-slate-400">
              {preview.mode === "ascension"
                ? "Ascend"
                : preview.mode === "compound"
                  ? "Fuse"
                  : "7 Equal"}
            </span>
          </div>

          {/* 7 Equal Heptagon Slots */}
          {slots.map((slot, idx) => {
            const pos = heptagonCoords(idx);
            return (
              <button
                key={idx}
                id={`crucible-slot-${idx}`}
                type="button"
                onClick={() => slot && handleUnloadSlot(idx)}
                style={{ left: `${pos.leftPct}%`, top: `${pos.topPct}%` }}
                title={
                  slot
                    ? `${slot.rune.name} (R${slot.rune.rank}) — Click to unload`
                    : `Equal Slot ${idx + 1} — Click a rune below to load`
                }
                className={`absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition ${
                  slot
                    ? "border-amber-400/65 bg-[#111625] shadow-[0_0_16px_rgba(245,200,107,0.22)] hover:border-rose-400/70 cursor-pointer"
                    : "border-slate-700/90 bg-[#0b0e18]/90 text-slate-600"
                }`}
              >
                {slot ? (
                  <div className="relative">
                    <RuneGlyph rune={slot.rune} size={38} />
                    <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-slate-900 text-slate-300">
                      <X className="h-2.5 w-2.5" />
                    </span>
                  </div>
                ) : (
                  <span className="font-mono-code text-[10px]">{idx + 1}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Live Synergy Feedback Bar */}
        <div
          id="crucible-synergy-bar"
          className={`mt-2 rounded-lg border px-2.5 py-2 text-[11px] ${synergyToneClasses[preview.synergyTone]}`}
        >
          <div className="flex items-center justify-between gap-2 font-semibold">
            <span className="inline-flex items-center gap-1.5">
              {preview.synergyTone === "danger" ? (
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
              )}
              {preview.synergyLabel}
            </span>
            {preview.mode !== "insufficient" && (
              <span className="font-mono-code text-[10px]">
                Est. {preview.score}%
              </span>
            )}
          </div>
          {(willAutoCrownKeystone || willInheritKeystone) && (
            <p className="mt-1 inline-flex items-center gap-1 text-[10px] text-amber-200">
              <Crown className="h-3 w-3" />
              {willAutoCrownKeystone
                ? "First Rank 2 Ascension — will automatically crown as Keystone Rune!"
                : "Keystone Rune included — Keystone status will inherit to Rank " +
                  preview.outputRank +
                  "!"}
            </p>
          )}
        </div>

        {/* Intent & Conceptual Focus */}
        <div className="mt-3 space-y-2">
          <label
            htmlFor="crucible-intent-input"
            className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400"
          >
            Intent & Conceptual Focus
          </label>
          <textarea
            id="crucible-intent-input"
            rows={2}
            value={intent}
            onChange={(e) => setIntent(e.target.value)}
            placeholder="Describe a crisp, rank-appropriate magical vector (e.g., Channel focused wind currents to accelerate fiery sparks in a tight tactical cone)..."
            className="w-full rounded-lg border border-slate-800 bg-[#090c14] p-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-amber-400/55 focus:outline-none"
          />

          <button
            id="btn-forge-crucible"
            type="button"
            disabled={loadedItems.length < 2 || isForging}
            onClick={handleForge}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/18 px-3 py-2 text-xs font-semibold text-amber-100 transition hover:bg-amber-500/28 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
          >
            {isForging ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Converging Matrix...</span>
              </>
            ) : (
              <>
                <Flame className="h-3.5 w-3.5 text-amber-300" />
                <span>
                  {preview.mode === "ascension"
                    ? `Ascend to Rank ${preview.outputRank}`
                    : preview.mode === "compound"
                      ? `Compound Fuse (${loadedItems.length} Runes · R${preview.outputRank})`
                      : "Load 2+ Runes to Synthesize"}
                </span>
              </>
            )}
          </button>
        </div>

        {errorMsg && (
          <p className="mt-2 rounded-lg border border-rose-500/35 bg-rose-950/40 px-2.5 py-1.5 text-[11px] text-rose-200">
            {errorMsg}
          </p>
        )}
      </div>

      {/* Forged Result Preview Card */}
      {result && (
        <div className="rounded-xl border border-amber-400/55 bg-gradient-to-b from-amber-500/12 to-[#101422] p-3.5 space-y-2.5">
          <div className="flex items-start gap-3">
            <RuneGlyph rune={result.rune} size={54} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <h4 className="font-display text-sm font-bold text-amber-100">
                  {result.rune.name}
                </h4>
                {result.becameKeystone && (
                  <span className="inline-flex items-center gap-0.5 rounded bg-amber-400/25 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-200">
                    <Crown className="h-2.5 w-2.5" />
                    Keystone
                  </span>
                )}
              </div>
              <p className="font-mono-code text-[10px] text-amber-300/90">
                Rank {result.rune.rank} · {result.rune.perfection}% {result.rune.badge} ·{" "}
                {result.engineUsed}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                {result.rune.description}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!canCommitToSoulSpace}
              onClick={() => handleCommitResult("soul_space")}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-emerald-400/45 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-100 transition hover:bg-emerald-500/25 disabled:opacity-40 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Attune to Soul Space
            </button>
            <button
              type="button"
              onClick={() => handleCommitResult("inventory")}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-[#0b0e17] px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:border-amber-400/40 cursor-pointer"
            >
              Store on Catchpaper
            </button>
          </div>
        </div>
      )}

      {/* Soul Space Rune Loader (No Rank 1 Crown Button!) */}
      <div className="arcane-panel-subtle rounded-xl p-3 space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          Attuned Soul Space ({state.player.soulSpace.length})
        </p>
        <div className="space-y-1.5">
          {state.player.soulSpace.map((rune) => {
            const isLoaded = loadedIds.has(rune.id);
            return (
              <div
                key={rune.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/85 bg-[#0b0e17] px-2.5 py-1.5"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <RuneGlyph rune={rune} size={26} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="truncate text-xs font-medium text-slate-100">
                        {rune.name}
                      </span>
                      {rune.isKeystone && rune.rank >= 2 && (
                        <Crown className="h-3 w-3 shrink-0 text-amber-300" />
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400">
                      R{rune.rank} · {rune.perfection}% {rune.badge ?? "Flawless"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {rune.rank >= 2 && rune.components && rune.components.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onSplitRune(rune.id)}
                      title="Split Rank 2+ rune back into constituents (+8% Scaffolding Damage)"
                      className="rounded border border-rose-500/35 bg-rose-500/10 p-1 text-rose-200 hover:bg-rose-500/20 cursor-pointer"
                    >
                      <Scissors className="h-3 w-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isLoaded}
                    onClick={() => handleLoadRune(rune, "soul_space")}
                    className="rounded border border-amber-500/35 bg-amber-500/12 px-2 py-1 text-[10px] font-semibold text-amber-100 hover:bg-amber-500/22 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {isLoaded ? "Loaded" : "Load"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onExtractRune(rune.id)}
                    title="Force-extract rune out of Soul Space (+6% Scaffolding Damage)"
                    className="rounded p-1 text-slate-500 hover:bg-rose-950/60 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Unattuned Runes from Inventory */}
      <div className="arcane-panel-subtle rounded-xl p-3 space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          Unattuned Runes in Satchel ({state.player.inventory.unattunedRunes.length})
        </p>
        {state.player.inventory.unattunedRunes.length === 0 ? (
          <p className="text-[11px] text-slate-500">
            Harvest Rank 1 runes from monsters with Catchpaper or trade at Campus Market to bring them here.
          </p>
        ) : (
          <div className="space-y-1.5">
            {state.player.inventory.unattunedRunes.map((rune) => {
              const isLoaded = loadedIds.has(rune.id);
              return (
                <div
                  key={rune.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/20 bg-[#0b0e17] px-2.5 py-1.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <RuneGlyph rune={rune} size={24} />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-amber-100">
                        {rune.name}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        R{rune.rank} · {rune.perfection}% {rune.badge}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onAttuneRune(rune.id)}
                      disabled={capacity.isFull && rune.rank === capacity.highestRank}
                      className="rounded border border-emerald-500/35 bg-emerald-500/12 px-2 py-1 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-500/22 disabled:opacity-40 cursor-pointer"
                    >
                      Attune
                    </button>
                    <button
                      type="button"
                      disabled={isLoaded}
                      onClick={() => handleLoadRune(rune, "inventory")}
                      className="rounded border border-amber-500/35 bg-amber-500/12 px-2 py-1 text-[10px] font-semibold text-amber-100 hover:bg-amber-500/22 disabled:opacity-40 cursor-pointer"
                    >
                      {isLoaded ? "Loaded" : "Load"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
