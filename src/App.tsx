import React, { useCallback, useEffect, useReducer, useRef, useState } from "react";
import type { GameState, Rune } from "./engine/types";
import {
  createInitialGameState,
  gameReducer,
  hydrateGameState,
} from "./engine/gameReducer";
import {
  getOpeningTurnResponse,
  runGmTurn,
  sealTurnZeroSecrets,
} from "./engine/gmClient";
import { buildRollContext } from "./engine/dice";
import { ensureNpcPortrait } from "./engine/portraitService";
import { downloadChapterMarkdown } from "./engine/markdownExporter";
import {
  AUTO_CHAPTER_TURN_INTERVAL,
  MIN_MANUAL_CHAPTER_TURNS,
  getUnsummarizedTurns,
  summarizeChapter,
} from "./engine/storyMemory";
import { LeftCharacterSheet } from "./components/LeftCharacterSheet";
import { CenterChronicle } from "./components/CenterChronicle";
import {
  RightContextDrawer,
  type DrawerTab,
} from "./components/RightContextDrawer";
import { CruciblePanel } from "./components/CruciblePanel";
import { SoulSpace3DModal } from "./components/SoulSpace3DModal";
import { AfterlifeOverlay } from "./components/AfterlifeOverlay";
import { SettingsModal } from "./components/SettingsModal";

const STORAGE_STATE_KEY = "runebound_chronicles_maverick_state_v2";
const STORAGE_ACTIONS_KEY = "runebound_chronicles_maverick_actions_v2";
const STORAGE_GEMINI_KEY = "runebound_crucible_gemini_key";

function loadSavedState(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (parsed?.meta && parsed?.player && Array.isArray(parsed?.chronicle)) {
      return hydrateGameState(parsed);
    }
    return null;
  } catch {
    return null;
  }
}

function loadSavedActions(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_ACTIONS_KEY);
    if (!raw) return getOpeningTurnResponse().suggestedActions;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : getOpeningTurnResponse().suggestedActions;
  } catch {
    return getOpeningTurnResponse().suggestedActions;
  }
}

function buildFreshCampaign(): { state: GameState; actions: string[] } {
  const base = createInitialGameState();
  const opening = getOpeningTurnResponse();
  const turn1 = gameReducer(base, {
    type: "COMMIT_TURN",
    playerInput: "[Campaign Start]",
    response: opening,
  });
  return { state: turn1, actions: opening.suggestedActions };
}

export default function App() {
  const initialRef = useRef<{ state: GameState; actions: string[] } | null>(null);
  if (!initialRef.current) {
    const saved = loadSavedState();
    initialRef.current = saved
      ? { state: saved, actions: loadSavedActions() }
      : buildFreshCampaign();
  }

  const [state, dispatch] = useReducer(gameReducer, initialRef.current.state);
  const [suggestedActions, setSuggestedActions] = useState<string[]>(
    initialRef.current.actions
  );
  const [activeTab, setActiveTab] = useState<DrawerTab>("scene");
  const [mobilePane, setMobilePane] = useState<"sheet" | "chronicle" | "drawer">("chronicle");
  const [isThinking, setIsThinking] = useState(false);
  const [isSummarizingChapter, setIsSummarizingChapter] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [is3DModalOpen, setIs3DModalOpen] = useState(false);
  const summarizingTurnRef = useRef<number>(0);
  const [geminiApiKey, setGeminiApiKey] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_GEMINI_KEY) ?? "";
    } catch {
      return "";
    }
  });

  // Persist GameState + suggested actions to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(state));
      localStorage.setItem(STORAGE_ACTIONS_KEY, JSON.stringify(suggestedActions));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, suggestedActions]);

  // Turn-0 Blind Seal: silently seal hostMystery + afterlifePayload once on New Game
  useEffect(() => {
    if (state.gmState.hostMystery.generatedOnTurnZero) return;
    let cancelled = false;
    sealTurnZeroSecrets(geminiApiKey).then((sealed) => {
      if (cancelled) return;
      dispatch({
        type: "SEAL_TURN_ZERO",
        hostMysteryPayload: sealed.hostMysteryPayload,
        afterlifePayload: sealed.afterlifePayload,
      });
    });
    return () => {
      cancelled = true;
    };
  }, [state.gmState.hostMystery.generatedOnTurnZero, geminiApiKey]);

  // Auto-cached Webtoon Portraits across all Book-era canon NPCs
  useEffect(() => {
    const npcIdsToCheck = new Set<string>();
    if (state.meta.activeSpeakerNpcId) {
      npcIdsToCheck.add(state.meta.activeSpeakerNpcId);
    }
    for (const rel of Object.values(state.relationships)) {
      if (rel.met) npcIdsToCheck.add(rel.npcId);
    }

    const bookCap = state.meta.currentBook ?? 1;
    for (const npcId of npcIdsToCheck) {
      if (state.portraitCache[npcId]) continue;
      ensureNpcPortrait(npcId, state.portraitCache, geminiApiKey, bookCap).then(
        (asset) => {
          if (asset) {
            dispatch({ type: "CACHE_PORTRAIT", asset });
          }
        }
      );
    }
  }, [
    state.meta.activeSpeakerNpcId,
    state.meta.currentBook,
    state.relationships,
    state.portraitCache,
    geminiApiKey,
  ]);

  const handleSaveApiKey = (nextKey: string) => {
    setGeminiApiKey(nextKey);
    try {
      if (nextKey) localStorage.setItem(STORAGE_GEMINI_KEY, nextKey);
      else localStorage.removeItem(STORAGE_GEMINI_KEY);
    } catch {
      // ignore
    }
  };

  const handleSealChapter = useCallback(
    async (isAuto = false) => {
      if (isSummarizingChapter) return;
      const unsummarized = getUnsummarizedTurns(state);
      if (unsummarized.length === 0) return;
      if (!isAuto && unsummarized.length < MIN_MANUAL_CHAPTER_TURNS) return;

      setIsSummarizingChapter(true);
      try {
        const result = await summarizeChapter(state, geminiApiKey);
        if (result) {
          dispatch({
            type: "COMMIT_CHAPTER_SUMMARY",
            chapter: result.chapter,
            rollingSynopsis: result.rollingSynopsis,
            newPersistentFacts: result.newPersistentFacts,
          });
        }
      } finally {
        setIsSummarizingChapter(false);
      }
    },
    [isSummarizingChapter, state, geminiApiKey]
  );

  // Automatic Rolling Chapter Summary every AUTO_CHAPTER_TURN_INTERVAL turns
  useEffect(() => {
    if (isThinking || isSummarizingChapter) return;
    const unsummarized = getUnsummarizedTurns(state);
    if (unsummarized.length < AUTO_CHAPTER_TURN_INTERVAL) return;
    if (summarizingTurnRef.current === state.meta.turn) return;

    summarizingTurnRef.current = state.meta.turn;
    handleSealChapter(true);
  }, [
    state.meta.turn,
    state.storyMemory.activeChapterStartTurn,
    isThinking,
    isSummarizingChapter,
    handleSealChapter,
    state,
  ]);

  const handleSubmitAction = useCallback(
    async (actionText: string) => {
      if (isThinking || state.gmState.ironman.status === "PERMANENT_DEATH") {
        return;
      }
      setIsThinking(true);
      try {
        const rollContext = buildRollContext(actionText, state);
        const { response, fallbackNote } = await runGmTurn(
          state,
          actionText,
          rollContext,
          geminiApiKey
        );

        const extraLogs: string[] = [];
        if (fallbackNote) extraLogs.push(fallbackNote);
        if (rollContext && rollContext.creativityBonus > 0) {
          extraLogs.push(
            `Tactical Creativity Reward: +${rollContext.creativityBonus}${rollContext.secondD20 !== undefined ? " (Advantage)" : ""}`
          );
        }

        dispatch({
          type: "COMMIT_TURN",
          playerInput: actionText,
          response,
          extraSystemLogs: extraLogs,
        });
        setSuggestedActions(response.suggestedActions);
      } finally {
        setIsThinking(false);
      }
    },
    [isThinking, state, geminiApiKey]
  );

  const handleResetGame = () => {
    summarizingTurnRef.current = 0;
    const fresh = buildFreshCampaign();
    dispatch({ type: "RESET_GAME", freshState: fresh.state });
    setSuggestedActions(fresh.actions);
    setActiveTab("scene");
  };

  const handleAttemptAfterlifeBargain = () => {
    const dc = 10 + (state.gmState.ironman.deathCount - 1) * 4;
    const roll = Math.floor(Math.random() * 20) + 1;
    const scarCost = 15 + Math.max(0, state.gmState.ironman.deathCount - 1) * 10;

    if (roll >= dc) {
      dispatch({
        type: "RETURN_FROM_AFTERLIFE",
        debt: `Threshold Vow #${state.gmState.ironman.deathCount} (Bound at Crossing)`,
        scaffoldingScar: scarCost,
        narrative: `Maverick refused to fold his hand. With grim business-major pragmatism, he accepted the steep terms pressed into his soul's scaffolding and felt the dark snap violently back into sharp morning light.

He gasped awake on the floorboards of Room 14, cold sweat plastering his tunic to his ribs, a permanent hairline ache etched deep across his Soul Scaffolding—alive, barely, and acutely aware that the next crossing would cost far more.`,
        systemLogs: [
          `[AFTERLIFE TRIAL PASSED] Returned to Arbitage (35% HP · +${scarCost}% Soul Scaffolding Scar · Binding Debt logged)`,
        ],
      });
      setSuggestedActions([
        "Take stock of his injuries and Soul Scaffolding damage",
        "Check the time on the academy schedule",
        "Inspect his Soul Space in the Runebound Crucible",
      ]);
    } else {
      dispatch({
        type: "TRIGGER_PERMANENT_DEATH",
        finalNarrative: `The scales tipped cleanly against him. Maverick reached for the thread anchoring him to Arbitage, felt it shear like wet parchment, and fell into permanent silence.`,
      });
    }
  };

  const handleSyncFrom3DBridge = useCallback(
    (payload: {
      soulSpace: Rune[];
      highestSoulRank: number;
      keystoneRuneId: string | null;
      unattunedRunes: Rune[];
    }) => {
      dispatch({ type: "SYNC_FROM_3D_BRIDGE", ...payload });
    },
    []
  );

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#0b0d14] text-[#e8e4da]">
      {/* Compact Pane Switcher for narrow/split preview viewports (<1024px) */}
      <nav
        aria-label="Mobile Pane Switcher"
        className="grid grid-cols-3 gap-1 border-b border-amber-500/15 bg-[#0a0d16] p-1.5 lg:hidden"
      >
        <button
          type="button"
          onClick={() => setMobilePane("sheet")}
          className={`rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
            mobilePane === "sheet"
              ? "border border-amber-400/45 bg-amber-500/15 text-amber-100"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Character &amp; Soul
        </button>
        <button
          type="button"
          onClick={() => setMobilePane("chronicle")}
          className={`rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
            mobilePane === "chronicle"
              ? "border border-amber-400/45 bg-amber-500/15 text-amber-100"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Chronicle
        </button>
        <button
          type="button"
          onClick={() => setMobilePane("drawer")}
          className={`rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
            mobilePane === "drawer"
              ? "border border-amber-400/45 bg-amber-500/15 text-amber-100"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Scene &amp; Crucible
        </button>
      </nav>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[296px_minmax(0,1fr)_360px]">
        {/* Left Pane: Character & Soul Sheet */}
        <div
          className={`${
            mobilePane === "sheet" ? "block" : "hidden"
          } h-full overflow-hidden lg:block`}
        >
          <LeftCharacterSheet
            state={state}
            onAttuneRune={(runeId) =>
              dispatch({ type: "ATTUNE_UNATTUNED_RUNE", runeId })
            }
            onOpenCrucible={() => {
              setActiveTab("crucible");
              setMobilePane("drawer");
            }}
            onInspectItem={(actionPrompt) => {
              setMobilePane("chronicle");
              handleSubmitAction(actionPrompt);
            }}
          />
        </div>

        {/* Center Pane: Novel-First Chronicle & Command Bar */}
        <div
          className={`${
            mobilePane === "chronicle" ? "block" : "hidden"
          } h-full overflow-hidden lg:block`}
        >
          <CenterChronicle
            state={state}
            suggestedActions={suggestedActions}
            isThinking={isThinking}
            isSummarizingChapter={isSummarizingChapter}
            unsummarizedCount={getUnsummarizedTurns(state).length}
            hasGeminiKey={Boolean(geminiApiKey.trim())}
            onSubmitAction={handleSubmitAction}
            onSealChapter={() => handleSealChapter(false)}
            onExportMarkdown={() => downloadChapterMarkdown(state)}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onResetGame={handleResetGame}
          />
        </div>

        {/* Right Pane: 4-Tab Context Drawer */}
        <div
          className={`${
            mobilePane === "drawer" ? "block" : "hidden"
          } h-full overflow-hidden lg:block`}
        >
          <RightContextDrawer
            state={state}
            activeTab={activeTab}
            unsummarizedCount={getUnsummarizedTurns(state).length}
            isSummarizingChapter={isSummarizingChapter}
            onSelectTab={setActiveTab}
            onUpdatePlayerNotes={(notes) =>
              dispatch({ type: "SET_PLAYER_NOTES", notes })
            }
            onSealChapter={() => handleSealChapter(false)}
            onUpdateChapterTitle={(chapterNumber, title) =>
              dispatch({ type: "UPDATE_CHAPTER_TITLE", chapterNumber, title })
            }
            onAddMemoryFact={(fact) =>
              dispatch({ type: "ADD_MEMORY_FACT", fact })
            }
            onRemoveMemoryFact={(index) =>
              dispatch({ type: "REMOVE_MEMORY_FACT", index })
            }
            onQuickTravel={(actionText) => {
              setMobilePane("chronicle");
              handleSubmitAction(actionText);
            }}
            crucibleSlot={
              <CruciblePanel
                state={state}
                geminiApiKey={geminiApiKey}
                onCommitSynthesis={(payload) =>
                  dispatch({ type: "COMMIT_CRUCIBLE_SYNTHESIS", ...payload })
                }
                onAttuneRune={(runeId) =>
                  dispatch({ type: "ATTUNE_UNATTUNED_RUNE", runeId })
                }
                onSplitRune={(runeId) =>
                  dispatch({ type: "SPLIT_SOUL_RUNE", runeId })
                }
                onExtractRune={(runeId) =>
                  dispatch({ type: "EXTRACT_SOUL_RUNE", runeId })
                }
                onOpen3DSoulSpace={() => setIs3DModalOpen(true)}
                onFocusInward={() => {
                  setMobilePane("chronicle");
                  handleSubmitAction(
                    "Close his eyes and focus on the four strange geometric hums inside his chest"
                  );
                }}
              />
            }
          />
        </div>
      </div>

      {/* Modals & Ironman Threshold */}
      <SoulSpace3DModal
        isOpen={is3DModalOpen}
        state={state}
        geminiApiKey={geminiApiKey}
        onClose={() => setIs3DModalOpen(false)}
        onSyncFromBridge={handleSyncFrom3DBridge}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        geminiApiKey={geminiApiKey}
        onSaveKey={handleSaveApiKey}
        onClose={() => setIsSettingsOpen(false)}
      />

      <AfterlifeOverlay
        state={state}
        onAttemptBargain={handleAttemptAfterlifeBargain}
        onAcceptPermanentDeath={() =>
          dispatch({
            type: "TRIGGER_PERMANENT_DEATH",
            finalNarrative:
              "Maverick let go of the borrowed thread, closing the Ironman chronicle permanently.",
          })
        }
        onNewGame={handleResetGame}
      />
    </div>
  );
}
