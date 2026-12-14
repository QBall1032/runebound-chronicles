import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";
import type { GameState, Rune } from "../engine/types";
import {
  fromCrucibleBridgeRunes,
  toCrucibleBridgePayload,
} from "../engine/runeEngine";

interface SoulSpace3DModalProps {
  isOpen: boolean;
  state: GameState;
  geminiApiKey: string;
  onClose: () => void;
  onSyncFromBridge: (payload: {
    soulSpace: Rune[];
    highestSoulRank: number;
    keystoneRuneId: string | null;
    unattunedRunes: Rune[];
  }) => void;
}

export const SoulSpace3DModal: React.FC<SoulSpace3DModalProps> = ({
  isOpen,
  state,
  geminiApiKey,
  onClose,
  onSyncFromBridge,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const pushStateToIframe = () => {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      const payload = toCrucibleBridgePayload(
        state.player.soulSpace,
        state.player.inventory.unattunedRunes,
        geminiApiKey
      );
      win.postMessage({ type: "runebound:load-state", payload }, "*");
    };

    const handleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || typeof data !== "object" || data.source !== "runebound-crucible") {
        return;
      }

      if (data.type === "runebound:ready") {
        pushStateToIframe();
      } else if (data.type === "runebound:exit-requested") {
        onClose();
      } else if (
        (data.type === "runebound:state-changed" ||
          data.type === "runebound:state-snapshot") &&
        data.payload
      ) {
        const rawSoul = Array.isArray(data.payload?.soulSpace?.runes)
          ? data.payload.soulSpace.runes
          : null;
        const rawSandbox = Array.isArray(data.payload?.sandboxRunes)
          ? data.payload.sandboxRunes
          : [];
        if (rawSoul) {
          const syncedSoul = fromCrucibleBridgeRunes(
            rawSoul,
            state.player.keystoneRuneId
          );
          const syncedUnattuned = fromCrucibleBridgeRunes(rawSandbox, null).soulSpace;
          onSyncFromBridge({
            ...syncedSoul,
            unattunedRunes: syncedUnattuned,
          });
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [isOpen, state.player.soulSpace, state.player.inventory.unattunedRunes, state.player.keystoneRuneId, geminiApiKey, onClose, onSyncFromBridge]);

  if (!isOpen) return null;

  const isStandaloneFile =
    typeof window !== "undefined" && window.location.protocol === "file:";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Walkable 3D Soul Space"
      className="fixed inset-0 z-50 flex flex-col bg-[#06080f]/95 backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-amber-500/20 bg-[#0b0d14] px-4 py-2.5">
        <div>
          <h2 className="font-display text-sm font-bold tracking-wider text-amber-100">
            Walkable 3D Soul Space — Synced via RuneboundBridge
          </h2>
          <p className="text-[11px] text-slate-400">
            Canon invariants (Rank 1 Flawless lock &amp; Rank 2+ Keystone) remain strictly enforced on sync.
          </p>
        </div>
        <button
          id="btn-close-3d-soul-space"
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-500/25 cursor-pointer"
        >
          <X className="h-4 w-4" />
          Return to Chronicle
        </button>
      </div>
      {isStandaloneFile ? (
        <div className="flex flex-1 items-center justify-center p-8 text-center">
          <div className="max-w-md space-y-3 rounded-2xl border border-amber-500/25 bg-[#0e121e] p-6">
            <h3 className="font-display text-base font-bold text-amber-100">
              Standalone File Mode
            </h3>
            <p className="text-xs leading-relaxed text-slate-300">
              The 3D Walkable Soul Space iframe requires a hosted web URL (such as GitHub Pages). Your full 7-slot Heptagonal Crucible workbench, synthesis math, procedural glyphs, and live Gemini GM all work 100% natively right inside the Crucible tab.
            </p>
          </div>
        </div>
      ) : (
        <iframe
          ref={iframeRef}
          title="Runebound Crucible 3D Soul Space"
          src="./runebound-crucible.html?embed=1&view=soul-room&camera=3d-first&storageKey=maverick_001&returnLabel=Return+to+Chronicle"
          className="h-full w-full flex-1 border-0"
        />
      )}
    </div>
  );
};
