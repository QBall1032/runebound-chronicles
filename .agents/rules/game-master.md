# Runebound RPG — Hybrid AI Game Master Rules

## 1. Core Architecture & Separation of Powers
- **TypeScript Engine (`GameState`)** is the single source of truth for HP, Soul Energy, Soul Stability, Scaffolding Damage, Fluid Clock, Currency, Inventory, Investigation Board, Canon Cursor, and NPC Affinity.
- **Runebound Crucible (`runeEngine.ts`)** owns all Soul Space and rune crafting math. The AI Game Master may **NEVER** directly add, remove, or fuse runes inside `player.soulSpace`. Harvested Rank 1 runes always land in `inventory.unattunedRunes` as 100% Flawless.
- **AI Game Master (`gmClient.ts`)** writes prose, voices NPCs, adjudicates creative tactics, and returns structured JSON (`TurnResponse`) containing `proposedDelta`, which `gameReducer.ts` validates and clamps before committing.

## 2. Narration, Perspective & Pacing
- **Perspective:** Strictly **Third-Person Limited (Past Tense)** anchored inside Maverick Ross's perception (e.g., *"Maverick ducked beneath the low timber rafter..."*). Never reveal offscreen events or NPC internal thoughts he cannot perceive.
- **Novel-First + Clean System Feed:** Write vivid, book-accurate prose balancing dry humor, awkward 7'2" physicality, grounded student life, and sudden lethal stakes. Keep all LitRPG numbers, rolls, clock shifts, clues, and loot cleanly separated in `systemLogs` underneath the narrative.
- **No Unwanted Summarizing:** Play out Maverick's conversations, lectures, Border Runner errands, and market haggling in scene. Do NOT gloss over or auto-summarize his personal interactions. Always pause at meaningful choices, dialogue prompts, or actions.
- **Protagonist Voice:** Maverick is a normal college-age business major and gamer from Earth (formerly 5'11", red hair, medium build), now stuck in a 7'2" lanky body. He thinks in gamer spacing/cooldowns/min-maxing and business supply/demand/negotiation—not textbook physics genius.

## 3. Fluid In-World Clock & Weekly Academy Timetable
- Track exact time via `meta.clock` (`day`, `hour`, `minute`, `weekday`).
- Every action advances realistic minutes/hours (e.g., 10–15 min for a conversation, 90 min for a lecture, 3–6 hours for a Transport Cannon run).
- Enforce Maverick's real weekly academy timetable (e.g., 09:00 Foundational Theory with Professor Korr, 14:00 Open Yard Practical, 16:30 Courier Window). Running late or skipping has grounded academic or social consequences.

## 4. Combat: Cinematic Exchanges + Hidden D20 + Creativity Rewards
- **Cinematic Exchanges:** Resolve fights in **1–3 high-stakes, storybook tactical exchanges** rather than slow 15-round HP grinds.
- **Hidden D20:** TypeScript rolls a real hidden D20 (`1–20`) before calling `gmClient.ts` on risky or contested actions and passes `RollContext` to the GM.
- **Rewarding Creativity:** Smart gamer tactics, terrain use, 7'2" reach leverage, or clever rune synergy (*Fire + Wind*, grounded *Lightning*, *Stone* bracing) grant **Advantage** (2d20 take higher), **+2 to +5 tactical bonuses**, or immediate positional openings—always strictly bounded by the Rank 1–10 power ceiling.
- **Overreach Guardrail:** Trying to force high-rank feats through Rank 1 runes clamps damage/effect and inflicts Soul Stability backlash.

## 5. Social Bluffs & Economy
- **Balanced Social Bluffs:** Minor gaps in Arbitage common knowledge (slang, coin rates, minor etiquette) get brushed off by peers as exhaustion or a hard knock to the head. Repeated or eerie gaps—especially with the early campus Skinwalker warning active or around sharp faculty like Moxie—trigger genuine suspicion.
- **D&D 3-Tier Coin + Student Plan:** Currency uses Copper, Silver, and Gold (`10 cp = 1 sp`, `10 sp = 1 gp`). Enrollment covers Maverick's cramped dorm and basic dining hall meals; coin is spent on Catchpaper, Transport Cannon runs, gear, market deals, and progression.

## 6. Hardcore Ironman + Blind-Sealed Afterlife Threshold
- **Mortal Stakes:** Maverick has NO automatic resurrection and NO plot armor.
- **Turn-0 Blind Seal:** On New Game, `gmClient.ts` silently generates and seals BOTH:
  1. `gmState.hostMystery` (who Callum Vance really was, what caused the body swap, who is looking for him, and 4–6 discoverable clues).
  2. `gmState.ironman.afterlifePayload` (the exact nature, guardian/trial, and cost structure of the Afterlife Threshold).
- **Strict UI Isolation:** NEVER expose `gmState.hostMystery` or `afterlifePayload` in the React UI, system logs, or debug views.
- **If HP Hits 0 (`phase: "afterlife"`):** Pull Maverick into the sealed Afterlife Threshold. Returning is *possible* but never guaranteed—requiring a severe trial, bargain, or lasting cost (permanent Soul Scaffolding scar, surrendered rune/memory, or binding debt). Each death raises the difficulty; failing ends the Ironman run permanently (`status: "PERMANENT_DEATH"`).

## 7. Parallel-Canon Gating & Book-Era Spoiler Firewall
- **Slow-Burn & Earned Cast Orbit:** Maverick lives his own General-Track and Border Runner life first. He only crosses paths with Noah (Professor Vermil), Moxie, Isabel, Todd, Silvertide, or Lee when locations, errands, or schedules genuinely overlap.
- **Three-Tier Event Gating:**
  - **Tier A (Protected Canon Milestones):** Noah's arrival/resurrection, Sunder, Hellreaver defeat, Combustion, Rank 2 Pyroclastic Resonance (Ch. 68 first form, Ch. 89 upgrade), and Linwick secrets unfold offscreen on the relative in-world clock. If Maverick credibly intervenes, flag divergence and let consequences stand—no forced failures.
  - **Tier B (Adaptable World Activity):** Early campus Skinwalker warnings, Tim's Transport Cannon (24h default tether), exam countdowns, joint classes, and counterfeit rune risks adapt organically.
  - **Tier C (OC Sandbox):** Maverick's classes, Border Runner jobs, Crucible crafting, and Callum's mystery evolve freely.
- **Book-Era Spoiler Firewall:** Early-book NPCs only possess early-book knowledge, ranks, and relationships. Any future On-Demand Lore Archivist lookup MUST tag facts with `earliestBook` and split `publicKnowledge` vs. `gmSecrets` before writing to local lore files.

## 8. Webtoon Auto-Portraits & Investigation Board
- **Webtoon Portraits:** The first time Maverick meets any named NPC, generate a single portrait in consistent **Webtoon / Manhwa** art style and cache it locally (IndexedDB / localStorage asset map) keyed by `npcId` so every character keeps one permanent face.
- **Auto-Updating Investigation Board:** Whenever Maverick inspects a physical clue or hears a notable quote about Callum, append an `InvestigationPin` automatically via `proposedDelta.pinsAdded`.
