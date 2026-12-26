# Lantern Market · The Book of Memories

A single-player Windows game in JavaFX. This edition uses the eight Lumenfall maps, recipes and objectives from the supplied browser game. Its perspective renderer, characters, cinematics, controls and simulation run in Java. The desktop edition has its own save slot. It does not import browser saves.

## Play

Open **build → Lantern Market → Lantern Market.exe**. Keep the executable, `app` and `runtime` together. The Windows build includes Java, JavaFX and the MySQL driver. It uses a locally installed MySQL Server when available. The first launch takes a few seconds to prepare a private database. The game also works offline with a recovery save.

The opening lasts 30 seconds. Press Esc to skip it. The pause menu lets you watch it again.

| Input | Action |
| --- | --- |
| WASD or arrows, Shift | Walk relative to the camera, sprint |
| Drag, or J / L and U / K | Turn and look up or down |
| V, C | Switch perspective, reset camera |
| E | Use the nearest object, enter the stall or hide in a shop |
| Click a slot, scroll, or press 1–8 | Select an item or choose a recipe, even if its slot is empty |
| Space, 1 / 2 | Fire forward outdoors, equip a crafted wand or bow |
| T | Drink one tea for up to 35 HP |
| H, M, P, F11 | Open guide, journey, pause, fullscreen |
| Click, or arrows and Enter | Select a menu action |
| Esc | Back or leave a building |

The gold arrow points to the next objective. Walk around obstacles. Red arrows warn of nearby shadows. An attack costs 20 HP. Lit lamps provide shelter and the third light clears the remaining shadows. You start each evening with one tea. Gather one leaf and one shard for the spark wand. The stronger sun bow takes one leaf, two berries and three shards.

**Inventory** uses eight numbered slots. The gold border marks your selection. Carried items also appear in the keeper’s hand. Selecting tea leaves it in the inventory until you press T.

| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Spark wand | Sun bow | Emberleaf | Moonberry | Glowshard | Tea | Jam | Charm |

**Inside buildings** you can walk, look around and change perspective just as you can outside. The chase and level timer stop while you are sheltered. Customers continue to visit your stall. Press E at the door or Esc to leave. Press P to pause indoors.

**Your stall** is the striped building at the south of the map. Go to its south entrance and press E. Walk up to a station to display the available actions.

| Station | Controls |
| --- | --- |
| Workplace | Select slot 1, 2, 6, 7 or 8 to see the recipe. Press E to craft, or R to unpack a product. Crafting spends carried ingredients before stored ones. |
| Storage chest | Select an ingredient with 3, 4 or 5. E stores the stack, R takes one back, and F stores all ingredients. |
| Counter | E serves the waiting customer for three glowcoins if you have the requested product. |
| Bookshelf | E opens the Book of Memories. Turn pages with the arrows or scroll. Esc closes the book. After waking the beacon, use up and down to choose an answer and Enter to submit it. |
| Northern shops | Walk to the seller and press E to make the displayed trade. On evening three, R delivers Nori’s order at her counter. |

**The mystery** spans eight evenings. Recover the two randomly placed pages in each area. The white rectangles on the map mark pages. The first evening requires three of each ingredient in storage. Later evenings introduce fireflies, Nori’s order, the river song, visiting customers, the Heartlight and the Dawn Beacon. Once the beacon is awake, return to the book to answer the final question. Replaying resets equipment and supplies. Pages, stars, coins and permanent upgrades carry over.

## Saving and MySQL

The default save folder is `%USERPROFILE%\.lantern-market`. The app looks for `mysqld.exe` under Program Files / MySQL. Set `LANTERN_MYSQLD` to an absolute executable path for a different install. It initializes its own data directory, uses a loopback-only port chosen at launch and shuts down its own server when the game closes. It leaves existing MySQL services and databases alone. Keep the private credentials and data folder on your computer. The initialization log is `mysql.log`.

The app writes one JSON snapshot to `lantern_market.keeper_save` using Connector/J. The snapshot includes exact positions, scattered objects, health, inventory, customers, equipment, book and campaign progress. A local `journey.json` recovery copy is written first. On launch, the newer revision wins. The HUD shows the storage status. If it says **Saved locally**, progress is in the recovery file. Close the game before backing up the save.

To use an existing server instead, provide all three environment variables before starting the game.

| Variable | Value |
| --- | --- |
| `LANTERN_JDBC_URL` | JDBC URL for a dedicated, existing database such as `jdbc:mysql://localhost:3306/lantern_market` |
| `LANTERN_DB_USER` | Dedicated account with CREATE, SELECT, INSERT and UPDATE on that schema |
| `LANTERN_DB_PASSWORD` | Password for the account |

Use a separate schema per player. Configured servers are never started or stopped by the game. A local save can sync to a newly configured database on launch.

## Development

Open `pom.xml` as a Maven project in IntelliJ. Select JDK 21 or later and run `market.Main`. Maven can also run `mvn javafx:run`. Windows packaging uses a full JDK with jpackage. `build.ps1` discovers Maven on PATH or in IntelliJ’s installation.

```powershell
mvn test
.\build.ps1 -IntegrationTests
```

The integration option adds an offscreen JavaFX render check and a real MySQL restart and restore test in a temporary directory. Unset the external JDBC settings for this test. Add `-Offline` if all Maven dependencies are already cached. Subsequent builds use a timestamped folder to preserve previous packages. The packaged launcher accepts `--check` to render a scene offscreen and check that the JDBC driver loads without opening your save.

The exported map data is checked in. Run `node export-worlds.mjs` only when refreshing it from the sibling browser sources. Neither Node nor a browser is needed at runtime.
