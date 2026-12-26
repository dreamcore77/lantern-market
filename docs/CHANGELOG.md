# Changelog

## 0.9.0 — Lumenfall in 3D (2026-12-14)

- Added a ground-level perspective camera with first- and third-person modes, keyboard and mouse look, and collision-aware follow distance.
- Rebuilt scenery and actors as 3D models across eight maps. Added a skyline, animated collectibles, lamp lighting, safe rings and directional shadow warnings.
- Adjusted walking and chase speed for street-level exploration. New expeditions wait for the first movement before starting the clock.
- Added camera persistence and a more precise order counter for Nori. Bundled Three.js r169 with its MIT license.


## 0.8.0 — Shelter in the light (2026-11-08)

- Lit lamps create visible safe circles. Shadows route around them and retreat from newly lit areas; only lighting every lamp banishes the monsters.
- Contact outside lamplight kills the Keeper and opens Game Over. Restart resets the current expedition while preserving earned campaign rewards and upgrades. Death persists across reloads.
- Added Chapter 4 with The Forgotten Orchard and Dawn at the Watchtower: new layouts, five orchard fireflies, three charm-powered signal stations and the Dawn Beacon ending.
- Expanded Journey to eight levels and 24 stars. Existing six-level saves migrate; former festival completion unlocks the Orchard, and completed old expeditions stay safe.
- Retained the compact inventory, question-mark guide and fullscreen controls. Updated English and Russian guides and automated coverage.

## 0.7.0 — Small shadows & fullscreen (2026-11-08)

- Reduced the inventory overlay to at most 252 pixels wide, with icons no larger than 14 pixels and a six-pixel bottom inset. Hidden capacity labels remain available through inventory focus/hover information.
- Added native fullscreen with an expanded-window fallback, an Exit control, input reset and support for help/crafting/results dialogs within fullscreen.
- Added two or three shadow monsters per level. They pursue the Keeper around obstacles using a shared BFS distance field and collision-resolved movement.
- Successfully lighting any lamp dissolves all shadows for the current expedition; unsuccessful interactions preserve them. Replays restore the encounter.
- Saved shadow positions while keeping compatibility with older saves. Pausing freezes pursuit, and existing lit/completed saves stay clear of shadows.
- Added pursuit, banishment, pause, failed-lamp and save tests, plus native fullscreen, crafting, fallback and worktable visibility checks.

## 0.6.2 — Inventory placement fix (2026-11-08)

- Moved the inventory bar from the strip below the map into an overlay inside the canvas, centered 10 pixels above its bottom edge.
- Reduced the bar to at most 370 pixels wide and icons to at most 20 × 20 pixels. Icons are explicitly sized and centered within their square slots.
- Moved interaction prompts above the inventory, and kept the pause overlay above both.
- Updated responsive browser checks to verify canvas containment, bottom anchoring, square cells, icon size/centering and prompt separation.
- Updated the stylesheet URL so the revised layout is fetched after upgrading. Existing saves and item counts are unchanged.

## 0.6.1 — Level guide & inventory bar (2026-11-08)

- Moved detailed level instructions and objective hints into the current-level guide, opened by the circular question-mark button beside the canvas clock. The game pauses while it is open.
- Replaced the sidebar item list with nine square, beveled inventory slots docked at the bottom of the game frame. Original pixel icons cover ingredients, crafted goods, fireflies, memories and coins.
- Added live stack counts, dimmed empty slots, hover/focus names, keyboard inventory focus and a brief pickup highlight that respects reduced-motion preferences.
- Kept stored ingredients in a compact stall panel and retained a compact objective checklist.
- Sized the desktop layout to keep the map and inventory together in laptop viewports.
- Preserved the six-level campaign, inventory capacities and existing save format.
- Extended browser coverage for the level guide, stack counts, deposits, crafting, collectible slots, keyboard focus and responsive layouts.

## 0.6.0 — Small Lights Adventure (2026-11-08)

Expands The Gathering into a six-level campaign across three chapters.

- Added a welcome screen, story introductions, chapter selection, unlocking, replay confirmation, level results and a complete Heartlight ending.
- Added garden, courtyard, river, market and festival variants, each with its own objectives and palette.
- Added moving fireflies, two optional memories in every level, Piko, river rain and finale effects.
- Added a worktable with three recipes, a separate product tray, shared bag/storage crafting inputs and reversible unpacking.
- Added a retryable three-stone sequence puzzle.
- Added visitor finite-state machines, changing orders, patience and consecutive-service feedback.
- Added sprinting with rechargeable energy.
- Added three optional stars per level, glowcoin rewards and three permanent upgrades. Reward accounting prevents duplicate completion payouts.
- Added validated browser saves, autosave, refresh continuation and graceful recovery from unavailable storage or malformed data.
- Kept the existing collision/movement/inventory foundation and its regression tests.
- Added campaign-wide navigation, resource conservation, crafting, market, progression and save tests, plus new browser scenarios.

Customer routes are predetermined. A*, utility-based customer choice and an adaptive event director remain outside this release.

## 0.4.0 — The Gathering (2026-11-08)

Completed the browser roadmap Weeks 3–4: a 1120 × 720 market square, solid scenery, three lanterns, 12 resources of three types, a nine-unit inventory, stall storage, renderer refactor, journal, minimap, audio, pause, help, restart and testing. That version had no persistent save data.
