import React from "react";
import { RotateCcw, Scale, Skull } from "lucide-react";
import type { GameState } from "../engine/types";

interface AfterlifeOverlayProps {
  state: GameState;
  onAttemptBargain: () => void;
  onAcceptPermanentDeath: () => void;
  onNewGame: () => void;
}

/**
 * Hardcore Ironman Threshold overlay when HP hits 0 (`phase: "afterlife"`).
 * STRICT UI ISOLATION: NEVER renders or inspects `gmState.ironman.afterlifePayload`.
 */
export const AfterlifeOverlay: React.FC<AfterlifeOverlayProps> = ({
  state,
  onAttemptBargain,
  onAcceptPermanentDeath,
  onNewGame,
}) => {
  if (state.meta.phase !== "afterlife") return null;

  const isPermanent = state.gmState.ironman.status === "PERMANENT_DEATH";
  const deaths = state.gmState.ironman.deathCount;
  const scarCost = 15 + Math.max(0, deaths - 1) * 10;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Hardcore Ironman Afterlife Threshold"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05060b]/92 p-4 backdrop-blur-md"
    >
      <div className="arcane-panel max-w-lg rounded-2xl border-rose-500/40 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/15">
            <Skull className="h-6 w-6 text-rose-300" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-rose-300">
              Hardcore Ironman Threshold · Crossing #{deaths}
            </p>
            <h2 className="font-display text-xl font-bold text-amber-100">
              {isPermanent ? "The Thread Has Snapped" : "Beyond Mortal Margin"}
            </h2>
          </div>
        </div>

        {isPermanent ? (
          <>
            <p className="font-prose text-base leading-relaxed text-slate-300">
              Maverick Ross&apos;s stolen heartbeat failed to catch. No respawn timer, no forgiving reload screen—only cold silence across Arbitage as an unclaimed scholarship room went dark.
            </p>
            <button
              type="button"
              onClick={onNewGame}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/18 px-4 py-2.5 text-sm font-semibold text-amber-100 hover:bg-amber-500/28 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Begin a Fresh Ironman Run
            </button>
          </>
        ) : (
          <>
            <p className="font-prose text-base leading-relaxed text-slate-300">
              Maverick&apos;s borrowed body hit zero. Something vast and patient weighed his unfinished ledger in the dark between breaths. Returning to Arbitage is not free—and every crossing sharpens the toll.
            </p>

            <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 text-xs text-rose-200 space-y-1">
              <p className="font-semibold">Threshold Trial &amp; Toll:</p>
              <p>• Hidden D20 Ironman Survival Check (DC increases with each death)</p>
              <p>• Success returns Maverick at 35% HP with +{scarCost}% permanent Soul Scaffolding scar and a Binding Debt.</p>
              <p>• Failure seals Permanent Death.</p>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={onAttemptBargain}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/18 px-4 py-2.5 text-xs font-semibold text-amber-100 hover:bg-amber-500/28 cursor-pointer"
              >
                <Scale className="h-4 w-4" />
                Face the Threshold Trial
              </button>
              <button
                type="button"
                onClick={onAcceptPermanentDeath}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-[#0d111d] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:border-rose-500/50 hover:text-rose-200 cursor-pointer"
              >
                Let Go (Permanent Death)
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
