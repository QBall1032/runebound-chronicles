export type GamePhase = "academy" | "expedition" | "crucible" | "afterlife";

export type Weekday =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export interface InWorldClock {
  day: number;
  weekday: Weekday;
  hour: number; // 0-23
  minute: number; // 0-59
}

export interface Currency {
  gold: number; // 1 gp = 10 sp
  silver: number; // 1 sp = 10 cp
  copper: number;
}

export interface TimetableEntry {
  id: string;
  title: string;
  weekdays: Weekday[];
  startHour: number;
  startMinute: number;
  durationMinutes: number;
  locationId: string;
  instructorOrContact?: string;
  mandatory: boolean;
}

export interface Rune {
  id: string;
  name: string;
  rank: number; // 1-10; Rank 1 is always perfection: 100, isKeystone: false
  perfection: number; // Always 100 for Rank 1; 0-100 for Rank 2+
  alignments: string[];
  isKeystone: boolean; // False at R1; auto-true on first R2 ascension, inherited R3+
  badge?: "Flawless" | "Stable" | "Cracked";
  components?: string[];
  description?: string;
}

export interface InvestigationPin {
  id: string;
  category: "physical_clue" | "npc_quote" | "open_question" | "canon_rumor";
  title: string;
  detail: string;
  sourceLocationOrNpc: string;
  discoveredAtDay: number;
}

export interface PortraitAsset {
  npcId: string;
  imageUrlOrDataUri: string;
  styleTag: "webtoon_manhwa";
  generatedAtIso: string;
}

export interface RollContext {
  d20Raw: number;
  secondD20?: number; // Populated when creative tactic grants Advantage
  creativityBonus: number; // +0 to +5 from tactical/conceptual creativity
  traitModifier: number; // e.g., Proprioception Shock penalty or Long Reach bonus
  effectiveTotal: number;
  outcomeBand:
    | "critical_fail"
    | "fail"
    | "partial_success"
    | "success"
    | "critical_success";
}

export interface PlayerState {
  earthName: string;
  discoveredHostName: string | null;
  earthBackground: string;
  academicTrack: string;
  studentPlanActive: boolean;
  physicalProfile: {
    height: string;
    build: string;
    earthReference: string;
    activeTraits: string[];
  };
  origin: string;
  niche: string;
  mortal: boolean;
  hp: number;
  maxHp: number;
  soulEnergy: number;
  maxSoulEnergy: number;
  soulStability: number;
  scaffoldingDamage: number;
  highestSoulRank: number;
  keystoneRuneId: string | null;
  soulSpace: Rune[]; // Strictly capped at 7 runes of highestSoulRank
  currency: Currency;
  inventory: {
    catchpaper: number;
    unattunedRunes: Rune[];
    items: string[];
  };
  timetable: TimetableEntry[];
}

export interface EncounterState {
  active: boolean;
  enemyId?: string;
  enemyName?: string;
  enemyRank?: number;
  enemyHp?: number;
  enemyMaxHp?: number;
  exchangeCount: number;
  traits: string[];
}

export interface NpcRuntimeState {
  npcId: string;
  met: boolean;
  affinity: number;
  suspicion: number; // Tracks social-bluff pressure (0-100)
  status: string;
  memoryNotes: string[];
}

export interface ChronicleEntry {
  turn: number;
  clockSnapshot: InWorldClock;
  locationId: string;
  playerInput: string;
  narrative: string;
  systemLogs: string[];
  speakerNpcId?: string | null;
}

export interface ProposedDelta {
  minutesElapsed?: number;
  hpDelta?: number;
  soulEnergyDelta?: number;
  soulStabilityDelta?: number;
  scaffoldingDamageDelta?: number;
  enemyHpDelta?: number;
  startEncounterMonsterId?: string | null;
  endEncounter?: boolean;
  discoveredHostName?: string | null;
  traitsAdded?: string[];
  traitsRemoved?: string[];
  pinsAdded?: Omit<InvestigationPin, "discoveredAtDay">[];
  lootAlignments?: { alignment: string; rank: 1 }[]; // Engine instantiates 100% Flawless R1 Rune
  itemsAdded?: string[];
  itemsRemoved?: string[];
  catchpaperDelta?: number;
  currencyCopperDelta?: number; // Net delta in copper; engine normalizes to gp/sp/cp
  relationshipDeltas?: {
    npcId: string;
    affinityDelta?: number;
    suspicionDelta?: number;
    noteAdded?: string | null;
  }[];
  rippleFlagsAdded?: string[];
  advanceBeatId?: string | null;
  memoryFactAdded?: string | null;
  nextPhase?: GamePhase;
  nextLocationId?: string | null;
  activeSpeakerNpcId?: string | null;
}

export interface TurnResponse {
  narrative: string;
  systemLogs: string[];
  proposedDelta: ProposedDelta;
  suggestedActions: string[];
}

export interface ChapterSummary {
  chapterNumber: number;
  title: string;
  turnStart: number;
  turnEnd: number;
  dayStart: number;
  dayEnd: number;
  summary: string;
  keyEvents: string[];
  promisesAndHooks: string[];
  npcImpressions: string[];
  locationsVisited: string[];
  createdAtIso: string;
  generatedBy: "gemini" | "deterministic";
}

export interface StoryMemoryState {
  chapters: ChapterSummary[];
  activeChapterNumber: number;
  activeChapterStartTurn: number;
  lastSummarizedTurn: number;
  rollingSynopsis: string;
  persistentFacts: string[];
}

export interface GmState {
  ironman: {
    status: "ALIVE" | "IN_AFTERLIFE" | "PERMANENT_DEATH";
    deathCount: number;
    afterlifeSealed: boolean;
    afterlifePayload: Record<string, unknown> | null; // Blind-sealed on Turn 0; NEVER render in UI
    afterlifeDebts: string[];
  };
  hostMystery: {
    sealed: boolean;
    generatedOnTurnZero: boolean;
    trueHostName: string;
    hiddenPayload: Record<string, unknown> | null; // Blind-sealed on Turn 0; NEVER render in UI
  };
  canonCursor: string;
  lockedAnchors: string[];
  rippleFlags: string[];
  divergenceDetected: boolean;
}

export interface GameState {
  meta: {
    campaignId: string;
    currentBook: number;
    turn: number;
    clock: InWorldClock;
    phase: GamePhase;
    locationId: string;
    activeSpeakerNpcId: string | null;
  };
  player: PlayerState;
  encounter: EncounterState;
  investigationBoard: {
    pins: InvestigationPin[];
    playerNotes: string;
  };
  relationships: Record<string, NpcRuntimeState>;
  portraitCache: Record<string, PortraitAsset>;
  chronicle: ChronicleEntry[];
  storyMemory: StoryMemoryState;
  gmState: GmState;
}
