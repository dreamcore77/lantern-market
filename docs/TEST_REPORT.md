# Verification report — Lantern Market 0.8.0

Date: 2026-11-08. Scope: four chapters, eight levels, lethal shadow encounters, lamp shelters, Game Over/restart, compact inventory and fullscreen.

## Results

| Check group                                | Result             | Method                                                                                                             |
| ------------------------------------------ | ------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Game logic                                 | **41/41 passed**   | Node built-in runner: 19 foundation tests and 22 adventure tests.                                                  |
| Browser integration                        | **35/35 passed**   | Playwright with headless Chromium on Linux.                                                                        |
| Browser exceptions / failed HTTP resources | **0 / 0**          | Captured during integration scenarios.                                                                             |
| Eight quest paths                          | **Passed**         | Real collision-resolved movement, gathering, crafting, service and interactions; encounters isolated.              |
| Live survival route                        | **Passed**         | First-level completion with pursuit enabled, real lamp interactions and resource collection.                       |
| Map reachability                           | **Passed**         | Walkable approaches to every objective and resource across all eight layouts.                                      |
| Responsive widths                          | **Passed**         | 1440, 1024, 768 and 390 px without horizontal document overflow.                                                   |
| Visual review                              | **Passed**         | Orchard safe circles, Watchtower signals, Game Over and new ending; compact inventory remains below the worktable. |
| Python launcher                            | **Syntax checked** | Python AST parsing; Windows launcher not executed on Windows.                                                      |

## Logic coverage

The foundation tests cover frame-rate-independent movement, normalized diagonals, WASD/arrow equivalence, collision boundaries and sliding, wall-tunneling prevention, interaction distance and line of sight, lantern idempotence, inventory capacity and validation, collection/deposit conservation, pause/reset and a first-level traversal.

Adventure tests verify reachable maps, atomic crafting, reversible unpacking, rune recovery, resource regrowth, sprint stamina, progression locks, upgrades, idempotent rewards, customer states and service quotas, explicit finale actions, save restoration and invalid/unavailable storage handling.

All eight quest paths complete with actual gathering and crafting, including the three new signal stations and Dawn Beacon. This test disables encounters to isolate resource sufficiency and objective reachability; it is not an uninterrupted eight-level survival playthrough. Separate tests exercise live pursuit:

- Shadows navigate around scenery and kill an unprotected stationary Keeper in each of the eight levels.
- A real first lamp creates shelter without deleting monsters. The Keeper stays alive inside it while a monster placed in the newly lit area retreats.
- Pause freezes pursuit. Partial lighting and monster positions survive reload; only the last lamp clears monsters, and replay respawns them.
- A failed festival lighting attempt leaves monsters active; one successful charm-powered lamp creates only one refuge.
- Death blocks gameplay, crafting and upgrades, persists through saves, and requires restarting the current level. Restart resets supplies while retaining earned rewards.
- Six-level saves gain two star slots and unlock the Orchard after festival completion. Completed old expeditions remain safe.
- A first-level route survives with pursuit enabled, lights every lamp, gathers resources and completes the level.

Monster navigation uses a shared BFS distance field and collision-resolved movement, with light exclusion and an escape field for newly illuminated areas. Player movement is direct; customer routes remain fixed. A* is not claimed.

## Browser coverage

The 35 checks exercise welcome/story screens, real keyboard movement and sprinting, E interactions, reload persistence, pause/help, chapter selection, fireflies, crafting/unpacking, Nori's delivery, rune recovery, market service/reload, upgrades, festival fuel and Heartlight completion, replay, sound/inventory focus/debug controls, blocked/corrupted storage, responsive layouts and resource loading.

Monster-specific checks verify that one lamp leaves monsters active, the final lamp clears them, and Game Over cannot be dismissed with Escape or E. Reload preserves death; Restart returns to the same level with fresh supplies and the same campaign profile. Orchard lamps clear its encounter. Watchtower signals consume three charms, unlock the final lantern, and require a separate Dawn Beacon action for the new ending.

All eight question-mark guides show the correct objectives. Inventory counts update after collecting, storing, crafting, unpacking, service and rewards. At each viewport width, the nine square cells remain inside the canvas, centered six pixels above its bottom edge; icons stay centered and no larger than 14 pixels. The bar is at most 252 pixels wide and remains below the worktable and its label.

Native fullscreen entry/exit, help and crafting work in Chromium. A context with fullscreen disabled verifies the expanded-window fallback and Escape restoration.

Browser scenarios use controlled positions and selected state fixtures to isolate behavior. Responsive layout checks disable encounters; Watchtower UI checks provide crafted charms as a fixture. Resource gathering and production are covered separately by the quest-path logic test.

## Checks on the player's computer

1. Extract the full ZIP and start START_GAME.bat with Python 3 installed.
2. Keep the same browser and local address/port when continuing an existing save.
3. Light one lamp: monsters should remain outside its golden shelter. Light every lamp: they should dissolve.
4. Let a monster catch the Keeper in darkness, then restart from Game Over.
5. Open the question-mark guide, crafting and fullscreen; check keyboard focus and sound volume.
6. Complete the Orchard and restore the Watchtower signals to reach the Dawn Beacon ending.

## Limits

The Windows launcher and the user's hardware were not executed in this Linux environment. Firefox and Safari were not separately tested. This remains a desktop keyboard game without touch movement. Full survival balance across all eight levels needs human playtesting; automated quest completion and encounter checks cover separate concerns. Saves are local to the exact browser origin. A*, utility scoring, adaptive events and online AI services are outside this release.
