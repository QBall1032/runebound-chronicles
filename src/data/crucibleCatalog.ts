// Extracted verbatim from user-built runebound-crucible.html
export interface RankPowerCeiling {
  rank: number;
  tierName: string;
  bracket: string;
  scaleSummary: string;
  examples: string;
  misfireEffect: string;
}

export interface OverreachRule {
  pattern: RegExp;
  label: string;
  minRankRequired: number;
  severity: "siege" | "mythic" | "cosmic";
}

export interface CanonicalRecipe {
  id: string;
  name: string;
  outputRank: number;
  ingredients: Record<string, number>;
  alignments: string[];
  description: string;
  effectSummary: string;
  canonicalNote: string;
  suggestedIntent?: string;
  firstSeen?: string;
  canonicalMaxPerfection?: number;
  canonicalSynergyOverride?: boolean;
  intentKeywords?: string[];
  domainTrait?: string;
}

export interface ArchiveRuneTemplate {
  canonicalKey: string;
  name: string;
  rank: number;
  alignments: string[];
  description: string;
  effectSummary: string;
  firstSeen?: string;
  domainTrait?: string;
}

export const RANK_POWER_CEILINGS: Record<number, RankPowerCeiling> = {
  "1": {
    "rank": 1,
    "tierName": "Foundational",
    "bracket": "Low",
    "scaleSummary": "Single-aspect micro-manifestation within arm’s reach or line of sight.",
    "examples": "Minor elemental spark, gust, pebble launch, faint chill.",
    "misfireEffect": "A sputtering, erratic pulse that fizzles out within a few paces."
  },
  "2": {
    "rank": 2,
    "tierName": "Tactical",
    "bracket": "Low",
    "scaleSummary": "Focused combat-grade projection over a skirmish corridor.",
    "examples": "Focused flame jet, localized shockwave, reinforced ward, sharp gust.",
    "misfireEffect": "An unstable, ragged burst that scorches or rattles a few meters before collapsing."
  },
  "3": {
    "rank": 3,
    "tierName": "Vanguard",
    "bracket": "Low",
    "scaleSummary": "Room-scale battlefield disruption and decisive tactical mobility.",
    "examples": "Room-scale blaze, chain arc, stone-shattering impact, short-range blink.",
    "misfireEffect": "A violent, cracking discharge across a single room that buckles under its own strain."
  },
  "4": {
    "rank": 4,
    "tierName": "Domain",
    "bracket": "Middle",
    "scaleSummary": "Sustained ambient authority and passive Domain field that resists opposing magic.",
    "examples": "Sustained barrier dome, localized storm cell, Domain anchor.",
    "misfireEffect": "A flickering, fractured dome that collapses at its edges under conceptual recoil."
  },
  "5": {
    "rank": 5,
    "tierName": "Siege",
    "bracket": "Middle",
    "scaleSummary": "Building-scale devastation and physical Domain conjuration without ambient material.",
    "examples": "Building-level ruin, deep tectonic fissures, conjured elemental torrents.",
    "misfireEffect": "A splintered siege-grade detonation that tears shallow craters before venting harmlessly."
  },
  "6": {
    "rank": 6,
    "tierName": "Regional",
    "bracket": "Middle",
    "scaleSummary": "City-block devastation, prolonged stasis, and soul-imbued Domain authority.",
    "examples": "City-block leveling surge, prolonged temporal stasis, soul-anchored storm front.",
    "misfireEffect": "A strained regional shock that shakes a single district before unraveling."
  },
  "7": {
    "rank": 7,
    "tierName": "Mythic",
    "bracket": "High",
    "scaleSummary": "Runic Force awakened—landscape-shaping cataclysms and vast spatial tears.",
    "examples": "Mountain-splitting force, sovereign storms, vast spatial rifts.",
    "misfireEffect": "A shuddering mythic tremor that shears a ridge before recoiling into dead static."
  },
  "8": {
    "rank": 8,
    "tierName": "Planetary",
    "bracket": "High",
    "scaleSummary": "Continental upheaval and planet-wide environmental decrees.",
    "examples": "Continental upheaval, crustal shifting, global atmospheric dominion.",
    "misfireEffect": "A turbulent continental fault-surge that bleeds pressure across the horizon."
  },
  "9": {
    "rank": 9,
    "tierName": "Stellar",
    "bracket": "High",
    "scaleSummary": "Star-forging energies and celestial gravity manipulation.",
    "examples": "Star-forging ignition, solar corona vents, localized gravitational wells.",
    "misfireEffect": "An incandescent stellar flare that destabilizes and collapses before ignition."
  },
  "10": {
    "rank": 10,
    "tierName": "Cosmic",
    "bracket": "Transcendent",
    "scaleSummary": "Supernovas, singularities, and reality-rewriting decrees.",
    "examples": "Supernovas, singularities, reality-rewriting decrees.",
    "misfireEffect": "A dissonant cosmic ripple that fractures local causality before sealing shut."
  }
};

export const OVERREACH_RULES: OverreachRule[] = [{pattern:/\b(supernova|hypernova|star[- ]?forg\w*|collapse the sun|ignite a star|stellar collapse)\b/i,label:`Stellar/Supernova decree`,minRankRequired:9,severity:`cosmic`},{pattern:/\b(black hole|singularity|event horizon|devour space|collapse reality)\b/i,label:`Singularity/Cosmic collapse`,minRankRequired:9,severity:`cosmic`},{pattern:/\b(rewrite reality|erase reality|omnipotent|godhood|divinity|universe|galaxy|galactic|cosmic|multiverse|erase time|stop time forever)\b/i,label:`Reality-rewriting cosmic decree`,minRankRequired:10,severity:`cosmic`},{pattern:/\b(destroy the (world|planet|earth)|planet[- ]?buster|planetary|continental upheaval|shatter the continent|world[- ]?ending|extinction)\b/i,label:`Planetary/Continental upheaval`,minRankRequired:8,severity:`cosmic`},{pattern:/\b(split a mountain|mountain[- ]?splitting|shatter mountains|sovereign storm|vast spatial rift|tear open dimensions)\b/i,label:`Mythic-tier force`,minRankRequired:7,severity:`mythic`},{pattern:/\b(flatten a city|level a city|destroy the city|city[- ]?wide|obliterate the kingdom|annihilate an army)\b/i,label:`Siege/Regional devastation`,minRankRequired:5,severity:`siege`}];

export const CANONICAL_RECIPES: CanonicalRecipe[] = [
  {
    "id": "pyroclastic-resonance-flawless",
    "name": "Pyroclastic Resonance",
    "outputRank": 2,
    "ingredients": {
      "wind": 3,
      "ash": 1,
      "vibration": 3
    },
    "alignments": [
      "Gale",
      "Flame",
      "Force"
    ],
    "description": "Noah’s perfected Rank 2 signature rune—harmonizes wind propulsion, dense volcanic ash, and resonant vocal vibration at an exact 3:1:3 ratio.",
    "effectSummary": "Tactical vocalized manipulation of ash, wind blades, and localized volcanic shockwaves.",
    "canonicalNote": "Canonical Flawless Ratio (3 Greater Wind, 1 Greater Ash, 3 Greater Vibration). Capable of 100% Flawless synthesis with focused vocal/ash intent.",
    "suggestedIntent": "Channel vocal resonance to propel razor ash currents in focused tactical shockwaves",
    "firstSeen": "Book 1 Ch. 69"
  },
  {
    "id": "pyroclastic-resonance-flawed",
    "name": "Pyroclastic Resonance",
    "outputRank": 2,
    "ingredients": {
      "wind": 2,
      "ash": 2,
      "vibration": 3
    },
    "alignments": [
      "Gale",
      "Flame",
      "Force"
    ],
    "description": "Noah’s original Rank 2 attempt—excess ash weighs down the wind matrix, capping resonance efficiency until recreated at 3 Wind / 1 Ash / 3 Vibration.",
    "effectSummary": "Heavy, slightly sluggish tactical blasts of resonant ash and pressurized wind.",
    "canonicalMaxPerfection": 76,
    "canonicalNote": "Canonical Ratio Flaw (2 Wind, 2 Ash, 3 Vibration): Over-weighted ash prevents 100% Flawless perfection. Swap 1 Ash for 1 Wind to achieve Flawless.",
    "suggestedIntent": "Manipulate swirling ash and wind through resonant vibration",
    "firstSeen": "Book 1 Ch. 69"
  },
  {
    "id": "focal-quake",
    "name": "Focal Quake",
    "outputRank": 2,
    "ingredients": {
      "earth": 4,
      "vibration": 3
    },
    "intentKeywords": [
      "focus",
      "focal",
      "control",
      "precise",
      "localized",
      "pinpoint",
      "quake",
      "seismic"
    ],
    "alignments": [
      "Earth",
      "Force"
    ],
    "description": "Disciplined seismic resonance that concentrates tremors into surgical, localized shockwaves.",
    "effectSummary": "Localized, finely controlled tactical earthquakes and precision ground ruptures.",
    "canonicalNote": "Canonical Recipe (4 Greater Earth, 3 Greater Vibration) with controlled, localized intent.",
    "suggestedIntent": "Focus seismic vibration into localized, finely controlled tactical earthquakes"
  },
  {
    "id": "earthen-cataclysm",
    "name": "Earthen Cataclysm",
    "outputRank": 2,
    "ingredients": {
      "earth": 4,
      "vibration": 3
    },
    "intentKeywords": [
      "cataclysm",
      "rupture",
      "shatter",
      "crush",
      "violent",
      "destructive",
      "upheaval"
    ],
    "alignments": [
      "Earth",
      "Force"
    ],
    "description": "Raw, unrestrained seismic fracture forged from the same 4:3 Earth-Vibration matrix as Focal Quake, bent toward violent rupture.",
    "effectSummary": "Violent tactical ground-shattering shockwaves across a skirmish zone.",
    "canonicalNote": "Canonical Recipe (4 Greater Earth, 3 Greater Vibration) driven by destructive rupture intent.",
    "suggestedIntent": "Unleash violent earthen ruptures and shattering ground shockwaves"
  },
  {
    "id": "broken-gale",
    "name": "Broken Gale",
    "outputRank": 2,
    "ingredients": {
      "gale": 5,
      "shadow": 2
    },
    "alignments": [
      "Gale",
      "Shadow"
    ],
    "description": "Jagged, unpredictable gusts braided with concealing shadow to shear through defensive stances.",
    "effectSummary": "Shadow-veiled, erratic wind shears that strike from blind angles.",
    "canonicalNote": "Canonical Recipe (5 Gale, 2 Shadow).",
    "suggestedIntent": "Weave jagged wind shears through shifting shadows for unpredictable tactical cuts"
  },
  {
    "id": "black-lightning",
    "name": "Black Lightning",
    "outputRank": 2,
    "ingredients": {
      "lightning": 5,
      "shadow": 2
    },
    "alignments": [
      "Storm",
      "Shadow"
    ],
    "description": "Darkened bolts of concentrated voltage stripped of warning flash, striking with piercing lethal precision.",
    "effectSummary": "Focused tactical arcs of shadow-drenched lightning with muted flash.",
    "canonicalNote": "Canonical Recipe (5 Lightning, 2 Shadow).",
    "suggestedIntent": "Shroud piercing lightning arcs in dark shadow for silent tactical strikes"
  },
  {
    "id": "deafening-thunderstorm",
    "name": "Deafening Thunderstorm",
    "outputRank": 2,
    "ingredients": {
      "lightning": 5,
      "gale": 2
    },
    "alignments": [
      "Storm",
      "Gale"
    ],
    "description": "Crackling tactical storm surge coupling high-voltage arcs with booming gale-borne thunderclaps.",
    "effectSummary": "Focused lightning lances paired with disorienting localized thunder shocks.",
    "canonicalNote": "Canonical Recipe (5 Lightning, 2 Gale).",
    "suggestedIntent": "Pair crackling lightning arcs with roaring gale thunderclaps"
  },
  {
    "id": "trilling-monsoon",
    "name": "Trilling Monsoon",
    "outputRank": 2,
    "ingredients": {
      "water": 4,
      "wind": 3
    },
    "intentKeywords": [
      "monsoon",
      "rain",
      "trill",
      "song",
      "storm",
      "downpour",
      "squall"
    ],
    "alignments": [
      "Frost",
      "Gale"
    ],
    "description": "Whistling curtain of pressurized rainwater driven by harmonic wind streams.",
    "effectSummary": "Singing tactical barrage of wind-driven rain needles and damp squalls.",
    "canonicalNote": "Canonical Recipe (4 Water, 3 Wind) shaped toward singing rain and monsoon intent.",
    "suggestedIntent": "Drive whistling rain needles in a sharp tactical monsoon squall"
  },
  {
    "id": "churning-windswept-sea",
    "name": "Churning Windswept Sea",
    "outputRank": 2,
    "ingredients": {
      "water": 4,
      "wind": 3
    },
    "intentKeywords": [
      "sea",
      "wave",
      "churn",
      "tide",
      "ocean",
      "surge",
      "swell"
    ],
    "alignments": [
      "Frost",
      "Gale"
    ],
    "description": "Roiling tactical surge of wind-whipped water currents that batter and sweep combatants off balance.",
    "effectSummary": "Churning tactical wave-jets and wind-driven water shields.",
    "canonicalNote": "Canonical Recipe (4 Water, 3 Wind) shaped toward churning tide and wave intent.",
    "suggestedIntent": "Whip heavy water currents into a churning, windswept tactical wave"
  },
  {
    "id": "frozen-mist",
    "name": "Frozen Mist",
    "outputRank": 2,
    "ingredients": {
      "mist": 3,
      "ice": 4
    },
    "alignments": [
      "Frost",
      "Gale"
    ],
    "description": "Suspended cloud of microscopic ice crystals that blinds vision and coats armor in brittle rime.",
    "effectSummary": "Localized tactical bank of freezing crystalline fog.",
    "canonicalNote": "Canonical Recipe (3 Mist, 4 Ice).",
    "suggestedIntent": "Suspend razor ice crystals in clinging mist to chill and blind foes"
  },
  {
    "id": "gentle-snow",
    "name": "Gentle Snow",
    "outputRank": 2,
    "ingredients": {
      "snow": 3,
      "powder": 4
    },
    "alignments": [
      "Frost",
      "Gale"
    ],
    "description": "Soft, whisper-quiet snowfall of fine frost powder that dampens footsteps and numbs reflexes.",
    "effectSummary": "Quiet tactical veil of numbing frost powder.",
    "canonicalNote": "Canonical Recipe (3 Snow, 4 Powder).",
    "suggestedIntent": "Scatter quiet powdered snow that dampens sound and numbs movement"
  },
  {
    "id": "freezing-blizzard",
    "name": "Freezing Blizzard",
    "outputRank": 2,
    "ingredients": {
      "snow": 3,
      "ice": 3,
      "wind": 1
    },
    "alignments": [
      "Frost",
      "Gale"
    ],
    "description": "Focused gale-driven burst of snow and slicing ice needles capable of locking down a skirmish lane.",
    "effectSummary": "Sharp tactical flurry of driven snow and stinging ice shards.",
    "canonicalNote": "Canonical Recipe (3 Snow, 3 Ice, 1 Wind).",
    "suggestedIntent": "Drive slicing ice shards and biting snow in a focused tactical blizzard"
  },
  {
    "id": "cutting-sandstorm",
    "name": "Cutting Sandstorm",
    "outputRank": 2,
    "ingredients": {
      "sand": 4,
      "wind": 3
    },
    "alignments": [
      "Earth",
      "Gale"
    ],
    "description": "High-velocity ribbon of abrasive sand sculpted by tight wind channels.",
    "effectSummary": "Scouring tactical sand-blast that shreds cloth, flesh, and light wards.",
    "canonicalNote": "Canonical Recipe (4 Sand, 3 Wind).",
    "suggestedIntent": "Accelerate sharp sand grains on tight wind currents into a scouring blast"
  },
  {
    "id": "true-ice-recipe",
    "name": "True Ice",
    "outputRank": 2,
    "ingredients": {
      "ice": 7
    },
    "alignments": [
      "Frost"
    ],
    "description": "Sevenfold pure convergence of Ice, forging crystalline frost of extraordinary clarity and resilience.",
    "effectSummary": "Reinforced crystalline ice wards and focused permafrost shards.",
    "canonicalNote": "Canonical Pure-7 Ascension (7 Ice).",
    "suggestedIntent": "Condense pure ice into unyielding tactical crystalline frost"
  },
  {
    "id": "true-earth-recipe",
    "name": "True Earth",
    "outputRank": 2,
    "ingredients": {
      "earth": 7
    },
    "alignments": [
      "Earth"
    ],
    "description": "Sevenfold pure convergence of Earth, grounding the mage with dense tactical bedrock authority.",
    "effectSummary": "Reinforced earthen wards and heavy tactical stone spikes.",
    "canonicalNote": "Canonical Pure-7 Ascension (7 Earth).",
    "suggestedIntent": "Solidify pure earth into dense, unbreakable tactical stone wards"
  },
  {
    "id": "true-vibration-recipe",
    "name": "True Vibration",
    "outputRank": 2,
    "ingredients": {
      "vibration": 7
    },
    "alignments": [
      "Force"
    ],
    "description": "Sevenfold pure convergence of Vibration—clean harmonic resonance with zero elemental drag.",
    "effectSummary": "Focused harmonic shockwaves and resonant strike amplification.",
    "canonicalNote": "Canonical Pure-7 Ascension (7 Vibration).",
    "suggestedIntent": "Distill pure kinetic vibration into razor-sharp tactical shockwaves"
  },
  {
    "id": "scalding-steam",
    "name": "Scalding Steam",
    "outputRank": 2,
    "ingredients": {
      "water": 4,
      "fire": 3
    },
    "alignments": [
      "Flame",
      "Frost",
      "Gale"
    ],
    "description": "Pressurized vapor forged from harmonized Water and Fire—a classic Rank 2 foundation leading toward Rank 4 Pressurized Vapor.",
    "effectSummary": "Focused tactical jets of blinding, blistering high-pressure steam.",
    "canonicalNote": "Confirmed Book/Reddit Lore Recipe (4 Water, 3 Fire).",
    "suggestedIntent": "Flash-boil flowing water with focused flame into a high-pressure tactical steam jet"
  },
  {
    "id": "frozen-tree-recipe",
    "name": "Frozen Tree",
    "outputRank": 2,
    "ingredients": {
      "ice": 4,
      "plant": 3
    },
    "alignments": [
      "Frost",
      "Vitality"
    ],
    "description": "Emily Torrin’s Torrin-family signature fusion blending crystalline ice hardness with rapid branching botanical lattices.",
    "effectSummary": "Sprouts rigid tactical barriers of frost-armored branches and ice thorns.",
    "canonicalNote": "Emily Torrin Canon Recipe (4 Ice, 3 Plant).",
    "suggestedIntent": "Grow crystalline ice-armored boughs into a tactical defensive canopy"
  },
  {
    "id": "frost-creation-recipe",
    "name": "Frost Creation",
    "outputRank": 2,
    "ingredients": {
      "ice": 5,
      "water": 2
    },
    "alignments": [
      "Frost"
    ],
    "description": "Emily Torrin’s precision conjuration rune for rapidly shaping solid ice arrows and crystalline skirmish weaponry.",
    "effectSummary": "Rapidly shapes piercing tactical ice arrows and rime-forged shields.",
    "canonicalNote": "Emily Torrin Canon Recipe (5 Ice, 2 Water).",
    "suggestedIntent": "Freeze flowing water into razor-sharp tactical ice arrows on demand"
  },
  {
    "id": "shifting-warp-recipe",
    "name": "Shifting Warp",
    "outputRank": 2,
    "ingredients": {
      "shift": 5,
      "shadow": 2
    },
    "alignments": [
      "Spatial",
      "Shadow",
      "Chaos"
    ],
    "description": "Shadow-cloaked spatial slip favored by Lee and shadow skirmishers to sidestep strikes at tactical range.",
    "effectSummary": "Brief tactical shadow-slip and erratic positional warp across skirmish distance.",
    "canonicalNote": "Lee / Wiki Canon Recipe (5 Shift, 2 Shadow).",
    "suggestedIntent": "Cloak rapid positional shifts in shadow to slip behind enemy guards"
  },
  {
    "id": "shattering-blows-recipe",
    "name": "Shattering Blows",
    "outputRank": 2,
    "ingredients": {
      "rock": 3,
      "fire": 2,
      "water": 2
    },
    "alignments": [
      "Earth",
      "Flame",
      "Frost"
    ],
    "description": "Thermal-shock stone strike rune from the Wiki Rank 2 table—superheating and quenching rock on impact to splinter armor.",
    "effectSummary": "Reinforced stone strikes that fracture shields through thermal shock.",
    "canonicalNote": "Wiki Confirmed Rank 2 Recipe (3 Rock, 2 Fire, 2 Water).",
    "suggestedIntent": "Superheat and quench rigid rock on impact to deliver armor-shattering blows"
  },
  {
    "id": "scorching-blaze-recipe",
    "name": "Scorching Blaze",
    "outputRank": 2,
    "ingredients": {
      "fire": 5,
      "heat": 2
    },
    "alignments": [
      "Flame"
    ],
    "description": "Disciplined thermal-flame progression tailored for Noah’s student Todd, marrying open flame with unseen searing heat.",
    "effectSummary": "Focused tactical flame jets backed by intense invisible radiant heat.",
    "canonicalNote": "Todd Progression Canon (5 Fire, 2 Heat).",
    "suggestedIntent": "Concentrate raw fire and invisible heat into a disciplined tactical flame jet"
  },
  {
    "id": "reinforced-stoneplate-recipe",
    "name": "Reinforced Stoneplate",
    "outputRank": 2,
    "ingredients": {
      "armor": 4,
      "earth": 3
    },
    "alignments": [
      "Earth",
      "Order"
    ],
    "description": "Close-combat vanguard plating built for Noah’s student Isabel, layering ordered arcane armor over dense bedrock.",
    "effectSummary": "Reinforced tactical stone-armor wards and heavy close-quarters impact shields.",
    "canonicalNote": "Isabel Progression Canon (4 Armor, 3 Earth).",
    "suggestedIntent": "Layer structured arcane armor over dense stone for resilient close-combat wards"
  },
  {
    "id": "smoldering-warp-recipe",
    "name": "Smoldering Warp",
    "outputRank": 3,
    "ingredients": {
      "shifting-warp": 4,
      "pyroclastic-resonance": 3
    },
    "alignments": [
      "Spatial",
      "Flame",
      "Shadow"
    ],
    "description": "Lee’s Flawless Rank 3 breakthrough forged after Noah Sundered her Damned Plains runes—blinking through rooms in wakes of searing cinders.",
    "effectSummary": "Vanguard short-range blinks leaving scorching cinder shockwaves behind.",
    "canonicalSynergyOverride": true,
    "canonicalNote": "Lee Canon Rework (Book 3): 4 Shifting Warp + 3 Pyroclastic Resonance.",
    "suggestedIntent": "Blink across a room through warped space while leaving searing cinder wakes",
    "firstSeen": "Book 3 (Lee)"
  },
  {
    "id": "natural-disaster-r3-noah-first",
    "name": "Natural Disaster",
    "outputRank": 3,
    "ingredients": {
      "pyroclastic-resonance": 2,
      "focal-quake": 1,
      "howling-cyclone": 2,
      "deafening-thunderstorm": 1,
      "trilling-monsoon": 1
    },
    "alignments": [
      "Gale",
      "Earth",
      "Storm"
    ],
    "description": "Noah’s very first Book 2 Ch. 83 Rank 3 Natural Disaster—unevenly weighted with two Pyroclastic Resonances and two Howling Cyclones before he Sundered it to add Freezing Blizzard and Churning Sandstorm.",
    "effectSummary": "Room-scale volatile elemental tempest leaning heavily toward ash winds and cyclones.",
    "canonicalMaxPerfection": 66,
    "canonicalNote": "Noah’s Original Book 2 Ch. 83 Draft (2 Pyroclastic, 1 Focal Quake, 2 Howling Cyclone, 1 Thunderstorm, 1 Monsoon): Both unbalanced and scope-limited for Rank 3.",
    "suggestedIntent": "Combine resonant ash, quakes, cyclones, thunder, and monsoon into an early natural disaster",
    "firstSeen": "Book 2 Ch. 83"
  },
  {
    "id": "bleak-howling-cyclone",
    "name": "Bleak Howling Cyclone",
    "outputRank": 3,
    "ingredients": {
      "howling-cyclone": 3,
      "darkened-night": 3,
      "broken-gale": 1
    },
    "alignments": [
      "Gale",
      "Shadow"
    ],
    "description": "Room-scale maelstrom of screaming darkness and slicing wind blades that blinds and shreds everything inside.",
    "effectSummary": "Vanguard-scale pitch-black cyclone of howling wind shears.",
    "canonicalNote": "Canonical Rank 3 Recipe (3 Howling Cyclone, 3 Darkened Night, 1 Broken Gale).",
    "suggestedIntent": "Merge howling wind blades with smothering night into a room-scale shadow cyclone"
  },
  {
    "id": "coursing-black-lightning",
    "name": "Coursing Black Lightning",
    "outputRank": 3,
    "ingredients": {
      "black-lightning": 4,
      "coursing-bolt": 3
    },
    "alignments": [
      "Storm",
      "Shadow"
    ],
    "description": "Chained, relentless ribbons of midnight lightning arcing across an entire room with lethal speed.",
    "effectSummary": "Vanguard chain arcs of shadow-drenched lightning that leap across multiple foes.",
    "canonicalNote": "Canonical Rank 3 Recipe (4 Black Lightning, 3 Coursing Bolt).",
    "suggestedIntent": "Chain dark coursing lightning arcs rapidly across a battlefield room"
  },
  {
    "id": "glistening-ice",
    "name": "Glistening Ice",
    "outputRank": 3,
    "ingredients": {
      "true-ice": 3,
      "gentle-snow": 2,
      "reflective-water": 2
    },
    "alignments": [
      "Frost",
      "Light"
    ],
    "description": "Prismatic hall of mirror-bright frost that refracts spells while locking surfaces in gleaming rime.",
    "effectSummary": "Room-scale reflective ice mirrors and crystalline vanguard barriers.",
    "canonicalNote": "Canonical Rank 3 Recipe (3 True Ice, 2 Gentle Snow, 2 Reflective Water).",
    "suggestedIntent": "Layer pure ice, soft snow, and reflective water into prismatic vanguard frost"
  },
  {
    "id": "nightstorm",
    "name": "Nightstorm",
    "outputRank": 3,
    "ingredients": {
      "dark-night": 3,
      "violent-gale": 4
    },
    "alignments": [
      "Shadow",
      "Gale",
      "Storm"
    ],
    "description": "Blinding vanguard squall of howling gale winds trapped inside an oppressive cloak of midnight.",
    "effectSummary": "Room-scale pitch-dark windstorm that scatters formations and swallows light.",
    "canonicalNote": "Canonical Rank 3 Recipe (3 Dark Night, 4 Violent Gale).",
    "suggestedIntent": "Bind violent gales inside dark night to engulf a hall in a blinding storm"
  },
  {
    "id": "natural-disaster-r3-flawed",
    "name": "Natural Disaster",
    "outputRank": 3,
    "ingredients": {
      "pyroclastic-resonance": 1,
      "focal-quake": 1,
      "trilling-monsoon": 1,
      "howling-cyclone": 1,
      "deafening-thunderstorm": 1,
      "freezing-blizzard": 1,
      "cutting-sandstorm": 1
    },
    "alignments": [
      "Earth",
      "Gale",
      "Storm"
    ],
    "description": "Noah’s famous Rank 3 experiment—combining seven Rank 2 disasters creates an astonishing multi-elemental rune, yet the sheer breadth of \"Natural Disaster\" exceeds Rank 3’s scope.",
    "effectSummary": "Room-scale shifting elemental storm cycling between tremor, wind, ash, rain, frost, and lightning.",
    "canonicalMaxPerfection": 72,
    "canonicalNote": "Canonical Scope Flaw (Wiki Lore): \"Natural Disaster\" is too broad in scope for Rank 3, capping perfection below Flawless. Forge it at Rank 4 from 7 pure Rank 3 disasters to reach 100% Flawless!",
    "suggestedIntent": "Unite seven elemental calamities into a shifting vanguard storm"
  },
  {
    "id": "natural-disaster-r4-flawless",
    "name": "Natural Disaster",
    "outputRank": 4,
    "ingredients": {
      "earthquake": 1,
      "cyclone": 1,
      "tsunami": 1,
      "volcano": 1,
      "sandstorm": 1,
      "thunderstorm": 1,
      "blizzard": 1
    },
    "alignments": [
      "Storm",
      "Earth",
      "Gale"
    ],
    "description": "Noah’s crowning Rank 4 Flawless masterpiece—seven perfected Rank 3 calamities harmonized into an overwhelming Domain of elemental sovereignty.",
    "effectSummary": "Sustained Domain storm cell weaving earthquake, cyclone, tsunami, volcano, sandstorm, thunderstorm, and blizzard.",
    "domainTrait": "Sovereign Calamity Domain: Passive multi-elemental field that crushes opposing magic and radiates the weight of 3–4 ordinary Rank 4 runes.",
    "canonicalSynergyOverride": true,
    "canonicalNote": "Canonical Rank 4 Flawless Masterpiece (Earthquake, Cyclone, Tsunami, Volcano, Sandstorm, Thunderstorm, Blizzard). Unlocks the Domain Milestone!",
    "suggestedIntent": "Anchor a sovereign Domain cell uniting all seven elemental natural disasters in harmony"
  },
  {
    "id": "flowering-genesis",
    "name": "Flowering Genesis",
    "outputRank": 4,
    "ingredients": {
      "sowed-earth": 2,
      "sprouting-plant": 3,
      "bloodletting-plant": 2
    },
    "alignments": [
      "Vitality",
      "Earth"
    ],
    "description": "Breathtaking yet terrifying Domain-tier botanical rune capable of blooming any organic matter into vibrant flowers.",
    "effectSummary": "Sustained botanical Domain dome that transmutes organic targets and terrain into blooming flora.",
    "domainTrait": "Verdant Genesis Domain: Ambient pollen field converts opposing organic magic into blooming petals.",
    "canonicalNote": "Canonical Rank 4 Recipe (2 Sowed Earth, 3 Sprouting Plant, 2 Bloodletting Plant).",
    "suggestedIntent": "Establish a verdant Domain that blooms organic matter into living flowers"
  },
  {
    "id": "moonlit-shadow",
    "name": "Moonlit Shadow",
    "outputRank": 4,
    "ingredients": {
      "glowing-moonlight": 3,
      "shrouded-everlasting-night": 4
    },
    "alignments": [
      "Light",
      "Shadow"
    ],
    "description": "Serene, haunting Domain anchor where silver lunar beams cut razor-clear pathways through eternal night.",
    "effectSummary": "Sustained twilight Domain dome blending blinding silver radiance with absolute shadow concealment.",
    "domainTrait": "Eclipse Veil Domain: Grants perfect silvered clarity to the caster while swallowing enemy sightlines.",
    "canonicalNote": "Canonical Rank 4 Recipe (3 Glowing Moonlight, 4 Shrouded Everlasting Night).",
    "suggestedIntent": "Anchor a twilight Domain balancing silver moonlight against everlasting night"
  },
  {
    "id": "unraveling-disruption",
    "name": "Unraveling Disruption",
    "outputRank": 5,
    "ingredients": {
      "natural-disaster": 1,
      "crumbling-space": 1,
      "warped-matter": 1,
      "empty-proliferation": 1,
      "consuming-rot": 1,
      "spatial-deharmonization": 1,
      "fractured-reality": 1
    },
    "intentKeywords": [
      "unravel",
      "disrupt",
      "disruption",
      "deconstruct",
      "undo",
      "precision",
      "uncreate"
    ],
    "alignments": [
      "Spatial",
      "Force",
      "Chaos"
    ],
    "description": "Reforged after Noah Sundered Unstable Pandemonium (Book 8 Ch. 88)—directing all seven Flawless Rank 4 runes toward disciplined unraveling yields an abnormally potent Siege-tier rune rivaling Rank 6.",
    "effectSummary": "Building-scale physical Domain waves that cleanly unravel hostile spells, formations, and fortifications.",
    "domainTrait": "Physical Unraveling Domain: Conjures deconstructive disruption surges directly without ambient matter.",
    "canonicalSynergyOverride": true,
    "canonicalNote": "Canonical Flawless Rank 5 Masterpiece (Book 8 Ch. 88). Same 7 components as Unstable Pandemonium, elevated to 100% Flawless by disciplined Unraveling Intent.",
    "suggestedIntent": "Harmonize all seven Domain runes into a disciplined siege field of unraveling disruption",
    "firstSeen": "Book 8 Ch. 88"
  },
  {
    "id": "unstable-pandemonium",
    "name": "Unstable Pandemonium",
    "outputRank": 5,
    "ingredients": {
      "natural-disaster": 1,
      "crumbling-space": 1,
      "warped-matter": 1,
      "empty-proliferation": 1,
      "consuming-rot": 1,
      "spatial-deharmonization": 1,
      "fractured-reality": 1
    },
    "intentKeywords": [
      "pandemonium",
      "chaos",
      "wild",
      "rampage",
      "frenzy",
      "unstable",
      "mayhem"
    ],
    "alignments": [
      "Spatial",
      "Chaos",
      "Force"
    ],
    "description": "Noah’s initial Rank 5 ascension (Book 7 Ch. 61)—powerful yet volatile. Sunder it with Master Rune: Sunder and reforge with disciplined unraveling intent to forge Flawless Unraveling Disruption!",
    "effectSummary": "Volatile building-scale siege maelstrom of colliding elemental, spatial, and corrosive surges.",
    "canonicalMaxPerfection": 74,
    "canonicalSynergyOverride": true,
    "canonicalNote": "Canonical Flawed Rank 5 Attempt (Book 7 Ch. 61): Chaotic pandemonium intent caps perfection. Use Sunder to split it back into its 7 Rank 4s and reforge into Flawless Unraveling Disruption.",
    "suggestedIntent": "Unleash wild chaotic pandemonium combining all seven volatile forces at once",
    "firstSeen": "Book 7 Ch. 61"
  },
  {
    "id": "volcanic-cataclysm",
    "name": "Volcanic Cataclysm",
    "outputRank": 5,
    "ingredients": {
      "pressurized-vapor": 2,
      "grinding-stone": 2,
      "molten-earth": 2,
      "earthen-bastion": 1
    },
    "alignments": [
      "Flame",
      "Earth",
      "Gale"
    ],
    "description": "Noah’s Flawless Rank 5 volcanic siege rune forged in Book 10 Ch. 8, balancing pressurized steam, grinding tectonic stone, molten magma, and a single bastion anchor.",
    "effectSummary": "Building-scale conjured volcanic eruption combining pressurized steam blasts and molten stone.",
    "domainTrait": "Physical Volcanic Domain: Conjures superheated magma vents and crushing ash pressure from thin air.",
    "canonicalSynergyOverride": true,
    "canonicalNote": "Canonical Flawless Rank 5 Recipe (2 Pressurized Vapor, 2 Grinding Stone, 2 Molten Earth, 1 Earthen Bastion — Book 10 Ch. 8).",
    "suggestedIntent": "Contain molten earth, grinding stone, and pressurized steam inside an earthen bastion for a siege volcanic eruption",
    "firstSeen": "Book 10 Ch. 8"
  },
  {
    "id": "locrian-dissonance",
    "name": "Locrian Dissonance",
    "outputRank": 6,
    "ingredients": {
      "unraveling-disruption": 1,
      "concentrated-singularity": 1,
      "astral-ruin": 1,
      "world-tremor": 1,
      "volcanic-cataclysm": 1,
      "absolute-silence": 1,
      "abyssal-dirge": 1
    },
    "alignments": [
      "Force",
      "Spatial",
      "Shadow"
    ],
    "description": "Noah Vines’s true Rank 6 Flawless Keystone Rune (Ch. 934)—binding seven Flawless Rank 5 cataclysms into a soul-imbued dissonant chord of absolute musical and magical authority.",
    "effectSummary": "Regional city-block scale soul-imbued Domain projecting an unraveling, silent-and-dirge dissonant symphony.",
    "domainTrait": "Soul-Imbued Keystone Domain: Imbues Noah’s soul directly into a district-wide dissonant chord that strips opposing resonance.",
    "canonicalSynergyOverride": true,
    "canonicalNote": "Canonical Rank 6 Flawless Keystone (Ch. 934): Unraveling Disruption, Concentrated Singularity, Astral Ruin, World Tremor, Volcanic Cataclysm, Absolute Silence, and Abyssal Dirge.",
    "suggestedIntent": "Bind seven siege cataclysms between silence and dirge into a soul-imbued regional chord of Locrian dissonance",
    "firstSeen": "Ch. 934"
  },
  {
    "id": "cracked-horizon-ender",
    "name": "Cracked Horizon Ender",
    "outputRank": 6,
    "ingredients": {
      "horizon-collapse": 2,
      "crumbling-world-shaker": 2,
      "broken-sky": 2,
      "great-earthquake": 1
    },
    "alignments": [
      "Spatial",
      "Earth",
      "Gale"
    ],
    "description": "Flawed Rank 6 rune looted by Sundering the Star Serpent (Book 9 Ch. 90). Its seams strain against each other—ideal to Sunder back into its 7 Rank 5 components!",
    "effectSummary": "Regional fractured horizon shockwave cracking stone and air across a city block.",
    "canonicalMaxPerfection": 62,
    "canonicalSynergyOverride": true,
    "canonicalNote": "Canonical Flawed Rank 6 Star Serpent Rune (Book 9 Ch. 90): 2 Horizon Collapse, 2 Crumbling World Shaker, 2 Broken Sky, 1 Great Earthquake.",
    "suggestedIntent": "Collapse the regional horizon with crushing earthquakes and broken skies",
    "firstSeen": "Book 9 Ch. 90"
  }
];

export const ARCHIVE_RUNES: ArchiveRuneTemplate[] = [
  {
    "canonicalKey": "wind",
    "name": "Wind",
    "rank": 1,
    "alignments": [
      "Gale"
    ],
    "description": "Governs ambient air currents for offense, defense, or propulsion. Greater Wind yields razor air blades and agile flight.",
    "effectSummary": "Focused gusts, cutting air blades, and light kinetic propulsion.",
    "firstSeen": "Book 1 Ch. 2"
  },
  {
    "canonicalKey": "fire",
    "name": "Fire",
    "rank": 1,
    "alignments": [
      "Flame"
    ],
    "description": "Ignites and channels raw elemental flame from a spark into a disciplined tongue of fire.",
    "effectSummary": "Minor elemental sparks and short bursts of open flame.",
    "firstSeen": "Book 1 Ch. 7"
  },
  {
    "canonicalKey": "ash",
    "name": "Ash",
    "rank": 1,
    "alignments": [
      "Flame"
    ],
    "description": "Manipulates fine cinders and volcanic ash into corporeal blades or blinding veils; rarer than wind but denser in impact.",
    "effectSummary": "Corporeal ash shards and choking ember plumes.",
    "firstSeen": "Book 1 Ch. 7"
  },
  {
    "canonicalKey": "ice",
    "name": "Ice",
    "rank": 1,
    "alignments": [
      "Frost"
    ],
    "description": "Crystallizes ambient moisture into brittle shards, slick frost crusts, or defensive rime.",
    "effectSummary": "Frost needles, slick ice patches, and chilling touch.",
    "firstSeen": "Book 1 Ch. 7"
  },
  {
    "canonicalKey": "vibration",
    "name": "Vibration",
    "rank": 1,
    "alignments": [
      "Force"
    ],
    "description": "Imparts oscillating kinetic tremor into solids and air. Terrifyingly lethal when layered onto physical strikes.",
    "effectSummary": "Localized resonance pulses and bone-rattling impact tremors.",
    "firstSeen": "Book 1 Ch. 11"
  },
  {
    "canonicalKey": "heat",
    "name": "Heat",
    "rank": 1,
    "alignments": [
      "Flame"
    ],
    "description": "Radiates intense thermal energy without conspicuous firelight—ideal for covert searing or pressure-heating.",
    "effectSummary": "Invisible thermal radiation and rapid localized heating.",
    "firstSeen": "Book 1 Ch. 33"
  },
  {
    "canonicalKey": "shadow",
    "name": "Shadow",
    "rank": 1,
    "alignments": [
      "Shadow"
    ],
    "description": "Coaxes dimness and cast shadows into clinging veils, murky tendrils, and light-drinking silhouettes.",
    "effectSummary": "Shroud concealment and flickers of tangible gloom.",
    "firstSeen": "Book 1 Ch. 39"
  },
  {
    "canonicalKey": "shift",
    "name": "Shift",
    "rank": 1,
    "alignments": [
      "Spatial",
      "Chaos"
    ],
    "description": "Nudges momentum, footing, or position slightly out of phase, introducing erratic micro-displacements.",
    "effectSummary": "Brief positional slip or subtle deflection of trajectory.",
    "firstSeen": "Book 1 Ch. 39"
  },
  {
    "canonicalKey": "absorption",
    "name": "Absorption",
    "rank": 1,
    "alignments": [
      "Force",
      "Order"
    ],
    "description": "Draws ambient mana, heat, or kinetic force inward into a disciplined containment sink.",
    "effectSummary": "Dampens minor impacts or siphons trace ambient energy.",
    "firstSeen": "Book 1 Ch. 68"
  },
  {
    "canonicalKey": "water",
    "name": "Water",
    "rank": 1,
    "alignments": [
      "Frost"
    ],
    "description": "Guides liquid streams, droplets, and dampness with fluid precision.",
    "effectSummary": "Pressurized water jets, mist pulls, and flowing shields.",
    "firstSeen": "Book 1 Ch. 80"
  },
  {
    "canonicalKey": "armor",
    "name": "Armor",
    "rank": 1,
    "alignments": [
      "Earth",
      "Order"
    ],
    "description": "Hardens surfaces and layers structured arcane plating over skin, cloth, or steel.",
    "effectSummary": "Reinforced kinetic plating and structured defensive shell.",
    "firstSeen": "Book 2 Ch. 7"
  },
  {
    "canonicalKey": "earth",
    "name": "Earth",
    "rank": 1,
    "alignments": [
      "Earth"
    ],
    "description": "Shapes soil, loam, and loose stone into earthen ridges, anchors, or hurled pebbles.",
    "effectSummary": "Pebble projectiles, earthen mounds, and footing manipulation.",
    "firstSeen": "Book 2 Ch. 15"
  },
  {
    "canonicalKey": "gale",
    "name": "Gale",
    "rank": 1,
    "alignments": [
      "Gale",
      "Storm"
    ],
    "description": "A sharper, tempestuous cousin of Wind favoring howling squalls and shearing drafts.",
    "effectSummary": "Violent directional gusts and whistling wind shears.",
    "firstSeen": "Book 2 Ch. 24"
  },
  {
    "canonicalKey": "space",
    "name": "Space",
    "rank": 1,
    "alignments": [
      "Spatial"
    ],
    "description": "Touches the fabric of distance itself—faintly bending reach or folding a handspan of air.",
    "effectSummary": "Micro-distortions of distance and subtle spatial tugs.",
    "firstSeen": "Book 2 Ch. 27"
  },
  {
    "canonicalKey": "light",
    "name": "Light",
    "rank": 1,
    "alignments": [
      "Light"
    ],
    "description": "Summons clear radiance, blinding flashes, and clean beams of illumination.",
    "effectSummary": "Luminous flares, steady illumination, and searing glints.",
    "firstSeen": "Book 2 Ch. 47"
  },
  {
    "canonicalKey": "lightning",
    "name": "Lightning",
    "rank": 1,
    "alignments": [
      "Storm"
    ],
    "description": "Sparks crackling arcs of electrical charge across short gaps with blistering speed.",
    "effectSummary": "Sharp static arcs and numbing electrical jolts.",
    "firstSeen": "Book 2 Ch. 66"
  },
  {
    "canonicalKey": "mind",
    "name": "Mind",
    "rank": 1,
    "alignments": [
      "Mind",
      "Order"
    ],
    "description": "Sharpens focus, steadies mental barriers, and projects crisp psychic nudges.",
    "effectSummary": "Clarified concentration and faint telepathic pressure.",
    "firstSeen": "Book 3 Ch. 8"
  },
  {
    "canonicalKey": "powder",
    "name": "Powder",
    "rank": 1,
    "alignments": [
      "Earth",
      "Gale"
    ],
    "description": "Pulverizes or suspends ultra-fine particulate dust in drifting, delicate clouds.",
    "effectSummary": "Suspended particulate clouds and powdery dispersion.",
    "firstSeen": "Book 3 Ch. 16"
  },
  {
    "canonicalKey": "mist",
    "name": "Mist",
    "rank": 1,
    "alignments": [
      "Frost",
      "Gale"
    ],
    "description": "Weaves cool vapor into clinging haze that muffles sightlines and conducts chill.",
    "effectSummary": "Clinging vapor veils and damp obscuring fog.",
    "firstSeen": "Book 3 Ch. 16"
  },
  {
    "canonicalKey": "poison",
    "name": "Poison",
    "rank": 1,
    "alignments": [
      "Vitality",
      "Chaos"
    ],
    "description": "Distills corrosive toxins and stinging miasma that disrupt living tissue.",
    "effectSummary": "Venomous droplets and stinging caustic vapor.",
    "firstSeen": "Book 3 Ch. 54"
  },
  {
    "canonicalKey": "energy",
    "name": "Energy",
    "rank": 1,
    "alignments": [
      "Force",
      "Chaos"
    ],
    "description": "Channels raw, unshaped mana surges—volatile yet broadly reactive in synthesis.",
    "effectSummary": "Raw kinetic-mana pulses and volatile discharges.",
    "firstSeen": "Book 4 Ch. 13"
  },
  {
    "canonicalKey": "blood",
    "name": "Blood",
    "rank": 1,
    "alignments": [
      "Vitality",
      "Chaos"
    ],
    "description": "Governs crimson vitality, clotting, and visceral life-essence manipulation.",
    "effectSummary": "Minor sanguine draws, clotting control, and crimson threads.",
    "firstSeen": "Book 4 Ch. 47"
  },
  {
    "canonicalKey": "matter",
    "name": "Matter",
    "rank": 1,
    "alignments": [
      "Earth",
      "Order"
    ],
    "description": "Exerts disciplined authority over physical density, cohesion, and material state.",
    "effectSummary": "Subtle densification or softening of small objects.",
    "firstSeen": "Book 4 Ch. 53"
  },
  {
    "canonicalKey": "plant",
    "name": "Plant",
    "rank": 1,
    "alignments": [
      "Vitality"
    ],
    "description": "Coaxes roots, thorns, and sprouts to surge and twine at the mage’s call.",
    "effectSummary": "Rapid sprout growth and grasping vine lashes.",
    "firstSeen": "Book 4 Ch. 57"
  },
  {
    "canonicalKey": "cold",
    "name": "Cold",
    "rank": 1,
    "alignments": [
      "Frost"
    ],
    "description": "Draws ambient warmth away, leaving frostbite air even where no water is present.",
    "effectSummary": "Faint biting chill and localized temperature drop.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "snow",
    "name": "Snow",
    "rank": 1,
    "alignments": [
      "Frost",
      "Gale"
    ],
    "description": "Crystallizes soft flakes and drifting squalls; essential to Gentle Snow and Freezing Blizzard.",
    "effectSummary": "Drifting snowflurries and muffling frostfall.",
    "firstSeen": "Rank 2 Recipe Canon"
  },
  {
    "canonicalKey": "sand",
    "name": "Sand",
    "rank": 1,
    "alignments": [
      "Earth",
      "Gale"
    ],
    "description": "Commands abrasive silica grains capable of scouring flesh and stone in swirling streams.",
    "effectSummary": "Scouring grit streams and blinding sand bursts.",
    "firstSeen": "Rank 2 Recipe Canon"
  },
  {
    "canonicalKey": "rock",
    "name": "Rock",
    "rank": 1,
    "alignments": [
      "Earth"
    ],
    "description": "Focuses specifically on rigid, heavy stone rather than loose soil; favors blunt shattering force.",
    "effectSummary": "Dense stone shards and hardened impact slabs.",
    "firstSeen": "Rank 2 Recipe Canon"
  },
  {
    "canonicalKey": "pyroclastic-resonance",
    "name": "Pyroclastic Resonance",
    "rank": 2,
    "alignments": [
      "Gale",
      "Flame",
      "Force"
    ],
    "description": "Manipulation of ash, wind, and fine volcanic material propelled through resonant vocalization.",
    "effectSummary": "Focused vocalized blasts of pressurized ash and searing shockwaves.",
    "firstSeen": "Book 1 Ch. 69"
  },
  {
    "canonicalKey": "focal-quake",
    "name": "Focal Quake",
    "rank": 2,
    "alignments": [
      "Earth",
      "Force"
    ],
    "description": "Localized, finely controlled seismic tremors focused through subterranean resonance.",
    "effectSummary": "Pinpoint ground ruptures and localized tactical shockwaves.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "trilling-monsoon",
    "name": "Trilling Monsoon",
    "rank": 2,
    "alignments": [
      "Frost",
      "Gale"
    ],
    "description": "Singing squall of pressurized rain-lances driven by whistling cyclonic currents.",
    "effectSummary": "Focused barrage of razor-sharp rain streams and gale gusts.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "howling-cyclone",
    "name": "Howling Cyclone",
    "rank": 2,
    "alignments": [
      "Gale"
    ],
    "description": "Roaring vortex of tightly compressed cyclonic wind blades.",
    "effectSummary": "Spiraling corridor of slicing air currents and knockback vortex.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "deafening-thunderstorm",
    "name": "Deafening Thunderstorm",
    "rank": 2,
    "alignments": [
      "Storm",
      "Gale"
    ],
    "description": "Crackling squall marrying concussive thunderclaps with forked arcs of lightning.",
    "effectSummary": "Blinding lightning lash followed by a disorienting sonic shockwave.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "freezing-blizzard",
    "name": "Freezing Blizzard",
    "rank": 2,
    "alignments": [
      "Frost",
      "Gale"
    ],
    "description": "Whirling whiteout of driving snow and needle-sharp ice shards.",
    "effectSummary": "Localized frostbite squall that chills and blinds targets in a corridor.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "cutting-sandstorm",
    "name": "Cutting Sandstorm",
    "rank": 2,
    "alignments": [
      "Earth",
      "Gale"
    ],
    "description": "Scouring tempest of razor-edged silica whipped to lethal tactical velocities.",
    "effectSummary": "Abrasive sand-shearing torrent capable of stripping light armor.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "darkened-night",
    "name": "Darkened Night",
    "rank": 2,
    "alignments": [
      "Shadow"
    ],
    "description": "Deepened canopy of smothering gloom that swallows ambient lanternlight.",
    "effectSummary": "Localized dome of pitch blackness and chilled silence.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "broken-gale",
    "name": "Broken Gale",
    "rank": 2,
    "alignments": [
      "Gale",
      "Shadow"
    ],
    "description": "Jagged, unpredictable wind-shears threaded with flickering shadow.",
    "effectSummary": "Erratic shadow-veiled wind cuts that slip past standard wards.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "black-lightning",
    "name": "Black Lightning",
    "rank": 2,
    "alignments": [
      "Storm",
      "Shadow"
    ],
    "description": "Pitch-dark voltage crackling with eerie, muted lethality.",
    "effectSummary": "Focused arc of shadow-drenched lightning with piercing bite.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "coursing-bolt",
    "name": "Coursing Bolt",
    "rank": 2,
    "alignments": [
      "Storm"
    ],
    "description": "Fluid, sustained lightning ribbon that chases conductive paths.",
    "effectSummary": "High-speed coursing bolt that leaps cleanly between nearby foes.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "true-ice",
    "name": "True Ice",
    "rank": 2,
    "alignments": [
      "Frost"
    ],
    "description": "Pure sevenfold ascension of Ice—unyielding crystalline frost of supreme clarity.",
    "effectSummary": "Reinforced crystalline ice wards and piercing permafrost lances.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "gentle-snow",
    "name": "Gentle Snow",
    "rank": 2,
    "alignments": [
      "Frost",
      "Gale"
    ],
    "description": "Deceptively serene snowfall of powdered frost that numbs reflexes and dampens sound.",
    "effectSummary": "Hushed frost-powder cloud that slows movement and masks presence.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "reflective-water",
    "name": "Reflective Water",
    "rank": 2,
    "alignments": [
      "Frost",
      "Light"
    ],
    "description": "Mirror-smooth liquid surfaces capable of refracting light and glancing blows.",
    "effectSummary": "Glossy water-mirror wards that deflect beams and tactical strikes.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "dark-night",
    "name": "Dark Night",
    "rank": 2,
    "alignments": [
      "Shadow"
    ],
    "description": "Still, oppressive midnight veil spun from pure condensed shadow.",
    "effectSummary": "Tactical veil of deep nightfall that blinds mundane sight.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "violent-gale",
    "name": "Violent Gale",
    "rank": 2,
    "alignments": [
      "Gale",
      "Storm"
    ],
    "description": "Ferocious, roaring windstorm honed for raw kinetic battering.",
    "effectSummary": "High-velocity wind wall that hurls foes and shatters projectiles.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "true-earth",
    "name": "True Earth",
    "rank": 2,
    "alignments": [
      "Earth"
    ],
    "description": "Pure sevenfold ascension of Earth—dense, resolute bedrock authority.",
    "effectSummary": "Reinforced stone ramparts and heavy seismic anchors.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "true-vibration",
    "name": "True Vibration",
    "rank": 2,
    "alignments": [
      "Force"
    ],
    "description": "Pure sevenfold ascension of Vibration—surgical harmonic disruption.",
    "effectSummary": "Focused harmonic shockwaves that fracture brittle defenses.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "earthquake",
    "name": "Earthquake",
    "rank": 3,
    "alignments": [
      "Earth",
      "Force"
    ],
    "description": "Pure Vanguard seismic upheaval capable of buckling stone foundations across a battlefield.",
    "effectSummary": "Room-to-hall scale stone-shattering tremor waves.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "cyclone",
    "name": "Cyclone",
    "rank": 3,
    "alignments": [
      "Gale"
    ],
    "description": "Towering funnel of relentless Vanguard wind-blades.",
    "effectSummary": "Room-scale whirling vortex that lifts stone and shreds defenses.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "tsunami",
    "name": "Tsunami",
    "rank": 3,
    "alignments": [
      "Frost",
      "Force"
    ],
    "description": "Crashing wall of resonant, pressurized water with crushing Vanguard momentum.",
    "effectSummary": "Surging wave capable of sweeping an entire courtyard clean.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "volcano",
    "name": "Volcano",
    "rank": 3,
    "alignments": [
      "Flame",
      "Earth"
    ],
    "description": "Eruptive Vanguard matrix of superheated rock, choking ash, and molten blasts.",
    "effectSummary": "Room-scale magma vent and blistering pyroclastic shower.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "sandstorm",
    "name": "Sandstorm",
    "rank": 3,
    "alignments": [
      "Earth",
      "Gale"
    ],
    "description": "Blinding, skin-flaying tempest of swirling mineral grit.",
    "effectSummary": "Sustained room-scale abrasive tempest that erodes wards.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "thunderstorm",
    "name": "Thunderstorm",
    "rank": 3,
    "alignments": [
      "Storm",
      "Gale"
    ],
    "description": "Crackling Vanguard stormbank firing rapid chain arcs of lightning.",
    "effectSummary": "Multi-target chain lightning arcs and deafening thunder bursts.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "blizzard",
    "name": "Blizzard",
    "rank": 3,
    "alignments": [
      "Frost",
      "Gale"
    ],
    "description": "Relentless freezing squall that flash-freezes air and stone alike.",
    "effectSummary": "Room-scale glacial whiteout and piercing sleet barrage.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "sowed-earth",
    "name": "Sowed Earth",
    "rank": 3,
    "alignments": [
      "Earth",
      "Vitality"
    ],
    "description": "Fertile, mana-saturated loam primed to erupt with arcane flora.",
    "effectSummary": "Turns stone and soil across a hall into thriving living substrate.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "sprouting-plant",
    "name": "Sprouting Plant",
    "rank": 3,
    "alignments": [
      "Vitality"
    ],
    "description": "Explosive botanical surge capable of entangling entire vanguard squads.",
    "effectSummary": "Instantaneous room-scale thicket of armored vines and blossoms.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "bloodletting-plant",
    "name": "Bloodletting Plant",
    "rank": 3,
    "alignments": [
      "Vitality",
      "Chaos"
    ],
    "description": "Crimson-thorned flora that drinks vitality to fuel relentless overgrowth.",
    "effectSummary": "Sanguine brambles that siphon life force on contact.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "glowing-moonlight",
    "name": "Glowing Moonlight",
    "rank": 3,
    "alignments": [
      "Light"
    ],
    "description": "Silvery lunar radiance that illuminates hidden patterns and sears darkness.",
    "effectSummary": "Luminous silver beams and revealing lunar aura.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "shrouded-everlasting-night",
    "name": "Shrouded Everlasting Night",
    "rank": 3,
    "alignments": [
      "Shadow"
    ],
    "description": "Dense, light-devouring abyssal gloom that clings to everything within a room.",
    "effectSummary": "Impenetrable shroud of night that muffles sound and drains warmth.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "weeping-storm",
    "name": "Weeping Storm",
    "rank": 2,
    "alignments": [
      "Frost",
      "Storm"
    ],
    "description": "Sorrowful squall harvested from a Jagged Weeping Storm; drapes foes in conductive sleet and static.",
    "effectSummary": "Focused tactical storm of heavy chilled rain and stinging static arcs.",
    "firstSeen": "Book 2 Ch. 63"
  },
  {
    "canonicalKey": "churning-sandstorm",
    "name": "Churning Sandstorm",
    "rank": 2,
    "alignments": [
      "Earth",
      "Gale"
    ],
    "description": "Noah’s refined Rank 2 sand-vortex crafted to balance his Rank 3 Natural Disaster matrix.",
    "effectSummary": "Roiling tactical vortex of scouring sand and choking grit.",
    "firstSeen": "Book 3 Ch. 72"
  },
  {
    "canonicalKey": "frozen-tree",
    "name": "Frozen Tree",
    "rank": 2,
    "alignments": [
      "Frost",
      "Vitality"
    ],
    "description": "Emily Torrin’s signature crystalline frost-wood rune blending rigid ice with branching lattice growth.",
    "effectSummary": "Sprouts rigid crystalline ice boughs and defensive frost canopies.",
    "firstSeen": "Emily Torrin Canon"
  },
  {
    "canonicalKey": "frost-creation",
    "name": "Frost Creation",
    "rank": 2,
    "alignments": [
      "Frost"
    ],
    "description": "Emily Torrin’s tactical archery support rune conjuring razor-sharp ice arrows and rime projectiles.",
    "effectSummary": "Rapidly shapes piercing ice darts, arrows, and frost coatings.",
    "firstSeen": "Emily Torrin Canon"
  },
  {
    "canonicalKey": "shifting-warp",
    "name": "Shifting Warp",
    "rank": 2,
    "alignments": [
      "Spatial",
      "Shadow",
      "Chaos"
    ],
    "description": "Shadow-veiled spatial slip rune favored by Lee and shadow skirmishers.",
    "effectSummary": "Brief tactical shadow-slip and unpredictable positional warp.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "umbral-body",
    "name": "Umbral Body",
    "rank": 3,
    "alignments": [
      "Shadow"
    ],
    "description": "Harvested from the shadow jaguar of the Vibrant Woods; lets Lee phase parts of her form into dense shadow.",
    "effectSummary": "Room-scale shadow-phase maneuverability and umbral physical resilience.",
    "firstSeen": "Book 2 Ch. 63 (Lee)"
  },
  {
    "canonicalKey": "smoldering-warp",
    "name": "Smoldering Warp",
    "rank": 3,
    "alignments": [
      "Spatial",
      "Flame"
    ],
    "description": "Flawless Rank 3 rune reworked by Lee after Noah Sundered her flawed Damned Plains runes.",
    "effectSummary": "Vanguard short-range spatial blinks leaving searing cinder wakes.",
    "firstSeen": "Book 3 (Lee)"
  },
  {
    "canonicalKey": "natural-disaster",
    "name": "Natural Disaster",
    "rank": 4,
    "alignments": [
      "Storm",
      "Earth",
      "Gale"
    ],
    "description": "Noah’s crowning Rank 4 Flawless masterpiece harmonizing seven perfected Rank 3 calamities.",
    "effectSummary": "Sustained Domain storm cell weaving all seven elemental natural disasters.",
    "domainTrait": "Sovereign Calamity Domain: Passive field weighing like 3–4 ordinary Rank 4 runes.",
    "firstSeen": "Book 4 Ch. 33"
  },
  {
    "canonicalKey": "warped-matter",
    "name": "Warped Matter",
    "rank": 4,
    "alignments": [
      "Earth",
      "Spatial"
    ],
    "description": "Noah’s refined Domain-tier rune bending physical mass, elasticity, and material cohesion at will.",
    "effectSummary": "Sustained Domain field that twists solid stone and armor like clay.",
    "domainTrait": "Domain Anchor: Distorts physical density of incoming matter within the field.",
    "firstSeen": "Book 6 Ch. 38 / Book 7 Ch. 59"
  },
  {
    "canonicalKey": "crumbling-space",
    "name": "Crumbling Space",
    "rank": 4,
    "alignments": [
      "Spatial",
      "Force"
    ],
    "description": "Fractures local spatial geometry into perilous shimmering faultlines; perfected by Noah in Book 7.",
    "effectSummary": "Sustained Domain anchor that fractures trajectories and spatial blinks.",
    "domainTrait": "Domain Anchor: Splinters opposing spatial transit within the Domain.",
    "firstSeen": "Book 5 Ch. 55 / Book 7 Ch. 59"
  },
  {
    "canonicalKey": "empty-proliferation",
    "name": "Empty Proliferation",
    "rank": 4,
    "alignments": [
      "Spatial",
      "Vitality"
    ],
    "description": "One of Noah’s seven Flawless Rank 4 runes—propagates hollow, replicating pockets of void-growth.",
    "effectSummary": "Sustained Domain field that multiplies localized spatial voids and drains momentum.",
    "domainTrait": "Domain Anchor: Replicates hollow pockets that swallow stray spells.",
    "firstSeen": "Book 6 Ch. 76"
  },
  {
    "canonicalKey": "consuming-rot",
    "name": "Consuming Rot",
    "rank": 4,
    "alignments": [
      "Vitality",
      "Chaos"
    ],
    "description": "Flawless Rank 4 decay rune inspired by Fragment of Renewal’s inverse caustic rot.",
    "effectSummary": "Sustained Domain miasma that rapidly corrodes physical defenses and vitality.",
    "domainTrait": "Domain Anchor: Dissolves weak wards and organic bindings inside the Domain.",
    "firstSeen": "Book 7 Ch. 59"
  },
  {
    "canonicalKey": "spatial-deharmonization",
    "name": "Spatial Deharmonization",
    "rank": 4,
    "alignments": [
      "Spatial",
      "Force"
    ],
    "description": "Flawless Rank 4 rune throwing local spatial wavelengths cleanly out of phase with hostile constructs.",
    "effectSummary": "Sustained Domain distortion that disrupts enemy spellcasting geometry.",
    "domainTrait": "Domain Anchor: Throws opposing runic patterns out of resonance.",
    "firstSeen": "Book 7 Ch. 59"
  },
  {
    "canonicalKey": "fractured-reality",
    "name": "Fractured Reality",
    "rank": 4,
    "alignments": [
      "Spatial",
      "Chaos"
    ],
    "description": "Flawless Rank 4 rune shearing localized physical laws at Domain scale without exceeding Rank 4 ceilings.",
    "effectSummary": "Sustained Domain zone of splintered reflections, erratic vectors, and warped footing.",
    "domainTrait": "Domain Anchor: Splinters incoming directional forces into harmless shards.",
    "firstSeen": "Book 7 Ch. 59"
  },
  {
    "canonicalKey": "pressurized-vapor",
    "name": "Pressurized Vapor",
    "rank": 4,
    "alignments": [
      "Flame",
      "Gale"
    ],
    "description": "Superheated steam compressed to volcanic Domain density; key component of Volcanic Cataclysm.",
    "effectSummary": "Sustained scalding pressure dome and explosive steam-vent surges.",
    "domainTrait": "Domain Anchor: Builds crushing thermal steam pressure inside the perimeter.",
    "firstSeen": "Book 10 Ch. 8"
  },
  {
    "canonicalKey": "grinding-stone",
    "name": "Grinding Stone",
    "rank": 4,
    "alignments": [
      "Earth",
      "Force"
    ],
    "description": "Tectonic millstone authority that crushes rock into incandescent grit; component of Volcanic Cataclysm.",
    "effectSummary": "Sustained Domain tremors and grinding stone-crushing pressure.",
    "domainTrait": "Domain Anchor: Grinds solid obstacles and grounded foes relentlessly.",
    "firstSeen": "Book 10 Ch. 8"
  },
  {
    "canonicalKey": "molten-earth",
    "name": "Molten Earth",
    "rank": 4,
    "alignments": [
      "Flame",
      "Earth"
    ],
    "description": "Liquefies bedrock into slow-churning magma channels; component of Volcanic Cataclysm.",
    "effectSummary": "Sustained volcanic Domain pools and searing lava swells.",
    "domainTrait": "Domain Anchor: Turns grounded stone into viscous incandescent slag.",
    "firstSeen": "Book 10 Ch. 8"
  },
  {
    "canonicalKey": "earthen-bastion",
    "name": "Earthen Bastion",
    "rank": 4,
    "alignments": [
      "Earth",
      "Force"
    ],
    "description": "Fortress-grade tectonic containment anchor that holds Volcanic Cataclysm’s pressure in check.",
    "effectSummary": "Sustained fortified stone barrier dome resistant to siege impact.",
    "domainTrait": "Domain Anchor: Reinforces surrounding terrain into unyielding bedrock walls.",
    "firstSeen": "Book 10 Ch. 8"
  },
  {
    "canonicalKey": "starflame",
    "name": "Starflame",
    "rank": 4,
    "alignments": [
      "Flame",
      "Light"
    ],
    "description": "White-gold incandescent fire burning with focused Domain-grade purity (strictly Domain-scaled, not stellar collapse).",
    "effectSummary": "Sustained radiant fire-dome and blistering white-gold arcs.",
    "domainTrait": "Domain Anchor: Incandescent barrier that incinerates lesser projectiles.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "unraveling-disruption",
    "name": "Unraveling Disruption",
    "rank": 5,
    "alignments": [
      "Spatial",
      "Force",
      "Chaos"
    ],
    "description": "Noah’s terrifyingly potent Flawless Rank 5 rune rebuilt after Sundering Unstable Pandemonium—approaching Rank 6 output.",
    "effectSummary": "Siege-grade conjured disruption waves that unravel enemy formations and buildings.",
    "domainTrait": "Physical Domain: Unravels opposing magical constructs directly inside the siege perimeter.",
    "firstSeen": "Book 8 Ch. 88"
  },
  {
    "canonicalKey": "concentrated-singularity",
    "name": "Concentrated Singularity",
    "rank": 5,
    "alignments": [
      "Spatial",
      "Force"
    ],
    "description": "Flawless Rank 5 gravity-compression rune harvested by Noah in the Spill Grounds (strictly Siege-scaled gravitational sink).",
    "effectSummary": "Building-scale localized gravity well that implodes stone and pulls constructs inward.",
    "domainTrait": "Physical Domain: Conjures dense localized gravitational anchors.",
    "firstSeen": "Book 8 Ch. 87"
  },
  {
    "canonicalKey": "astral-ruin",
    "name": "Astral Ruin",
    "rank": 5,
    "alignments": [
      "Light",
      "Chaos"
    ],
    "description": "Flawless Rank 5 Spill Grounds rune raining brittle silver-gold ruin across a siege zone.",
    "effectSummary": "Building-scale barrage of ruinous astral shards conjured directly from the Domain.",
    "domainTrait": "Physical Domain: Conjures ruinous light-shards that erode high-tier defenses.",
    "firstSeen": "Book 8 Ch. 87"
  },
  {
    "canonicalKey": "world-tremor",
    "name": "World Tremor",
    "rank": 5,
    "alignments": [
      "Earth",
      "Force"
    ],
    "description": "Flawless Rank 5 seismic rune reforged by Noah after Sundering Star Serpent’s Horizon Collapse and Crumbling World Shaker.",
    "effectSummary": "Siege-scale deep fissures and building-toppling tectonic shockwaves.",
    "domainTrait": "Physical Domain: Projects conjured seismic ripples across stone and air alike.",
    "firstSeen": "Book 9 Ch. 100"
  },
  {
    "canonicalKey": "volcanic-cataclysm",
    "name": "Volcanic Cataclysm",
    "rank": 5,
    "alignments": [
      "Flame",
      "Earth",
      "Gale"
    ],
    "description": "Flawless Rank 5 rune forged from Pressurized Vapor, Grinding Stone, Molten Earth, and Earthen Bastion.",
    "effectSummary": "Building-scale conjured pyroclastic eruption of magma, steam, and crushing ash.",
    "domainTrait": "Physical Domain: Conjures pressurized molten vents directly without ambient stone.",
    "firstSeen": "Book 10 Ch. 8"
  },
  {
    "canonicalKey": "absolute-silence",
    "name": "Absolute Silence",
    "rank": 5,
    "alignments": [
      "Shadow",
      "Force"
    ],
    "description": "Flawless Rank 5 acoustic-nullification rune forged by Noah to anchor Locrian Dissonance.",
    "effectSummary": "Siege-scale zone of total vibrational stillness that suffocates chants and shockwaves.",
    "domainTrait": "Physical Domain: Nullifies sound and opposing harmonic resonance across the zone.",
    "firstSeen": "Ch. 928"
  },
  {
    "canonicalKey": "abyssal-dirge",
    "name": "Abyssal Dirge",
    "rank": 5,
    "alignments": [
      "Shadow",
      "Mind"
    ],
    "description": "Flawless Rank 5 resonant lament forged by Noah alongside Absolute Silence as a pillar of Locrian Dissonance.",
    "effectSummary": "Siege-scale haunting psychic resonance that saps morale and shatters focus.",
    "domainTrait": "Physical Domain: Echoes an oppressive dirge that weighs down hostile wills.",
    "firstSeen": "Ch. 928"
  },
  {
    "canonicalKey": "horizon-collapse",
    "name": "Horizon Collapse",
    "rank": 5,
    "alignments": [
      "Spatial",
      "Force"
    ],
    "description": "Rank 5 spatial compression rune obtained when Noah Sundered the Star Serpent’s Cracked Horizon Ender.",
    "effectSummary": "Building-scale spatial folding that collapses sightlines and crushes corridors.",
    "domainTrait": "Physical Domain: Compresses distance abruptly along the siege horizon.",
    "firstSeen": "Book 9 Ch. 90"
  },
  {
    "canonicalKey": "crumbling-world-shaker",
    "name": "Crumbling World Shaker",
    "rank": 5,
    "alignments": [
      "Earth",
      "Force"
    ],
    "description": "Rank 5 tectonic fracture rune recovered by Sundering Cracked Horizon Ender.",
    "effectSummary": "Siege-scale deep fissures that buckle fortifications and shatter stone.",
    "domainTrait": "Physical Domain: Continuously fractures grounded structures inside the zone.",
    "firstSeen": "Book 9 Ch. 90"
  },
  {
    "canonicalKey": "broken-sky",
    "name": "Broken Sky",
    "rank": 5,
    "alignments": [
      "Gale",
      "Spatial"
    ],
    "description": "Rank 5 atmospheric shear rune recovered from the Star Serpent’s Sundered Rank 6 rune.",
    "effectSummary": "Building-scale jagged sky-shears and erratic spatial downdrafts.",
    "domainTrait": "Physical Domain: Conjures shearing atmospheric cracks overhead.",
    "firstSeen": "Book 9 Ch. 90"
  },
  {
    "canonicalKey": "great-earthquake",
    "name": "Great Earthquake",
    "rank": 5,
    "alignments": [
      "Earth",
      "Force"
    ],
    "description": "Pure Siege-grade seismic foundation rune harvested from Cracked Horizon Ender.",
    "effectSummary": "Deep tectonic ruptures capable of leveling fortified compounds.",
    "domainTrait": "Physical Domain: Anchors relentless seismic shockwaves beneath the battlefield.",
    "firstSeen": "Book 9 Ch. 90"
  },
  {
    "canonicalKey": "tortured-death-wind",
    "name": "Tortured Death Wind",
    "rank": 5,
    "alignments": [
      "Gale",
      "Shadow"
    ],
    "description": "Siege-rank conjured gale carrying soul-chilling decay.",
    "effectSummary": "Building-scale conjured black squall that strips defenses and vitality.",
    "domainTrait": "Physical Domain: Conjures lethal gale currents directly from empty air.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "locrian-dissonance",
    "name": "Locrian Dissonance",
    "rank": 6,
    "alignments": [
      "Force",
      "Spatial",
      "Shadow"
    ],
    "description": "Noah Vines’s crowning Rank 6 Flawless Keystone Rune—uniting seven Flawless Rank 5 cataclysms into an unyielding dissonant symphony.",
    "effectSummary": "Regional city-block scale dissonant Domain unraveling magic, terrain, and resonance alike.",
    "domainTrait": "Soul-Imbued Keystone Domain: Radiates a soul-bound dissonant chord across an entire district.",
    "firstSeen": "Ch. 934"
  },
  {
    "canonicalKey": "cracked-horizon-ender",
    "name": "Cracked Horizon Ender",
    "rank": 6,
    "alignments": [
      "Spatial",
      "Earth",
      "Gale"
    ],
    "description": "Flawed Rank 6 rune harvested from the Star Serpent—Sunder it with Master Rune: Sunder to reclaim its 7 Rank 5 components!",
    "effectSummary": "Regional strained tectonic-spatial fracture across a city block.",
    "domainTrait": "Soul-Imbued Domain (Fractured): Bleeds efficiency along its cracked horizon seams.",
    "firstSeen": "Book 9 Ch. 90"
  },
  {
    "canonicalKey": "violet-transportation",
    "name": "Violet Transportation",
    "rank": 6,
    "alignments": [
      "Spatial",
      "Light"
    ],
    "description": "Regional-rank spatial transit woven directly through a soul-imbued Domain.",
    "effectSummary": "City-block scale instantaneous relocation and spatial anchoring.",
    "domainTrait": "Soul-Imbued Domain: Projects spatial anchors across an entire district.",
    "firstSeen": "Wiki Confirmed"
  },
  {
    "canonicalKey": "the-rising-moon",
    "name": "The Rising Moon",
    "rank": 6,
    "alignments": [
      "Light",
      "Shadow",
      "Order"
    ],
    "description": "Regional-rank lunar sovereign rune balancing silver tide and eclipse authority.",
    "effectSummary": "District-spanning silver Domain casting oppressive lunar gravity and stasis.",
    "domainTrait": "Soul-Imbued Domain: Imposes luminous calm and tidal drag across the region.",
    "firstSeen": "Wiki Confirmed"
  }
];
