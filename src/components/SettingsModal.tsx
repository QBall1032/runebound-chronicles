import React, { useState } from "react";
import { KeyRound, ShieldCheck, Sparkles, X } from "lucide-react";
import { RANK_POWER_CEILINGS } from "../data/crucibleCatalog";

interface SettingsModalProps {
  isOpen: boolean;
  geminiApiKey: string;
  onSaveKey: (key: string) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  geminiApiKey,
  onSaveKey,
  onClose,
}) => {
  const [draft, setDraft] = useState(geminiApiKey);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="arcane-panel max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-5 space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-amber-500/15 pb-3">
          <div>
            <h2
              id="settings-title"
              className="font-display text-lg font-bold text-amber-100"
            >
              Game Master &amp; Crucible Settings
            </h2>
            <p className="text-xs text-slate-400">
              Configure optional Gemini API key for live AI GM turns, Crucible AI synthesis, Turn-0 sealing, and Webtoon portraits.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
            aria-label="Close settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Gemini Key Input */}
        <div className="space-y-2">
          <label
            htmlFor="gemini-api-key-input"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200"
          >
            <KeyRound className="h-3.5 w-3.5" />
            Gemini API Key (Stored locally in browser localStorage)
          </label>
          <div className="flex gap-2">
            <input
              id="gemini-api-key-input"
              type="password"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="AIza... (leave empty to use Offline Story Engine)"
              className="flex-1 rounded-lg border border-slate-700 bg-[#090c14] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-amber-400/60 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                onSaveKey(draft.trim());
                onClose();
              }}
              className="rounded-lg border border-amber-400/45 bg-amber-500/18 px-4 py-2 text-xs font-semibold text-amber-100 hover:bg-amber-500/28 cursor-pointer"
            >
              Save
            </button>
          </div>
          <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Blind-sealed Turn-0 mystery &amp; afterlife payloads are never exposed in UI or console logs.
          </p>
        </div>

        {/* Rank 1-10 Power Ceilings */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-200">
            <Sparkles className="h-3.5 w-3.5" />
            Strict Rank 1–10 Power Ceilings
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-800">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-[#0a0d16] text-slate-400">
                <tr>
                  <th className="px-3 py-2">Rank</th>
                  <th className="px-3 py-2">Tier</th>
                  <th className="px-3 py-2">Ceiling Scope</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-[#0e121e]">
                {Object.values(RANK_POWER_CEILINGS).map((row) => (
                  <tr key={row.rank}>
                    <td className="px-3 py-1.5 font-mono-code font-semibold text-amber-300">
                      R{row.rank}
                    </td>
                    <td className="px-3 py-1.5 font-medium text-slate-200">
                      {row.tierName}
                    </td>
                    <td className="px-3 py-1.5 text-slate-400">
                      {row.scaleSummary}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
