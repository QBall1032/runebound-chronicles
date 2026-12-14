import React from "react";
import {
  Clock,
  Coins,
  Crown,
  Eye,
  Flame,
  Heart,
  HelpCircle,
  Package,
  ScrollText,
  ShieldAlert,
  Sparkles,
  User,
  Zap,
} from "lucide-react";
import type { GameState, Rune } from "../engine/types";
import { formatClock } from "../engine/markdownExporter";
import { getSoulSpaceCapacity } from "../engine/runeEngine";
import { DISCOVERY, hasDiscovery } from "../engine/discoveries";
import { RuneGlyph } from "./RuneGlyph";

interface LeftCharacterSheetProps {
  state: GameState;
  onAttuneRune: (runeId: string) => void;
  onOpenCrucible: () => void;
  onInspectItem: (actionPrompt: string) => void;
}

const TRAIT_META: Record<
  string,
  { label: string; desc: string; tone: "warn" | "good" | "neutral" }
> = {
  proprioception_shock: {
    label: "Proprioception Shock",
    desc: "-2 on tight-space agility/dodge rolls while adjusting to a 7'2\" frame.",
    tone: "warn",
  },
  long_reach: {
    label: "Long Reach",
    desc: "+2 on reach, leverage, and spacing actions thanks to a 7'2\" wingspan.",
    tone: "good",
  },
};

function formatSlugLabel(slug: string): string {
  return slug
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export const LeftCharacterSheet: React.FC<LeftCharacterSheetProps> = ({
  state,
  onAttuneRune,
  onOpenCrucible,
  onInspectItem,
}) => {
  const { player, meta } = state;
  const knowsWorld = hasDiscovery(state, DISCOVERY.WORLD_ARBITAGE);
  const knowsClock = hasDiscovery(state, DISCOVERY.CLOCK_KNOWN);
  const knowsMagic = hasDiscovery(state, DISCOVERY.SOUL_MAGIC);
  const knowsRunes = hasDiscovery(state, DISCOVERY.RUNES_IDENTIFIED);
  const knowsSatchel = hasDiscovery(state, DISCOVERY.SATCHEL_SEARCHED);
  const knowsCurrency = hasDiscovery(state, DISCOVERY.CURRENCY_KNOWN);
  const knowsCatchpaper = hasDiscovery(state, DISCOVERY.CATCHPAPER_KNOWN);
  const knowsStudentPlan = hasDiscovery(state, DISCOVERY.STUDENT_PLAN_KNOWN);

  const capacity = getSoulSpaceCapacity(player.soulSpace);
  const highestRankRunes = player.soulSpace.filter(
    (r) => r.rank === capacity.highestRank
  );
  const keystoneRune: Rune | undefined =
    player.keystoneRuneId && player.highestSoulRank >= 2
      ? player.soulSpace.find((r) => r.id === player.keystoneRuneId)
      : undefined;

  const hostLabel = player.discoveredHostName
    ? `${player.discoveredHostName} (${player.physicalProfile.height})`
    : `Unknown (${player.physicalProfile.height} Lanky Build)`;

  const phaseBadge = !knowsWorld && meta.phase === "academy" ? "unknown" : meta.phase;
  const clockLabel = knowsClock
    ? formatClock(meta.clock)
    : `Day ${meta.clock.day} · Early Morning (??:??)`;

  const hpPct = Math.round((player.hp / Math.max(1, player.maxHp)) * 100);
  const soulPct = Math.round(
    (player.soulEnergy / Math.max(1, player.maxSoulEnergy)) * 100
  );

  return (
    <aside
      aria-label="Character and Soul Sheet"
      className="flex h-full flex-col gap-3 overflow-y-auto border-r border-amber-500/15 bg-[#0d1019]/95 p-3.5"
    >
      {/* Identity & Fluid Clock */}
      <div className="arcane-panel rounded-xl p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-400/80">
              Identity
            </p>
            <h2 className="font-display text-base font-bold tracking-wide text-amber-100">
              {player.earthName}
            </h2>
          </div>
          <span className="rounded-md border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200">
            {phaseBadge}
          </span>
        </div>

        <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-slate-800/90 bg-[#0a0d15] px-2.5 py-2">
          <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">
              Host Body
            </p>
            <p
              id="host-name-display"
              className="truncate text-xs font-medium text-slate-200"
            >
              {hostLabel}
            </p>
          </div>
        </div>

        <div
          id="fluid-clock-display"
          className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-amber-500/20 bg-[#121726] px-2.5 py-1.5"
        >
          <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] font-medium text-amber-200">
            <Clock className="h-3.5 w-3.5 text-amber-400" />
            {clockLabel}
          </span>
        </div>
      </div>

      {/* Vitals */}
      <div className="arcane-panel-subtle rounded-xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
            <Heart className="h-3.5 w-3.5 text-rose-400" />
            Vitality
          </span>
          <span className="font-mono-code text-xs text-slate-200">
            {player.hp} / {player.maxHp}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
          <div
            className="h-full rounded-full bg-gradient-to-r from-rose-600 to-rose-400 transition-all duration-300"
            style={{ width: `${hpPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between pt-0.5 text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
            <Zap className="h-3.5 w-3.5 text-sky-400" />
            {knowsMagic ? "Soul Energy" : "Strange Internal Pulse"}
          </span>
          <span className="font-mono-code text-xs text-slate-200">
            {player.soulEnergy} / {player.maxSoulEnergy}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-600 to-cyan-300 transition-all duration-300"
            style={{ width: `${soulPct}%` }}
          />
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="rounded-lg border border-slate-800/80 bg-[#0b0e17] px-2.5 py-1.5">
            <p className="text-[10px] text-slate-500">
              {knowsMagic ? "Soul Stability" : "Equilibrium"}
            </p>
            <p className="font-mono-code text-xs font-semibold text-emerald-300">
              {player.soulStability}%
            </p>
          </div>
          <div className="rounded-lg border border-slate-800/80 bg-[#0b0e17] px-2.5 py-1.5">
            <p className="text-[10px] text-slate-500">
              {knowsMagic ? "Scaffolding Dmg" : "Internal Strain"}
            </p>
            <p
              className={`font-mono-code text-xs font-semibold ${
                player.scaffoldingDamage > 0 ? "text-rose-300" : "text-slate-300"
              }`}
            >
              {player.scaffoldingDamage}%
            </p>
          </div>
        </div>
      </div>

      {/* Active Sensations / Traits */}
      <div className="arcane-panel-subtle rounded-xl p-3">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          Physical Sensations
        </p>
        <div className="flex flex-wrap gap-1.5">
          {player.physicalProfile.activeTraits.map((trait) => {
            const info = TRAIT_META[trait] ?? {
              label: formatSlugLabel(trait),
              desc: "Active physical or arcane condition.",
              tone: "neutral" as const,
            };
            const toneClass =
              info.tone === "warn"
                ? "border-amber-500/35 bg-amber-500/10 text-amber-200"
                : info.tone === "good"
                  ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
                  : "border-slate-700 bg-slate-800/70 text-slate-200";
            return (
              <span
                key={trait}
                title={info.desc}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${toneClass}`}
              >
                {info.tone === "warn" && <ShieldAlert className="h-3 w-3" />}
                {info.label}
              </span>
            );
          })}
        </div>
      </div>

      {/* 7-Pip Inner Chamber / Soul Space (Shrouded until discovered!) */}
      <div className="arcane-panel rounded-xl p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300/80">
              {knowsMagic
                ? `Soul Space · Rank ${capacity.highestRank}`
                : "Strange Internal Hums"}
            </p>
            <p className="text-[11px] text-slate-400">
              {knowsMagic
                ? `${capacity.countAtHighestRank} / 7 Highest-Rank Slots`
                : `${capacity.countAtHighestRank} Active · ${7 - capacity.countAtHighestRank} Empty Hollows`}
            </p>
          </div>
          <button
            id="btn-sidebar-open-crucible"
            type="button"
            onClick={onOpenCrucible}
            className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/12 px-2 py-1 text-[10px] font-semibold text-amber-200 transition hover:bg-amber-500/22 cursor-pointer"
          >
            {knowsMagic ? (
              <>
                <Flame className="h-3 w-3" />
                Crucible
              </>
            ) : (
              <>
                <Eye className="h-3 w-3" />
                Focus
              </>
            )}
          </button>
        </div>

        {/* 7 Pips */}
        <div
          className="mt-2.5 grid grid-cols-7 gap-1.5"
          aria-label="Internal 7-slot capacity"
        >
          {Array.from({ length: 7 }).map((_, idx) => {
            const rune = highestRankRunes[idx];
            return (
              <div
                key={idx}
                title={
                  rune
                    ? knowsRunes
                      ? `${rune.name} (R${rune.rank} · ${rune.perfection}% ${rune.badge ?? ""})`
                      : `Unidentified Geometric Imprint #${idx + 1}`
                    : "Empty Space"
                }
                className={`flex aspect-square items-center justify-center rounded-lg border transition ${
                  rune
                    ? rune.isKeystone && knowsMagic
                      ? "border-amber-400/70 bg-amber-500/15"
                      : "border-amber-500/30 bg-[#121726]"
                    : "border-slate-800/90 bg-[#090c14]"
                }`}
              >
                {rune ? (
                  knowsRunes ? (
                    <RuneGlyph rune={rune} size={28} />
                  ) : (
                    <HelpCircle className="h-4 w-4 text-amber-300/70" />
                  )
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-700" />
                )}
              </div>
            );
          })}
        </div>

        {/* Keystone Status (Only shown once magic system is discovered!) */}
        {knowsMagic && (
          <div
            className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-[#0a0d16] px-2.5 py-1.5 text-[11px]"
            title="Keystone Rune is automatically assigned on your first Rank 2 seven-rune ascension."
          >
            <span className="inline-flex shrink-0 items-center gap-1.5 text-slate-400">
              <Crown className="h-3.5 w-3.5 text-amber-400/80" />
              Keystone
            </span>
            {keystoneRune ? (
              <span className="truncate font-semibold text-amber-200">
                {keystoneRune.name} (R{keystoneRune.rank})
              </span>
            ) : (
              <span className="truncate text-[10px] text-slate-500">
                None (Unlocks at R2)
              </span>
            )}
          </div>
        )}

        {/* Rune / Unidentified Imprint List */}
        <div className="mt-2.5 space-y-1.5">
          {knowsRunes ? (
            player.soulSpace.map((rune) => (
              <div
                key={rune.id}
                className="flex items-center gap-2 rounded-lg border border-slate-800/80 bg-[#0d111d] px-2 py-1.5"
              >
                <RuneGlyph rune={rune} size={26} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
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
            ))
          ) : (
            <button
              type="button"
              onClick={() =>
                onInspectItem(
                  "Close his eyes and focus on the four strange geometric hums inside his chest"
                )
              }
              className="w-full rounded-lg border border-dashed border-amber-500/30 bg-[#0b0f1b] px-3 py-2 text-left text-[11px] text-amber-200/85 transition hover:border-amber-400/55 hover:bg-[#111729] cursor-pointer"
            >
              4 faint geometric hums sit behind his sternum. Focus inward to figure out what they are →
            </button>
          )}
        </div>
      </div>

      {/* Coin & Student Plan (Shrouded until searched/learned!) */}
      <div className="arcane-panel-subtle rounded-xl p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            <Coins className="h-3.5 w-3.5 text-amber-400" />
            {knowsCurrency ? "Purse" : "Coins / Pockets"}
          </span>
          {knowsStudentPlan && player.studentPlanActive && (
            <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-emerald-300">
              Student Plan Active
            </span>
          )}
        </div>
        {knowsCurrency ? (
          <div className="mt-2 grid grid-cols-3 gap-1.5 font-mono-code text-xs">
            <div className="rounded-lg border border-slate-800/80 bg-[#0b0e17] px-2 py-1 text-center">
              <span className="font-semibold text-amber-300">
                {player.currency.gold}
              </span>
              <span className="ml-1 text-[10px] text-slate-500">gp</span>
            </div>
            <div className="rounded-lg border border-slate-800/80 bg-[#0b0e17] px-2 py-1 text-center">
              <span className="font-semibold text-slate-200">
                {player.currency.silver}
              </span>
              <span className="ml-1 text-[10px] text-slate-500">sp</span>
            </div>
            <div className="rounded-lg border border-slate-800/80 bg-[#0b0e17] px-2 py-1 text-center">
              <span className="font-semibold text-orange-300">
                {player.currency.copper}
              </span>
              <span className="ml-1 text-[10px] text-slate-500">cp</span>
            </div>
          </div>
        ) : (
          <p className="mt-2 text-[11px] text-slate-500">
            Unknown — Maverick hasn&apos;t checked the bag or pockets yet.
          </p>
        )}
      </div>

      {/* Inventory & Unattuned Runes */}
      <div className="arcane-panel-subtle rounded-xl p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-1">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            <Package className="h-3.5 w-3.5 text-slate-400" />
            Belongings
          </span>
          {knowsSatchel && (
            <span className="inline-flex items-center gap-1 rounded border border-amber-500/25 bg-amber-500/10 px-1.5 py-0.5 font-mono-code text-[10px] text-amber-200">
              <ScrollText className="h-3 w-3" />
              {knowsCatchpaper ? "Catchpaper" : "Glossy Parchment"} ×
              {player.inventory.catchpaper}
            </span>
          )}
        </div>

        {!knowsSatchel ? (
          <button
            type="button"
            onClick={() =>
              onInspectItem(
                "Search the battered leather bag draped over the wooden chair"
              )
            }
            className="w-full rounded-md border border-dashed border-slate-700 bg-[#0b0e17] px-2.5 py-2 text-left text-[11px] text-slate-300 transition hover:border-amber-400/45 hover:text-amber-100 cursor-pointer"
          >
            Battered Leather Bag (Unsearched) — Click to search →
          </button>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {player.inventory.items.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() =>
                  onInspectItem(`Inspect the ${formatSlugLabel(item)}`)
                }
                className="rounded-md border border-slate-800 bg-[#0b0e17] px-2 py-1 text-[11px] text-slate-300 transition hover:border-amber-400/40 hover:text-amber-100 cursor-pointer"
                title="Click to inspect in Chronicle"
              >
                {formatSlugLabel(item)}
              </button>
            ))}
          </div>
        )}

        {player.inventory.unattunedRunes.length > 0 && (
          <div className="pt-1 border-t border-slate-800/80 space-y-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-300/80">
              Sealed Parchment Runes ({player.inventory.unattunedRunes.length})
            </p>
            {player.inventory.unattunedRunes.map((rune) => (
              <div
                key={rune.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/20 bg-[#0d111d] px-2 py-1.5"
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
                <button
                  type="button"
                  onClick={() => onAttuneRune(rune.id)}
                  disabled={capacity.isFull && rune.rank === capacity.highestRank}
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2 py-1 text-[10px] font-semibold text-emerald-200 transition hover:bg-emerald-500/20 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Sparkles className="h-2.5 w-2.5" />
                  Attune
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};
