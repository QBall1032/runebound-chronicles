/**
 * Canon Lore Archivist & Book-Era Spoiler Firewall
 *
 * Loads all 4 structured canon lore databases under src/data/lore/:
 *   - canon-timeline.json      (Books 1-10 arcs + chronological milestones)
 *   - characters.json          (28 canon figures + verified Webtoon portrait data)
 *   - runes-and-mechanics.json (core mechanics, rank scale, Master Runes, character tracks)
 *   - world-atlas.json         (locations, factions, bestiary, academy economy)
 *
 * Strict Firewall Guarantees:
 *   1. Every record carries `earliestBook` (1..10).
 *   2. Any query with `includeGmSecrets = false` (default) EXCLUDES every entry where
 *      `earliestBook > currentBook` OR `gmOnlyInPublicMode === true`, strips all
 *      `gmSecrets` / `quarantinedSecrets` / `arcSummaryGm` / spoiler aliases / gear,
 *      and substitutes `publicDisplayName`, `publicRole`, and `publicCharacterName`
 *      where present.
 *   3. `includeGmSecrets = true` is strictly for GM-internal prompts or offline GM
 *      exports and must NEVER be rendered directly in player-facing UI.
 */

import canonTimelineData from "../data/lore/canon-timeline.json";
import charactersData from "../data/lore/characters.json";
import runesMechanicsData from "../data/lore/runes-and-mechanics.json";
import worldAtlasData from "../data/lore/world-atlas.json";
import book1EventGatesData from "../data/lore/book1-event-gates.json";
import npcsData from "../data/npcs.json";

export type VerificationStatus =
  | "verified"
  | "partial_webtoon_confirmed"
  | "partial_needs_source_check"
  | "unverified_hair_eyes"
  | "unverified"
  | string;

export interface LoreFact {
  id: string;
  topic: string;
  category:
    | "timeline"
    | "character"
    | "mechanic"
    | "rank_tier"
    | "master_rune"
    | "rune_track"
    | "location"
    | "faction"
    | "bestiary"
    | "economy"
    | "custom";
  earliestBook: number;
  publicKnowledge: string;
  gmSecrets: string[];
  gmOnlyInPublicMode?: boolean;
  verificationStatus?: VerificationStatus;
  sourceTag: "local_canon" | "search_grounding_stub";
}

export interface BookSummaryEntry {
  book: number;
  title: string;
  publishedYear: number;
  arcSummaryPublic: string;
  arcSummaryGm?: string;
}

export interface TimelineMilestoneEntry {
  id: string;
  book: number;
  earliestBook: number;
  phase: string;
  tier: string;
  title: string;
  timeWindow: string;
  prerequisites: string[];
  publicVisibility: string;
  gmSecrets?: string;
  verificationStatus: VerificationStatus;
}

export interface CharacterAppearanceInfo {
  webtoonPortraitPrompt: string;
  verificationStatus: VerificationStatus;
  verifiedTextDetails?: string;
}

export interface CharacterLoreEntry {
  id: string;
  displayName: string;
  earliestBook: number;
  role: string;
  affiliation: string[];
  publicKnowledge: string;
  appearance: CharacterAppearanceInfo;
  // GM-only fields omitted in public mode:
  personality?: string;
  voiceNotes?: string;
  rankByBook?: Record<string, string>;
  species?: string;
  aliases?: string[];
  quarantinedSecrets?: string[];
  notableRunesOrGear?: string[];
}

export interface CoreMechanicEntry {
  id: string;
  name: string;
  earliestBook: number;
  publicKnowledge: string;
  gmSecrets?: string;
  verificationStatus: VerificationStatus;
}

export interface RankScaleEntry {
  rank: number;
  earliestBook: number;
  bracket: string;
  publicKnowledge: string;
  gmSecrets?: string;
  verificationStatus: VerificationStatus;
}

export interface MasterRuneEntry {
  id: string;
  name: string;
  earliestBook: number;
  publicKnowledge: string;
  holderHistory?: string;
  gmSecrets?: string;
  verificationStatus: VerificationStatus;
}

export interface CharacterRuneTrackEntry {
  characterId: string;
  characterName: string;
  earliestBook: number;
  publicKnowledge: string;
  gmSecrets?: string;
  verificationStatus: VerificationStatus;
}

export interface WorldLocationEntry {
  id: string;
  name: string;
  regionType: string;
  earliestBook: number;
  publicKnowledge: string;
  gmSecrets?: string;
  verificationStatus: VerificationStatus;
}

export interface WorldFactionEntry {
  id: string;
  name: string;
  earliestBook: number;
  publicKnowledge: string;
  gmSecrets?: string;
  verificationStatus: VerificationStatus;
}

export interface BestiaryEntry {
  id: string;
  name: string;
  earliestBook: number;
  rankTier: string;
  habitat: string;
  publicKnowledge: string;
  gmSecrets?: string;
  verificationStatus: VerificationStatus;
}

export interface EconomyEntry {
  earliestBook: number;
  publicKnowledge: string;
  gmSecrets?: string;
  verificationStatus: VerificationStatus;
}

interface RawCharacterRecord {
  id: string;
  displayName: string;
  publicDisplayName?: string;
  aliases: string[];
  earliestBook: number;
  gmOnlyInPublicMode?: boolean;
  species: string;
  affiliation: string[];
  role: string;
  publicRole?: string;
  rankByBook: Record<string, string | undefined>;
  appearance: {
    verifiedTextDetails: string;
    webtoonPortraitPrompt: string;
    verificationStatus: string;
  };
  personality: string;
  voiceNotes: string;
  publicKnowledge: string;
  quarantinedSecrets: string[];
  notableRunesOrGear: string[];
}

interface RawMasterRuneRecord {
  id: string;
  name: string;
  earliestBook: number;
  gmOnlyInPublicMode?: boolean;
  holderHistory: string;
  publicKnowledge: string;
  gmSecrets: string;
  verificationStatus: string;
}

interface RawRuneTrackRecord {
  characterId: string;
  characterName: string;
  publicCharacterName?: string;
  earliestBook: number;
  publicKnowledge: string;
  gmSecrets: string;
  verificationStatus: string;
}

interface RawLocationRecord {
  id: string;
  name: string;
  regionType: string;
  earliestBook: number;
  gmOnlyInPublicMode?: boolean;
  publicKnowledge: string;
  gmSecrets: string;
  verificationStatus: string;
}

function normalizeBook(currentBook: number): number {
  if (!Number.isFinite(currentBook) || currentBook < 1) return 1;
  return Math.floor(currentBook);
}

function matchesQuery(q: string, ...fields: (string | undefined)[]): boolean {
  if (!q) return true;
  return fields.some((f) => (f ?? "").toLowerCase().includes(q));
}

function filterRankMapForBook(
  rankByBook: Record<string, string | undefined>,
  currentBook: number
): Record<string, string> {
  const filtered: Record<string, string> = {};
  for (const [bookKey, desc] of Object.entries(rankByBook)) {
    const parsed = Number(bookKey);
    if (desc !== undefined && Number.isFinite(parsed) && parsed <= currentBook) {
      filtered[bookKey] = desc;
    }
  }
  return filtered;
}

/**
 * Build unified LoreFact index from the 4 structured JSON files for general text search.
 */
function buildUnifiedLoreIndex(): LoreFact[] {
  const facts: LoreFact[] = [];

  for (const m of canonTimelineData.milestones) {
    facts.push({
      id: `timeline_${m.id}`,
      topic: `${m.title} (Book ${m.book})`,
      category: "timeline",
      earliestBook: m.earliestBook,
      publicKnowledge: m.publicVisibility,
      gmSecrets: [m.gmSecrets],
      verificationStatus: m.verificationStatus,
      sourceTag: "local_canon",
    });
  }

  for (const raw of charactersData.characters as RawCharacterRecord[]) {
    facts.push({
      id: `char_${raw.id}`,
      topic: raw.publicDisplayName ?? raw.displayName,
      category: "character",
      earliestBook: raw.earliestBook,
      gmOnlyInPublicMode: raw.gmOnlyInPublicMode,
      publicKnowledge: raw.publicKnowledge,
      gmSecrets: raw.quarantinedSecrets,
      verificationStatus: raw.appearance.verificationStatus,
      sourceTag: "local_canon",
    });
  }

  for (const mech of runesMechanicsData.coreMechanics) {
    facts.push({
      id: mech.id,
      topic: mech.name,
      category: "mechanic",
      earliestBook: mech.earliestBook,
      publicKnowledge: mech.publicKnowledge,
      gmSecrets: [mech.gmSecrets],
      verificationStatus: mech.verificationStatus,
      sourceTag: "local_canon",
    });
  }

  for (const mr of runesMechanicsData.masterRunes as RawMasterRuneRecord[]) {
    facts.push({
      id: mr.id,
      topic: `Master Rune: ${mr.name}`,
      category: "master_rune",
      earliestBook: mr.earliestBook,
      gmOnlyInPublicMode: mr.gmOnlyInPublicMode,
      publicKnowledge: mr.publicKnowledge,
      gmSecrets: [`Holders: ${mr.holderHistory}`, mr.gmSecrets],
      verificationStatus: mr.verificationStatus,
      sourceTag: "local_canon",
    });
  }

  for (const loc of worldAtlasData.locations as RawLocationRecord[]) {
    facts.push({
      id: loc.id,
      topic: loc.name,
      category: "location",
      earliestBook: loc.earliestBook,
      gmOnlyInPublicMode: loc.gmOnlyInPublicMode,
      publicKnowledge: loc.publicKnowledge,
      gmSecrets: [loc.gmSecrets],
      verificationStatus: loc.verificationStatus,
      sourceTag: "local_canon",
    });
  }

  for (const fac of worldAtlasData.factions) {
    facts.push({
      id: fac.id,
      topic: fac.name,
      category: "faction",
      earliestBook: fac.earliestBook,
      publicKnowledge: fac.publicKnowledge,
      gmSecrets: [fac.gmSecrets],
      verificationStatus: fac.verificationStatus,
      sourceTag: "local_canon",
    });
  }

  for (const mon of worldAtlasData.bestiaryAndThreats) {
    facts.push({
      id: mon.id,
      topic: mon.name,
      category: "bestiary",
      earliestBook: mon.earliestBook,
      publicKnowledge: mon.publicKnowledge,
      gmSecrets: [mon.gmSecrets],
      verificationStatus: mon.verificationStatus,
      sourceTag: "local_canon",
    });
  }

  facts.push({
    id: "world_economy_academy",
    topic: "Arbitage Economy & Student Life",
    category: "economy",
    earliestBook: worldAtlasData.economyAndAcademyLife.earliestBook,
    publicKnowledge: worldAtlasData.economyAndAcademyLife.publicKnowledge,
    gmSecrets: [worldAtlasData.economyAndAcademyLife.gmSecrets],
    verificationStatus: worldAtlasData.economyAndAcademyLife.verificationStatus,
    sourceTag: "local_canon",
  });

  return facts;
}

const runtimeArchive: LoreFact[] = buildUnifiedLoreIndex();

/**
 * Retrieve Book-era timeline arcs & milestones with strict spoiler firewall.
 */
export function getTimelineForBook(
  currentBook = 1,
  includeGmSecrets = false
): {
  books: BookSummaryEntry[];
  milestones: TimelineMilestoneEntry[];
} {
  const bookCap = normalizeBook(currentBook);

  const books: BookSummaryEntry[] = canonTimelineData.books
    .filter((b) => b.book <= bookCap)
    .map((b) =>
      includeGmSecrets
        ? {
            book: b.book,
            title: b.title,
            publishedYear: b.publishedYear,
            arcSummaryPublic: b.arcSummaryPublic,
            arcSummaryGm: b.arcSummaryGm,
          }
        : {
            book: b.book,
            title: b.title,
            publishedYear: b.publishedYear,
            arcSummaryPublic: b.arcSummaryPublic,
          }
    );

  const milestones: TimelineMilestoneEntry[] = canonTimelineData.milestones
    .filter((m) => m.earliestBook <= bookCap)
    .map((m) =>
      includeGmSecrets
        ? {
            id: m.id,
            book: m.book,
            earliestBook: m.earliestBook,
            phase: m.phase,
            tier: m.tier,
            title: m.title,
            timeWindow: m.timeWindow,
            prerequisites: [...m.prerequisites],
            publicVisibility: m.publicVisibility,
            gmSecrets: m.gmSecrets,
            verificationStatus: m.verificationStatus,
          }
        : {
            id: m.id,
            book: m.book,
            earliestBook: m.earliestBook,
            phase: m.phase,
            tier: m.tier,
            title: m.title,
            timeWindow: m.timeWindow,
            prerequisites: [...m.prerequisites],
            publicVisibility: m.publicVisibility,
            verificationStatus: m.verificationStatus,
          }
    );

  return { books, milestones };
}

/**
 * Retrieve canon characters filtered strictly by Book-era spoiler firewall.
 * In public mode (`includeGmSecrets = false`), strips quarantined secrets, secret species/identities,
 * future-book aliases/runes, and gmOnlyInPublicMode figures (e.g. Azel, Decras in Book 1).
 */
export function getCharactersForBook(
  currentBook = 1,
  includeGmSecrets = false,
  query?: string
): CharacterLoreEntry[] {
  const bookCap = normalizeBook(currentBook);
  const q = query?.trim().toLowerCase() ?? "";

  return (charactersData.characters as RawCharacterRecord[])
    .filter((c) => c.earliestBook <= bookCap)
    .filter((c) => includeGmSecrets || !c.gmOnlyInPublicMode)
    .map((c): CharacterLoreEntry => {
      if (includeGmSecrets) {
        return {
          id: c.id,
          displayName: c.displayName,
          earliestBook: c.earliestBook,
          role: c.role,
          affiliation: [...c.affiliation],
          personality: c.personality,
          voiceNotes: c.voiceNotes,
          publicKnowledge: c.publicKnowledge,
          appearance: {
            webtoonPortraitPrompt: c.appearance.webtoonPortraitPrompt,
            verificationStatus: c.appearance.verificationStatus,
            verifiedTextDetails: c.appearance.verifiedTextDetails,
          },
          rankByBook: filterRankMapForBook(c.rankByBook, bookCap),
          species: c.species,
          aliases: [...c.aliases],
          quarantinedSecrets: [...c.quarantinedSecrets],
          notableRunesOrGear: [...c.notableRunesOrGear],
        };
      }

      // Public-safe projection: never leak secret identities, future roles, GM roleplay notes, or non-public species
      const safeAffiliation = c.affiliation.filter(
        (a) => !/noah|rogue god|damned plains|cover/i.test(a)
      );

      return {
        id: c.id,
        displayName: c.publicDisplayName ?? c.displayName,
        earliestBook: c.earliestBook,
        role: c.publicRole ?? c.role,
        affiliation: safeAffiliation,
        publicKnowledge: c.publicKnowledge,
        appearance: {
          webtoonPortraitPrompt: c.appearance.webtoonPortraitPrompt,
          verificationStatus: c.appearance.verificationStatus,
        },
      };
    })
    .filter((c) =>
      matchesQuery(q, c.id, c.displayName, c.role, c.publicKnowledge)
    );
}

/**
 * Lookup a character's Webtoon portrait prompt & appearance metadata if permitted in `currentBook`.
 */
export function getCharacterAppearance(
  npcId: string,
  currentBook = 1,
  includeGmSecrets = false
): {
  npcId: string;
  displayName: string;
  portraitStyleDirective: string;
  webtoonPortraitPrompt: string;
  verificationStatus: VerificationStatus;
  verifiedTextDetails?: string;
} | null {
  const chars = getCharactersForBook(currentBook, includeGmSecrets);
  const found = chars.find((c) => c.id === npcId);
  if (!found) return null;
  return {
    npcId: found.id,
    displayName: found.displayName,
    portraitStyleDirective: charactersData.portraitStyleDirective,
    webtoonPortraitPrompt: found.appearance.webtoonPortraitPrompt,
    verificationStatus: found.appearance.verificationStatus,
    ...(includeGmSecrets
      ? { verifiedTextDetails: found.appearance.verifiedTextDetails }
      : {}),
  };
}

/**
 * Retrieve canonical rune mechanics, rank ceilings, Master Runes, and character rune tracks
 * strictly firewalled to `currentBook`.
 */
export function getRuneMechanicsForBook(
  currentBook = 1,
  query?: string,
  includeGmSecrets = false
): {
  crucibleCrossReference: typeof runesMechanicsData.crucibleCrossReference;
  coreMechanics: CoreMechanicEntry[];
  rankProgressionScale: RankScaleEntry[];
  masterRunes: MasterRuneEntry[];
  verifiedCharacterRuneTracks: CharacterRuneTrackEntry[];
} {
  const bookCap = normalizeBook(currentBook);
  const q = query?.trim().toLowerCase() ?? "";

  const coreMechanics: CoreMechanicEntry[] = runesMechanicsData.coreMechanics
    .filter((m) => m.earliestBook <= bookCap)
    .filter((m) =>
      matchesQuery(
        q,
        m.name,
        m.publicKnowledge,
        includeGmSecrets ? m.gmSecrets : undefined
      )
    )
    .map((m) =>
      includeGmSecrets
        ? {
            id: m.id,
            name: m.name,
            earliestBook: m.earliestBook,
            publicKnowledge: m.publicKnowledge,
            gmSecrets: m.gmSecrets,
            verificationStatus: m.verificationStatus,
          }
        : {
            id: m.id,
            name: m.name,
            earliestBook: m.earliestBook,
            publicKnowledge: m.publicKnowledge,
            verificationStatus: m.verificationStatus,
          }
    );

  const rankProgressionScale: RankScaleEntry[] =
    runesMechanicsData.rankProgressionScale
      .filter((r) => r.earliestBook <= bookCap)
      .filter((r) =>
        matchesQuery(
          q,
          `rank ${r.rank}`,
          r.bracket,
          r.publicKnowledge,
          includeGmSecrets ? r.gmSecrets : undefined
        )
      )
      .map((r) =>
        includeGmSecrets
          ? {
              rank: r.rank,
              earliestBook: r.earliestBook,
              bracket: r.bracket,
              publicKnowledge: r.publicKnowledge,
              gmSecrets: r.gmSecrets,
              verificationStatus: r.verificationStatus,
            }
          : {
              rank: r.rank,
              earliestBook: r.earliestBook,
              bracket: r.bracket,
              publicKnowledge: r.publicKnowledge,
              verificationStatus: r.verificationStatus,
            }
      );

  const masterRunes: MasterRuneEntry[] = (
    runesMechanicsData.masterRunes as RawMasterRuneRecord[]
  )
    .filter((mr) => mr.earliestBook <= bookCap)
    .filter((mr) => includeGmSecrets || !mr.gmOnlyInPublicMode)
    .filter((mr) =>
      matchesQuery(
        q,
        mr.name,
        mr.publicKnowledge,
        includeGmSecrets ? mr.gmSecrets : undefined
      )
    )
    .map((mr) =>
      includeGmSecrets
        ? {
            id: mr.id,
            name: mr.name,
            earliestBook: mr.earliestBook,
            publicKnowledge: mr.publicKnowledge,
            holderHistory: mr.holderHistory,
            gmSecrets: mr.gmSecrets,
            verificationStatus: mr.verificationStatus,
          }
        : {
            id: mr.id,
            name: mr.name,
            earliestBook: mr.earliestBook,
            publicKnowledge: mr.publicKnowledge,
            verificationStatus: mr.verificationStatus,
          }
    );

  const verifiedCharacterRuneTracks: CharacterRuneTrackEntry[] = (
    runesMechanicsData.verifiedCharacterRuneTracks as RawRuneTrackRecord[]
  )
    .filter((t) => t.earliestBook <= bookCap)
    .map((t) => {
      const displayName = includeGmSecrets
        ? t.characterName
        : t.publicCharacterName ?? t.characterName;
      return includeGmSecrets
        ? {
            characterId: t.characterId,
            characterName: displayName,
            earliestBook: t.earliestBook,
            publicKnowledge: t.publicKnowledge,
            gmSecrets: t.gmSecrets,
            verificationStatus: t.verificationStatus,
          }
        : {
            characterId: t.characterId,
            characterName: displayName,
            earliestBook: t.earliestBook,
            publicKnowledge: t.publicKnowledge,
            verificationStatus: t.verificationStatus,
          };
    })
    .filter((t) =>
      matchesQuery(
        q,
        t.characterId,
        t.characterName,
        t.publicKnowledge,
        includeGmSecrets ? t.gmSecrets : undefined
      )
    );

  return {
    crucibleCrossReference: runesMechanicsData.crucibleCrossReference,
    coreMechanics,
    rankProgressionScale,
    masterRunes,
    verifiedCharacterRuneTracks,
  };
}

/**
 * Retrieve world locations, factions, bestiary threats, and academy economy
 * strictly firewalled to `currentBook`.
 */
export function getWorldAtlasForBook(
  currentBook = 1,
  query?: string,
  includeGmSecrets = false
): {
  locations: WorldLocationEntry[];
  factions: WorldFactionEntry[];
  bestiaryAndThreats: BestiaryEntry[];
  economyAndAcademyLife: EconomyEntry;
} {
  const bookCap = normalizeBook(currentBook);
  const q = query?.trim().toLowerCase() ?? "";

  const locations: WorldLocationEntry[] = (
    worldAtlasData.locations as RawLocationRecord[]
  )
    .filter((l) => l.earliestBook <= bookCap)
    .filter((l) => includeGmSecrets || !l.gmOnlyInPublicMode)
    .filter((l) =>
      matchesQuery(
        q,
        l.name,
        l.regionType,
        l.publicKnowledge,
        includeGmSecrets ? l.gmSecrets : undefined
      )
    )
    .map((l) =>
      includeGmSecrets
        ? {
            id: l.id,
            name: l.name,
            regionType: l.regionType,
            earliestBook: l.earliestBook,
            publicKnowledge: l.publicKnowledge,
            gmSecrets: l.gmSecrets,
            verificationStatus: l.verificationStatus,
          }
        : {
            id: l.id,
            name: l.name,
            regionType: l.regionType,
            earliestBook: l.earliestBook,
            publicKnowledge: l.publicKnowledge,
            verificationStatus: l.verificationStatus,
          }
    );

  const factions: WorldFactionEntry[] = worldAtlasData.factions
    .filter((f) => f.earliestBook <= bookCap)
    .filter((f) =>
      matchesQuery(
        q,
        f.name,
        f.publicKnowledge,
        includeGmSecrets ? f.gmSecrets : undefined
      )
    )
    .map((f) =>
      includeGmSecrets
        ? {
            id: f.id,
            name: f.name,
            earliestBook: f.earliestBook,
            publicKnowledge: f.publicKnowledge,
            gmSecrets: f.gmSecrets,
            verificationStatus: f.verificationStatus,
          }
        : {
            id: f.id,
            name: f.name,
            earliestBook: f.earliestBook,
            publicKnowledge: f.publicKnowledge,
            verificationStatus: f.verificationStatus,
          }
    );

  const bestiaryAndThreats: BestiaryEntry[] = worldAtlasData.bestiaryAndThreats
    .filter((b) => b.earliestBook <= bookCap)
    .filter((b) =>
      matchesQuery(
        q,
        b.name,
        b.habitat,
        b.rankTier,
        b.publicKnowledge,
        includeGmSecrets ? b.gmSecrets : undefined
      )
    )
    .map((b) =>
      includeGmSecrets
        ? {
            id: b.id,
            name: b.name,
            earliestBook: b.earliestBook,
            rankTier: b.rankTier,
            habitat: b.habitat,
            publicKnowledge: b.publicKnowledge,
            gmSecrets: b.gmSecrets,
            verificationStatus: b.verificationStatus,
          }
        : {
            id: b.id,
            name: b.name,
            earliestBook: b.earliestBook,
            rankTier: b.rankTier,
            habitat: b.habitat,
            publicKnowledge: b.publicKnowledge,
            verificationStatus: b.verificationStatus,
          }
    );

  const econ = worldAtlasData.economyAndAcademyLife;
  const economyAndAcademyLife: EconomyEntry = includeGmSecrets
    ? {
        earliestBook: econ.earliestBook,
        publicKnowledge: econ.publicKnowledge,
        gmSecrets: econ.gmSecrets,
        verificationStatus: econ.verificationStatus,
      }
    : {
        earliestBook: econ.earliestBook,
        publicKnowledge: econ.publicKnowledge,
        verificationStatus: econ.verificationStatus,
      };

  return {
    locations,
    factions,
    bestiaryAndThreats,
    economyAndAcademyLife,
  };
}

/**
 * Backward-compatible flat public lore search across all 4 databases.
 * Never returns gmSecrets or entries above `currentBook`.
 */
export function filterPublicLoreForBook(
  currentBook: number,
  query?: string
): Pick<LoreFact, "id" | "topic" | "earliestBook" | "publicKnowledge">[] {
  const bookCap = normalizeBook(currentBook);
  const q = query?.trim().toLowerCase() ?? "";
  return runtimeArchive
    .filter((fact) => fact.earliestBook <= bookCap)
    .filter((fact) => !fact.gmOnlyInPublicMode)
    .filter(
      (fact) =>
        !q ||
        fact.topic.toLowerCase().includes(q) ||
        fact.publicKnowledge.toLowerCase().includes(q)
    )
    .sort((a, b) => {
      if (!q) return 0;
      const aLow = a.topic.toLowerCase();
      const bLow = b.topic.toLowerCase();
      const aScore = aLow === q ? 2 : aLow.includes(q) ? 1 : 0;
      const bScore = bLow === q ? 2 : bLow.includes(q) ? 1 : 0;
      return bScore - aScore;
    })
    .map(({ id, topic, earliestBook, publicKnowledge }) => ({
      id,
      topic,
      earliestBook,
      publicKnowledge,
    }));
}

export function archiveLoreFact(fact: LoreFact): LoreFact {
  if (fact.earliestBook < 1) {
    throw new Error(
      "LoreFact must specify earliestBook >= 1 to enforce the spoiler firewall."
    );
  }
  const existingIdx = runtimeArchive.findIndex((f) => f.id === fact.id);
  if (existingIdx >= 0) {
    runtimeArchive[existingIdx] = fact;
  } else {
    runtimeArchive.push(fact);
  }
  return fact;
}

/**
 * Backward-compatible async lookup hook (ready for future on-demand Gemini Search Grounding).
 * Always enforces `earliestBook <= currentBook` and returns publicKnowledge only.
 */
export async function queryLoreArchivistStub(
  topic: string,
  currentBook = 1
): Promise<{
  publicKnowledge: string | null;
  firewallApplied: boolean;
  earliestBook: number;
}> {
  const bookCap = normalizeBook(currentBook);
  const localMatches = filterPublicLoreForBook(bookCap, topic);
  if (localMatches.length > 0) {
    return {
      publicKnowledge: localMatches[0].publicKnowledge,
      firewallApplied: true,
      earliestBook: localMatches[0].earliestBook,
    };
  }
  return {
    publicKnowledge: null,
    firewallApplied: true,
    earliestBook: bookCap,
  };
}

/**
 * Build a clean public Book-era snapshot object (useful for exports and GM prompt context).
 */
export function exportPublicLoreSnapshot(currentBook = 1) {
  const bookCap = normalizeBook(currentBook);
  return {
    series: canonTimelineData.series,
    author: canonTimelineData.author,
    bookEraCap: bookCap,
    spoilerFirewallApplied: true,
    gmSecretsIncluded: false,
    timeline: getTimelineForBook(bookCap, false),
    characters: getCharactersForBook(bookCap, false),
    runesAndMechanics: getRuneMechanicsForBook(bookCap, undefined, false),
    worldAtlas: getWorldAtlasForBook(bookCap, undefined, false),
  };
}

export interface PublicNpcCard {
  id: string;
  displayName: string;
  role: string;
  startingAffinity: number;
  portraitStyleDirective: string;
  webtoonPortraitPrompt: string;
  publicPersona: string;
  voiceNotes: string;
}

const FUTURE_BOOK_CLAUSE_RULES: Array<{ pattern: RegExp; minBook: number }> = [
  { pattern: /\bch\.\s*579\b/i, minBook: 7 },
  { pattern: /\b(mind\s+meld|linwick\s+grimoire|jakob|verrud|shadow\s+jaguar)\b/i, minBook: 2 },
  { pattern: /\b(evergreen|fragment\s+of\s+renewal)\b/i, minBook: 3 },
  { pattern: /\b(broken\s+enveloping\s+dark|crumbling\s+space|dawnforge|gentil|warped\s+matter|empty\s+proliferation|consuming\s+rot|spatial\s+deharmonisation|fractured\s+reality)\b/i, minBook: 4 },
  { pattern: /\b(wizen|damned\s+plains|\bweave\b)\b/i, minBook: 5 },
  { pattern: /\b(treadon|belkus|yoku|moonlight\s+prophecy|'spider')\b/i, minBook: 6 },
  { pattern: /\b(sievan|judgement|fragment\s+of\s+self)\b/i, minBook: 7 },
  { pattern: /\b(garina|unstable\s+pandemonium|bastions?|truthseekers|orlen|long\s+night)\b/i, minBook: 8 },
  { pattern: /\b(hollow\s+symphony|lost\s+citadel|night's\s+shadow)\b/i, minBook: 9 },
  { pattern: /\b(obsidia|aqua\s+terra|prophet\s+of\s+renewal)\b/i, minBook: 10 },
];

function clauseExceedsBookCap(clause: string, bookCap: number): boolean {
  const bookMentions = clause.matchAll(/\bbook\s+(\d+)\b/gi);
  for (const m of bookMentions) {
    if (Number(m[1]) > bookCap) return true;
  }
  for (const rule of FUTURE_BOOK_CLAUSE_RULES) {
    if (rule.minBook > bookCap && rule.pattern.test(clause)) {
      return true;
    }
  }
  return false;
}

/**
 * Scrubs any sentence/clause referencing later-book characters, planes, or arcs
 * beyond `bookCap` so Book-1 GM prompts remain strictly spoiler-firewalled.
 */
function sanitizeGmTextForBook(text: string, bookCap: number): string {
  if (!text || bookCap >= 10) return text;
  const sentences = text
    .split(/(?<=[.;])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const keptSentences: string[] = [];
  for (const sentence of sentences) {
    if (!clauseExceedsBookCap(sentence, bookCap)) {
      keptSentences.push(sentence);
      continue;
    }
    // Check if splitting comma-joined clauses salvages an earlier-book lead-in
    const subClauses = sentence
      .split(/,\s+(?=(?:and\s+)?)/)
      .filter((part) => !clauseExceedsBookCap(part, bookCap));
    if (subClauses.length > 0 && subClauses.length < sentence.split(/,\s+/).length) {
      let joined = subClauses.join(", ").replace(/[,;:\s]+$/, "");
      if (joined && !/[.!?]$/.test(joined)) joined += ".";
      if (joined.length >= 18) keptSentences.push(joined);
    }
  }
  return keptSentences.join(" ").trim();
}

/**
 * Unified spoiler-safe NPC lookup across Book 1 starters (npcs.json) and all 28 canon characters (characters.json).
 */
export function resolvePublicNpcCard(
  npcId: string,
  currentBook = 1
): PublicNpcCard | null {
  const bookCap = normalizeBook(currentBook);
  const starter = npcsData.npcs.find((n) => n.id === npcId);
  const rawChar = (charactersData.characters as RawCharacterRecord[]).find(
    (c) => c.id === npcId
  );

  if (starter) {
    const safeDisplayName =
      bookCap < 2 && rawChar?.publicDisplayName
        ? rawChar.publicDisplayName
        : starter.displayName;
    const safeRole =
      bookCap < 2 && rawChar?.publicRole ? rawChar.publicRole : starter.role;
    return {
      id: starter.id,
      displayName: safeDisplayName,
      role: safeRole,
      startingAffinity: starter.startingAffinity,
      portraitStyleDirective: npcsData.portraitStyleDirective,
      webtoonPortraitPrompt: starter.webtoonPortraitPrompt,
      publicPersona: starter.publicPersona,
      voiceNotes: starter.voiceNotes,
    };
  }

  const publicChar = getCharactersForBook(bookCap, false).find(
    (c) => c.id === npcId
  );
  if (!publicChar) return null;

  return {
    id: publicChar.id,
    displayName: publicChar.displayName,
    role: publicChar.role,
    startingAffinity: 0,
    portraitStyleDirective: charactersData.portraitStyleDirective,
    webtoonPortraitPrompt: publicChar.appearance.webtoonPortraitPrompt,
    publicPersona: publicChar.publicKnowledge,
    voiceNotes: rawChar?.voiceNotes ?? "",
  };
}

/**
 * Returns valid public NPC IDs allowed in the active campaign Book era.
 */
export function getValidNpcIdsForBook(currentBook = 1): Set<string> {
  const bookCap = normalizeBook(currentBook);
  const ids = new Set<string>();
  for (const starter of npcsData.npcs) {
    if ((starter.earliestBook ?? 1) <= bookCap) {
      ids.add(starter.id);
    }
  }
  for (const ch of getCharactersForBook(bookCap, false)) {
    ids.add(ch.id);
  }
  return ids;
}

export interface GmLoreContextParams {
  currentBook: number;
  locationId: string;
  activeSpeakerNpcId: string | null;
  playerInput: string;
  recentNarrativeText: string;
  canonCursor: string;
  metNpcIds: string[];
}

export interface GmLoreContext {
  validNpcSummary: string;
  activeSpeakerBrief: string | null;
  activeCanonBeatBrief: string | null;
  contextualCanonSnippets: string[];
  promptBlock: string;
}

export interface CanonSourceRecord {
  sourceId: string;
  topic: string;
  claimScope: string;
  sourceUrl: string;
  sourceType: string;
  editionOrChapter: string;
  verificationStatus: string;
  notes: string;
}

export interface Book1EventGateEntry {
  id: string;
  book: number;
  earliestBook: number;
  phase: string;
  tier: string;
  title: string;
  timeWindow: string;
  publicVisibility: string;
  verificationStatus: VerificationStatus;
  // GM-only fields omitted in public mode:
  serialChapters?: string;
  defaultStatus?: string;
  prerequisites?: string[];
  gmGateGuidance?: string;
  gmSecrets?: string;
  sourceIds?: string[];
}

/**
 * Retrieve granular Book 1 Event Gates (serial Ch. 1-90), strictly firewalled in public mode.
 */
export function getBook1EventGates(
  includeGmSecrets = false,
  phase?: string
): Book1EventGateEntry[] {
  const targetPhase = phase?.trim().toLowerCase();
  return book1EventGatesData.gates
    .filter((g) => !targetPhase || g.phase.toLowerCase() === targetPhase)
    .map((g) =>
      includeGmSecrets
        ? {
            id: g.id,
            book: g.book,
            earliestBook: g.earliestBook,
            phase: g.phase,
            tier: g.tier,
            title: g.title,
            timeWindow: g.timeWindow,
            publicVisibility: g.publicVisibility,
            verificationStatus: g.verificationStatus,
            serialChapters: g.serialChapters,
            defaultStatus: g.defaultStatus,
            prerequisites: [...g.prerequisites],
            gmGateGuidance: g.gmGateGuidance,
            gmSecrets: g.gmSecrets,
            sourceIds: [...g.sourceIds],
          }
        : {
            id: g.id,
            book: g.book,
            earliestBook: g.earliestBook,
            phase: g.phase,
            tier: g.tier,
            title: g.title,
            timeWindow: g.timeWindow,
            publicVisibility: g.publicVisibility,
            verificationStatus: g.verificationStatus,
          }
    );
}

/**
 * Retrieve verified source provenance records supporting the Book 1 canon database.
 */
export function getSourceRegistry(): CanonSourceRecord[] {
  return book1EventGatesData.sourceRegistry.map((s) => ({ ...s }));
}

const KEYWORD_MATCH_GROUPS: Array<{ triggers: RegExp; loreTerms: string[] }> = [
  {
    triggers: /\b(shield|barrier|ward|punch|kick|kinetic|physical|strike)\b/i,
    loreTerms: ["magic shields", "kinetics"],
  },
  {
    triggers: /\b(catchpaper|parchment|counterfeit|fake|scam|grimoire|market|gideon)\b/i,
    loreTerms: ["catchpaper", "counterfeit", "economy"],
  },
  {
    triggers: /\b(soul|scaffolding|flawless|complete|greater|lesser|slot|ascen|rank|ratio)\b/i,
    loreTerms: ["soul space", "greater vs. lesser", "complete", "soul energy"],
  },
  {
    triggers: /\b(imbue|imbuement|body|sword|armor|weapon|flying)\b/i,
    loreTerms: ["imbuement"],
  },
  {
    triggers: /\b(oath|vow|swear|contract|promise)\b/i,
    loreTerms: ["oath"],
  },
  {
    triggers: /\b(torrin|emily|moxie|vine|thorn|ice|archer)\b/i,
    loreTerms: ["torrin", "emily"],
  },
  {
    triggers: /\b(linwick|vermil|brayden|karina|space)\b/i,
    loreTerms: ["linwick", "vermil"],
  },
  {
    triggers: /\b(church|repose|renewal|priest|inquisitor|healing)\b/i,
    loreTerms: ["church of repose"],
  },
  {
    triggers: /\b(enforcer|neir|security|rule|notice|office|arbitage)\b/i,
    loreTerms: ["arbitage", "enforcer", "economy"],
  },
  {
    triggers: /\b(business|curriculum|lecture|library|dictionary|building\s*g|tower|turret)\b/i,
    loreTerms: ["arbitage", "business curriculum", "transport cannon"],
  },
  {
    triggers: /\b(scorched|monkey|slasher|hellreaver|ape|cannon|tim|vibrant|hunting|chucker|fluffant|snuffler|paleworm|deadlands|root\s*fiend)\b/i,
    loreTerms: [
      "scorched acres",
      "vibrant woods",
      "slasher",
      "hellreaver",
      "chucker",
      "fluffants",
      "snuffler",
      "paleworm",
      "deadlands",
      "root fiends",
    ],
  },
  {
    triggers: /\b(skinwalker|possess|corpse|impostor|lee|infiltrat)\b/i,
    loreTerms: ["skinwalker"],
  },
  {
    triggers: /\b(coin|gold|silver|copper|gp|sp|cp|tuition|dining|plan|dorm)\b/i,
    loreTerms: ["economy"],
  },
];

/**
 * Dynamically retrieves Book-era firewalled canon lore, active speaker briefs,
 * Book 1 parallel-clock event gates, and scene-relevant world/magic rules to ground Gemini GM turns.
 */
export function buildGmLoreContext(params: GmLoreContextParams): GmLoreContext {
  const bookCap = normalizeBook(params.currentBook);
  const validIds = getValidNpcIdsForBook(bookCap);

  const validNpcSummary = Array.from(validIds)
    .map((id) => {
      const card = resolvePublicNpcCard(id, bookCap);
      return card ? `${id} (${card.displayName})` : id;
    })
    .join(", ");

  // Identify active speaker or mentioned NPC in player input
  const rawChars = charactersData.characters as RawCharacterRecord[];
  let focusNpcId =
    params.activeSpeakerNpcId && validIds.has(params.activeSpeakerNpcId)
      ? params.activeSpeakerNpcId
      : null;

  if (!focusNpcId && params.playerInput.trim()) {
    const lowInput = params.playerInput.toLowerCase();
    for (const id of validIds) {
      const card = resolvePublicNpcCard(id, bookCap);
      if (!card) continue;
      const tokens = card.displayName
        .toLowerCase()
        .replace(/['"()]/g, " ")
        .split(/\s+/)
        .filter((t) => t.length >= 3 && !["professor", "magus", "the"].includes(t));
      if (tokens.some((tok) => new RegExp(`\\b${tok}\\b`, "i").test(lowInput))) {
        focusNpcId = id;
        break;
      }
    }
  }

  let activeSpeakerBrief: string | null = null;
  if (focusNpcId) {
    const card = resolvePublicNpcCard(focusNpcId, bookCap);
    const rawChar = rawChars.find(
      (c) => c.id === focusNpcId && c.earliestBook <= bookCap
    );
    if (card) {
      const parts: string[] = [
        `${card.displayName} [${card.id}] — Role: ${card.role}`,
        `Appearance: ${card.webtoonPortraitPrompt}`,
        `Voice: ${card.voiceNotes || rawChar?.voiceNotes || "Grounded"}`,
        `Public Persona: ${card.publicPersona}`,
      ];
      if (rawChar && bookCap > 1) {
        parts.push(`Character Personality: ${rawChar.personality}`);
      }
      if (rawChar?.quarantinedSecrets?.length) {
        const bookSecrets = rawChar.quarantinedSecrets
          .map((s) => sanitizeGmTextForBook(s, bookCap))
          .filter(Boolean);
        if (bookSecrets.length > 0) {
          parts.push(
            `GM-ONLY SUBTEXT (Book <= ${bookCap} — NEVER reveal unearned): ${bookSecrets.join(" | ")}`
          );
        }
      }
      activeSpeakerBrief = parts.join("\n  ");
    }
  }

  // Active canon beat: check granular Book 1 Event Gates first when Book <= 1 or cursor matches, then fall back to timeline milestones
  const book1Gates = getBook1EventGates(true);
  const gateMatch =
    book1Gates.find((g) => g.id === params.canonCursor) ??
    (bookCap === 1 ? book1Gates[0] : null);

  let activeCanonBeatBrief: string | null = null;
  if (gateMatch) {
    const scrubbedGm = sanitizeGmTextForBook(gateMatch.gmSecrets ?? "", bookCap);
    const scrubbedGuidance = sanitizeGmTextForBook(
      gateMatch.gmGateGuidance ?? "",
      bookCap
    );
    const prereqs =
      gateMatch.prerequisites && gateMatch.prerequisites.length > 0
        ? gateMatch.prerequisites.join(", ")
        : "None";
    activeCanonBeatBrief = [
      `[${gateMatch.id}] Tier ${gateMatch.tier} — ${gateMatch.title} (${gateMatch.timeWindow} | Prereqs: ${prereqs})`,
      `Public Campus State: ${gateMatch.publicVisibility}`,
      scrubbedGuidance ? `GM Gate Guardrail: ${scrubbedGuidance}` : null,
      scrubbedGm ? `GM-ONLY Subtext: ${scrubbedGm}` : null,
    ]
      .filter(Boolean)
      .join("\n  ");
  } else {
    const timeline = getTimelineForBook(bookCap, true);
    const beat =
      timeline.milestones.find((m) => m.id === params.canonCursor) ??
      timeline.milestones[0] ??
      null;
    if (beat) {
      const scrubbedGm = sanitizeGmTextForBook(beat.gmSecrets ?? "", bookCap);
      activeCanonBeatBrief = [
        `[${beat.id}] ${beat.title} (${beat.timeWindow})`,
        `Public Campus State: ${beat.publicVisibility}`,
        scrubbedGm ? `GM-ONLY Subtext: ${scrubbedGm}` : null,
      ]
        .filter(Boolean)
        .join("\n  ");
    }
  }

  // Gather contextual world/magic snippets relevant to the current turn (max 6)
  const searchCorpus = `${params.playerInput}\n${params.recentNarrativeText}\n${params.locationId}`.toLowerCase();
  const matchedLoreTerms = new Set<string>();
  for (const grp of KEYWORD_MATCH_GROUPS) {
    if (grp.triggers.test(searchCorpus)) {
      for (const term of grp.loreTerms) matchedLoreTerms.add(term);
    }
  }
  if (params.locationId === "scorched_acres_fringe") {
    matchedLoreTerms.add("scorched acres");
    matchedLoreTerms.add("slasher");
  } else if (params.locationId === "campus_market") {
    matchedLoreTerms.add("catchpaper");
    matchedLoreTerms.add("economy");
  } else if (params.locationId === "transport_cannon_pad") {
    matchedLoreTerms.add("scorched acres");
    matchedLoreTerms.add("transport cannon");
  }

  const runeBook = getRuneMechanicsForBook(bookCap, undefined, true);
  const atlasBook = getWorldAtlasForBook(bookCap, undefined, true);

  type Candidate = { key: string; text: string; score: number };
  const candidates: Candidate[] = [];

  const scoreMatch = (label: string, pub: string): number => {
    let score = 0;
    const hay = `${label} ${pub}`.toLowerCase();
    for (const term of matchedLoreTerms) {
      if (hay.includes(term)) score += 2;
    }
    const words = params.playerInput
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4);
    for (const w of words) {
      if (label.toLowerCase().includes(w)) score += 2;
      else if (pub.toLowerCase().includes(w)) score += 1;
    }
    return score;
  };

  for (const mech of runeBook.coreMechanics) {
    const sc = scoreMatch(mech.name, mech.publicKnowledge);
    if (sc > 0) {
      const gm = sanitizeGmTextForBook(mech.gmSecrets ?? "", bookCap);
      candidates.push({
        key: mech.id,
        score: sc,
        text: `${mech.name}: [Public Fact] ${mech.publicKnowledge}${gm ? ` | [GM Context] ${gm}` : ""}`,
      });
    }
  }

  for (const loc of atlasBook.locations) {
    const sc = scoreMatch(loc.name, loc.publicKnowledge);
    if (sc > 0 || loc.id.includes(params.locationId.split("_")[0] ?? "")) {
      const gm = sanitizeGmTextForBook(loc.gmSecrets ?? "", bookCap);
      candidates.push({
        key: loc.id,
        score: sc + (loc.id === "loc_arbitage_academy" ? 1 : 0),
        text: `${loc.name}: [Public Fact] ${loc.publicKnowledge}${gm ? ` | [GM Context] ${gm}` : ""}`,
      });
    }
  }

  for (const fac of atlasBook.factions) {
    const sc = scoreMatch(fac.name, fac.publicKnowledge);
    if (sc > 0) {
      const gm = sanitizeGmTextForBook(fac.gmSecrets ?? "", bookCap);
      candidates.push({
        key: fac.id,
        score: sc,
        text: `${fac.name}: [Public Fact] ${fac.publicKnowledge}${gm ? ` | [GM Context] ${gm}` : ""}`,
      });
    }
  }

  for (const mon of atlasBook.bestiaryAndThreats) {
    const sc = scoreMatch(mon.name, `${mon.habitat} ${mon.publicKnowledge}`);
    if (sc > 0) {
      const gm = sanitizeGmTextForBook(mon.gmSecrets ?? "", bookCap);
      candidates.push({
        key: mon.id,
        score: sc,
        text: `${mon.name} (${mon.rankTier}): [Public Fact] ${mon.publicKnowledge}${gm ? ` | [GM Context] ${gm}` : ""}`,
      });
    }
  }

  if (matchedLoreTerms.has("economy")) {
    const econ = atlasBook.economyAndAcademyLife;
    const gm = sanitizeGmTextForBook(econ.gmSecrets ?? "", bookCap);
    candidates.push({
      key: "economy",
      score: 2,
      text: `Arbitage Economy & Tuition: [Public Fact] ${econ.publicKnowledge}${gm ? ` | [GM Context] ${gm}` : ""}`,
    });
  }

  // Deduplicate and take top 6
  const seenKeys = new Set<string>();
  const contextualCanonSnippets = candidates
    .sort((a, b) => b.score - a.score)
    .filter((c) => {
      if (seenKeys.has(c.key)) return false;
      seenKeys.add(c.key);
      return true;
    })
    .slice(0, 6)
    .map((c) => c.text);

  const blockLines: string[] = [
    `BOOK ${bookCap} CANON LORE ARCHIVE (DYNAMIC CONTEXT — STRICTLY RESPECT FOG OF DISCOVERY):`,
    `- Parallel Clock Guardrail: Protected Tier A canon stays independent; Tier B campus events adapt via credible witnesses and elapsed time; Tier C Maverick arcs evolve freely. No plot armor and no unearned Noah shortcuts (Maverick is mortal).`,
    `- Active Canon Beat: ${activeCanonBeatBrief ?? "Early Campus baseline"}`,
  ];
  if (activeSpeakerBrief) {
    blockLines.push(`- Active/Referenced Speaker Brief:\n  ${activeSpeakerBrief}`);
  }
  if (contextualCanonSnippets.length > 0) {
    blockLines.push(`- Scene-Relevant World & Rune Rules:`);
    for (const snip of contextualCanonSnippets) {
      blockLines.push(`  * ${snip}`);
    }
  }
  if (params.metNpcIds.length > 0 && !activeSpeakerBrief) {
    const metNames = params.metNpcIds
      .map((id) => resolvePublicNpcCard(id, bookCap)?.displayName ?? id)
      .join(", ");
    blockLines.push(`- Met Cast in Scene History: ${metNames}`);
  }

  return {
    validNpcSummary,
    activeSpeakerBrief,
    activeCanonBeatBrief,
    contextualCanonSnippets,
    promptBlock: blockLines.join("\n"),
  };
}
