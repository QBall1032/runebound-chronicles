# Runebound Crucible — Rune System & Progression Rules

## 1. Core Rune Invariants
- **Rank 1 Flawless Rule:** Every Rank 1 base rune (starting loadout, monster harvest, Catchpaper trade, or Compendium entry) is inherently **100% Flawless** (`perfection: 100`, `badge: "Flawless"`). Never generate sub-100% perfection on Rank 1 runes.
- **No Keystone at Rank 1:** Rank 1 mages do not have a Keystone Rune. All Rank 1 runes have `isKeystone: false`, and `player.keystoneRuneId` MUST be `null` at Rank 1. Remove any manual "Crown as Keystone" button at Rank 1.
- **Automatic Keystone Assignment (Rank 2+):** The **first Rank 2 rune** forged via a 7-rune ascension is automatically stamped `isKeystone: true` and saved to `player.keystoneRuneId`.
- **Keystone Inheritance:** Any Rank 3+ ascension that includes the current Keystone Rune automatically transfers `isKeystone: true` to the newly ascended rune.
- **Domain Milestone:** Reaching **Rank 4+** with a Keystone Rune (at >= 80% perfection) unlocks Domain progression.

## 2. Soul Space & Crucible Ring Mechanics
- **Strict 7-Rune Highest-Rank Cap:** `player.soulSpace` can hold at most **7 runes of `player.highestSoulRank`**.
- **7 Equal-Slot Crucible Ring (No Core Rune):** The Crucible workbench uses 7 equal slots arranged in a heptagonal ring around a glowing convergence nexus. There is NO central core slot; all 7 slots carry equal weight.
- **Compound Fusion vs. Rank Ascension:**
  - Loading **2–6 runes** performs a **Compound Fusion** (output rank = max input rank).
  - Loading **all 7 runes** of the same rank performs a **Rank Ascension** (output rank = input rank + 1).
- **Soul Space Consumption:** When a 7-rune ascension completes from Soul Space runes, all 7 input runes are consumed, `highestSoulRank` increments by 1, and the new rune occupies `1 / 7` slots of the new rank.
- **Splitting & Scaffolding:** Crafted Rank 2+ runes retain their `components` lineage and can be split back down, though ripping runes out of Soul Space or forced extraction causes real Soul Scaffolding damage.

## 3. Synergy & 100% Flawless Synthesis (Rank 2+)
- **100% Flawless Eligibility:** Both the AI Intent synthesizer and offline fallback can award **100% Flawless** on Rank 2+ creations when:
  1. Input runes have tight alignment synergy (<= 3 unique alignments).
  2. There is no opposing primordial clash (e.g., Order vs. Chaos).
  3. The player's typed **Intent & Conceptual Focus** is sharp, grounded, and coherent with the Rank tier.
- **Live Synergy Feedback:** Display real-time synergy status in the Crucible bar (e.g., `100% Flawless Synergy`, `4+ Alignments — Mild Friction`, or `Order/Chaos Clash`).

## 4. Rank 1–10 Power Ceiling & Overreach Guardrail
Every rune's Rank strictly caps its magnitude. Both Crucible crafting and combat adjudication must enforce this table:
- **Rank 1 (Foundational):** Personal-scale elemental/conceptual effects (sparks, gusts, micro-arcs, loose stone, melee enhancement).
- **Rank 2 (Tactical):** Focused squad/skirmish threats (flame lances, shock-steps, reinforced barriers, localized traps).
- **Rank 3 (Elite):** Battlefield-shaping attacks, sustained high-impact constructs, multi-target control.
- **Rank 4 (Domain):** Personal Domain projection anchored by the Keystone Rune.
- **Ranks 5–6 (Regional / Grand):** City-block to regional devastation and deep conceptual law manipulation.
- **Rank 7 (Mythic):** Continent-level anomalies and sovereign conceptual authority.
- **Ranks 8–10 (Planetary / Stellar / Cosmic):** Supernovas, star-forging, planetary/cosmic rewriting.

**Overreach Penalty:** Attempting a high-rank feat (e.g., a supernova or city-level blast) with a Rank 1–3 rune fractures the matrix in crafting (low perfection + warning note) or triggers **Overreach** in combat (clamped output + Soul Stability backlash).

## 5. Procedural SVG Rune Glyphs
- Render every rune dynamically as a geometric SVG glyph derived from its alignment palette, rank complexity (R1 clean polygons up through R4+ starbursts), perfection score (crisp lines vs. fractured cracks), golden Keystone halo (Rank 2+ Keystone only), and radiant diamond accents for 100% Flawless Rank 2+ runes.
