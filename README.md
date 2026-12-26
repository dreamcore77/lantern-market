# Lantern Market

## Reproduce the report

Open [Appendix A study materials](study/) for the analysis scripts, recorded results, measured Git snapshot, JavaFX captures and editable LaTeX report. Download the whole repository or use the submission ZIP. Both contain a `study` folder. To verify the archived measurements with Python 3.12, start at the repository root and run

```sh
cd study
python audit.py source/evidence
python analyse.py source/evidence
python geometry.py source/evidence
python extra.py source/evidence
```

The [study guide](study/README.md) explains how to rerun the Java experiments and rebuild the PDF.

## The Book of Memories · JavaFX desktop game

The [desktop project](desktop/) contains the game, map data and JUnit experiments described in the report. See the [desktop guide](desktop/README.md) for controls, saving and Windows packaging.

With JDK 21 or later and Maven installed, run these commands from the repository root.

```sh
cd desktop
mvn test
mvn javafx:run
```

To reproduce the pathfinding experiments, run `mvn test "-Dstudy=true"` in `desktop/`. The tests write their CSV files to `desktop/target/`.

## Lantern Market 3D — Small Lights Adventure · Browser game

**Version 0.9.0 · Four chapters · Eight playable levels**

A cozy browser adventure built on the earlier Weeks 3–4 project. Explore different corners of Lumenfall, catch fireflies, craft gifts, solve a memory-stone puzzle, serve visitors, and carry the light beyond the festival to the Dawn Beacon. The clock offers an optional star; monsters can end your run if they catch you outside lamplight.

## Explore at street level

The camera follows the Keeper through a 3D village. **Drag the scene to look around**, or double-click to let the mouse turn the camera continuously. Esc releases the pointer. **V** switches between the Keeper’s eyes and a view from behind. A new evening waits for your first step before the chase begins. A resumed expedition continues from its saved time.

Look toward the gold arrow and walk forward with **W**. The arrow shows the direct bearing to the next objective, so you may have to walk around obstacles. The red arrow warns about the nearest approaching shadow, including one behind you. Watch for the green shelter indicator when you step inside a golden ring. The small side map shows the camera direction and the shadows in red.

## Start playing

1. Extract the **whole ZIP** into a new folder.
2. Open the inner `lantern-market` folder.
3. On Windows, double-click **START_GAME.bat**. Python 3 is required.
4. Keep the server window open while you play. Use a desktop browser with WebGL 2 and graphics acceleration, such as Chrome or Edge.

Or open the folder in VS Code and run:

```bash
python start_game.py
```

Use `py start_game.py` on Windows or `python3 start_game.py` on macOS/Linux if needed. VS Code Live Server also works. Do not open `index.html` directly: JavaScript modules need a local HTTP server. No npm packages, accounts, paid assets or online services are required to play.

The launcher prints the browser address. **Use the same browser and address/port to continue a saved adventure.** Close old server windows before relaunching so the launcher can reuse the same port. If it selects a different port because another server is still open, that address has separate browser storage.

## Eight evenings in Lumenfall

| Chapter                       | Level                       | What you do                                                                                                        |
| ----------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| 1 · A Spark Returns           | 1 · The Gathering           | Restore three lanterns, discover the three ingredients, and store three of each at your stall.                     |
| 1 · A Spark Returns           | 2 · The Firefly Garden      | Explore a garden layout, catch five drifting fireflies, and restore its three lights.                              |
| 2 · Returning Voices          | 3 · A Cup for Nori          | Gather regrowing ingredients, craft two teas and one jam, and deliver them to Nori, and light all three lanterns.  |
| 2 · Returning Voices          | 4 · The River of Echoes     | Touch the stones in LEAF → MOON → STAR order, catch three fireflies and restore three lanterns.                    |
| 3 · The Small Lights Festival | 5 · The Night Market        | Craft goods and serve six visitors whose requests change over time, and light all three lanterns.                  |
| 3 · The Small Lights Festival | 6 · A Thousand Small Lights | Use crafted charms to light three lanterns, catch five fireflies, serve four visitors, then awaken the Heartlight. |
| 4 · Beyond the Lamplight      | 7 · The Forgotten Orchard   | Restore three lanterns and catch five fireflies among the old orchard hedges.                                      |
| 4 · Beyond the Lamplight      | 8 · Dawn at the Watchtower  | Craft three charms to restore three signal stations, unlock the final lantern, then awaken the Dawn Beacon.        |

Finish a level to unlock the next. The Journey menu shows unlocked levels, best stars and chapters. Replaying a level asks before replacing the current expedition. Earned stars, coins and upgrades are retained; travel supplies and level objectives start fresh.

## A quieter game screen

Click the circular **?** beside the level clock to open the current level's instructions, objective details and controls. The guide pauses the game; close it with **Esc** or **Back to the evening**. The sidebar keeps only a compact checklist and progress counts.

A compact nine-slot inventory bar sits inside the canvas, centered 6 pixels above its bottom edge. The bar is at most 252 pixels wide, and its icons are at most 14 × 14 pixels so the worktable stays visible. Each small icon is centered within its square, and interaction prompts appear above the bar. Its original pixel icons show Emberleaf, Moonberry, Glowshard, tea, jam, charms, fireflies, memories and glowcoins. Matching items stack in one square, with the amount in its corner. Empty slots are dimmed. Hover or keyboard-focus a slot to read its name; press **I** to focus the bar.

The slots display quantities, not nine individual storage spaces or selectable equipment. Ingredient capacity is still 9 units, or 15 with the upgrade, and crafted goods retain their separate 12-unit capacity. Depositing moves ingredients out of the bar into **At your stall**. Fireflies and memories count this level's discoveries; coins persist across the campaign.

Existing eight-level saves remain compatible. Older six-level saves migrate automatically when you use the same browser and local address/port. Finishing the former last level unlocks the Orchard. Already completed expeditions remain safe; unfinished expeditions now follow the new monster rules.

## Fullscreen and shadow monsters

Use **Fullscreen** beside the level clock to expand the game canvas. The inventory, help button, crafting dialogs and results remain available. Use **Exit** or the browser's **Esc** behavior to return. If native fullscreen is unavailable or rejected, the same button expands the game within the browser window; **Esc** closes that expanded view. Changing views preserves your current level and supplies.

Two shadows appear in the first two levels; three appear in later levels. They pursue the Keeper along walkable routes around scenery. **Lit lamps create golden safe circles that monsters avoid.** A monster caught inside a newly lit circle retreats. The Keeper is protected while inside the circle. Lighting one lamp does not remove the monsters: **light all three lamps to make every monster disappear** for the rest of that expedition.

**If a monster catches the Keeper in the dark, the Keeper dies and Game Over appears.** Restart the current level from the beginning: its supplies, lamps and objectives reset, while earned stars, coins and permanent upgrades stay. Reloading the page preserves Game Over; it does not revive the Keeper. Pausing or opening menus freezes pursuit. Monsters return when a level is restarted or replayed.

Festival lanterns require a Lantern Charm. At the Watchtower, charms repair signal stations; repairing all three unlocks the River Lantern. An unsuccessful interaction does not create light or remove monsters.

## Controls

| Control                 | Action                                                          |
| ----------------------- | --------------------------------------------------------------- |
| WASD / arrows           | Move relative to the camera                                     |
| Mouse drag              | Look around                                                     |
| Double-click the scene  | Capture the mouse for continuous looking. Press Esc to release. |
| J / L                   | Turn left or right                                              |
| U / K                   | Look up or down                                                 |
| V                       | Switch first and third person                                   |
| C                       | Recenter behind your last direction of travel                   |
| Hold Shift while moving | Sprint; release to recover energy                               |
| E                       | Interact with the nearest eligible object or visitor            |
| Esc                     | Pause, resume or close a panel                                  |
| I                       | Focus the inventory bar                                         |
| F3                      | Show 3D obstacle outlines                                       |
| Journey                 | View chapters and replay unlocked levels                        |
| Upgrades                | Buy permanent Keeper upgrades                                   |
| Sound off/on            | Toggle optional synthesized action chimes                       |

Use a desktop keyboard. The interface adapts to narrow screens, but touch movement is not implemented. Physical key codes allow WASD/E controls to work with different keyboard language layouts.

## Ingredients, storage and crafting

The ingredient satchel holds **9 units**, or **15** after its upgrade. It tracks Emberleaf, Moonberry and Glowshard. Press E at the front of the stall to store all carried ingredients. Crafting uses **both your satchel and your stall supplies**.

Look for the bottles and open recipe book beside the striped stall. The worktable appears in levels 3, 5, 6 and 8. Approach it and press E to open its recipes:

| Product       | Ingredients               |
| ------------- | ------------------------- |
| Moonberry Tea | 2 Emberleaf + 1 Moonberry |
| Starlit Jam   | 2 Moonberry + 1 Emberleaf |
| Lantern Charm | 2 Glowshard + 1 Emberleaf |

Crafted products use a separate tray with **12 spaces**. At the worktable, **Unpack one** returns that product's original ingredients to stall storage. This lets you recover from crafting the wrong goods or filling the tray. Failed recipes consume nothing.

Gathering resources regrow in levels 3, 5, 6 and 8. Resources in the other levels are finite for that expedition. A full bag never destroys a pickup. Fireflies and memories do not use bag space.

## Visitors and the festival

Visitors walk in, wait for a specific product and walk away after service. Look above waiting visitors for their requests. The orders board also shows their names. Bring a matching product and press E nearby. One successful interaction consumes one product and counts one visitor.

If patience runs out, the visitor tries a different request. No progress is deleted, and the level does not fail. Consecutive service within 18 seconds produces a friendly combo message. Customer movement follows fixed, verified routes; this version does not claim A\* pathfinding or utility-based order selection.

Level 6 needs **one Lantern Charm per lantern**, in addition to crafted goods for visitors. After the three journal goals are complete, visit the **Heartlight near the fountain** and press E to finish the festival and unlock Chapter 4.

In level 8, light the two available lamps for shelter, craft three Lantern Charms and use one at each signal station. Repairing all three unlocks the River Lantern. Light it to banish the monsters, then press E at the **Dawn Beacon** near the fountain for the new ending.

## Secrets, stars and upgrades

Two small paper memories are hidden in every level. Collect them with E to read a piece of Lumenfall's story. Piko, the little lantern spirit, appears in the garden and accompanies the Keeper after that level is completed.

Each level offers three stars, for **24 stars** across the campaign:

- Complete its main objectives.
- Find both memories. You may keep exploring after completion to earn this star.
- Complete the main objectives within the displayed bonus pace.

You can take as long as you need; the optional pace does not block progress. Game time pauses in menus and while paused. A first completion grants **20 glowcoins + 5 per star**. An improved star rating grants only the difference. Opening results again or repeating the same rating does not duplicate rewards.

| Upgrade         | Cost | Effect                                       |
| --------------- | ---: | -------------------------------------------- |
| Room for wonder |   25 | Ingredient capacity increases from 9 to 15.  |
| Wandering boots |   30 | Walking and sprinting are 20% faster.        |
| Firefly lens    |   35 | Interaction range increases by about 0.64 m. |

## Saved progress

The game automatically saves after actions, purchases and transitions, every four seconds of active play, and when the page is hidden or closed when the browser delivers that event. The save contains the current level, position, items, lanterns, inventory, recipes, puzzle progress, visitors, shadow positions, death state, completed objectives, stars, coins and upgrades.

Saves use this browser's `localStorage`. They are **not cloud saves**, do not transfer between browsers/devices, and depend on the exact site address including port. Clearing site data removes them. If storage is blocked or full, the game continues and displays **Saving unavailable**. Malformed or unsupported save data falls back to a fresh adventure instead of crashing.

The save includes camera heading, vertical angle and view mode. New levels start in third person. The camera moves inward near solid obstacles and temporarily hides the Keeper if there is too little space behind them.

## Files and learning material

| Path                                              | Responsibility                                                                  |
| ------------------------------------------------- | ------------------------------------------------------------------------------- |
| `js/main.js`                                      | Connects game, input, rendering, screens and autosave.                          |
| `js/adventure/Adventure.js`                       | Campaign progression, level objectives, actions and state snapshots.            |
| `js/adventure/content.js`                         | Eight level definitions, recipes, upgrades and story text.                      |
| `js/adventure/worlds.js`                          | Level layouts and interactive objects.                                          |
| `js/adventure/Crafting.js`                        | Atomic crafting and reversible unpacking.                                       |
| `js/adventure/Market.js`                          | Visitor entering → waiting → leaving state machine.                             |
| `js/adventure/Shadows.js`                         | Shared BFS distance field, obstacle-aware pursuit, spawning and banishment.     |
| `js/adventure/Fullscreen.js`                      | Native fullscreen, window fallback and dialog/focus handling.                   |
| `js/adventure/InventoryHotbar.js`                 | Square inventory slots, original pixel icons and live stack counts.             |
| `js/adventure/SaveSystem.js`                      | Versioned save validation and graceful storage failure.                         |
| `js/adventure/AdventureInterface.js`              | HUD, Journey, recipes, upgrades and story screens.                              |
| `js/three/WorldRenderer.js`                       | Perspective camera, WebGL drawing, wayfinding, minimap and danger cues.         |
| `js/three/Camera.js`                              | Mouse and keyboard look, camera clearance and bearings.                         |
| `js/three/Village.js`, `Actors.js`, `Kit.js`      | Procedural village, characters, environmental lighting, geometry and materials. |
| `js/core/`, `entities/`, `systems/`, `rendering/` | Reused movement, inventory, collision and drawing foundations.                  |
| `docs/ADVENTURE_GUIDE_RU.md`                      | Russian playing guide and explanation of the new systems.                       |
| `docs/WEEKS_3_4_RU.md`                            | Archived explanation of the previous foundation checkpoint.                     |
| `docs/TEST_REPORT.md`                             | Validation results and remaining manual checks.                                 |

This update advances beyond Weeks 3–4 at the user's request. It does not mean every requirement in the original 16-week academic plan has been completed. Customer A\*, utility scoring, an adaptive event director and the final course presentation remain separate work.

## Developer checks

Node.js 18+ is needed for tests, not for playing:

```bash
node --test tests/*.test.js
```

Optional real-browser checks:

```bash
npm install --no-save playwright
npx playwright install chromium
node tests/browser-smoke.mjs
```

The browser test starts its own local server. `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE` can select preinstalled QA tools. No test dependencies are included in the release ZIP.

The game ships with Three.js r169 (MIT, see `js/vendor/THREE-LICENSE.txt`). WebGL 2 draws the world and a separate 2D canvas draws the minimap. The adventure plane uses 22 simulation units per metre. World x and y become 3D x and z, with height on the vertical y axis. Characters walk on the ground and the original rectangular collision system handles their footprints. The houses are exterior scenery. Chimes are synthesized locally and the game downloads no external assets.
