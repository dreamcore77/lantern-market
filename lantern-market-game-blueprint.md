# Lantern Market — Browser Game and AI Programming Blueprint

**Working title:** Lantern Market  
**Course:** 16-week AI programming project  
**Platform:** Desktop web browser  
**Technology:** HTML, CSS, and vanilla JavaScript  
**Graphics:** JavaScript-drawn HTML5 Canvas graphics  
**Visual direction:** Stylized top-down 2D with a gentle 2.5D illusion  
**Mode:** Single-player  
**Final target:** A polished 20–40 minute vertical slice that runs from a web page

## Project decision

Lantern Market can be built as a browser game. The class version will not use Unity, C#, Three.js, or a large game engine. The world, characters, lighting, particles, and interface will be created with browser technology.

During development, the project will use several small files instead of one extremely large HTML file. This is easier to understand, test, and present professionally:

- `index.html` provides the page and canvas.
- CSS controls menus and interface styling.
- JavaScript modules control graphics, gameplay, and AI.
- The finished project can be hosted as a website or packaged into a single folder.

If the course specifically requires one `.html` submission, the finished scripts and styles can be combined into one HTML file during Week 15. They should remain separated while learning and debugging.

## One-sentence pitch

Run a magical night market that restores a sleeping city: gather simple ingredients, craft useful goods, serve AI-controlled visitors, and relight the memories of Lantern Square.

## Player promise

Each play session should provide comfort, planning, and small moments of lively market chaos. Mistakes reduce rewards but never delete progress. The player should understand why customers make their decisions.

## Core gameplay loop

1. Explore Lantern Square before sunset.
2. Collect ingredients and activate memory lanterns.
3. Craft a small selection of products.
4. Open the stall for a timed market shift.
5. Serve customers whose AI controls movement, waiting, preferences, and patience.
6. Review the shift results and select an upgrade.
7. Complete short quests that visually restore the square.
8. Prepare for the Festival of Small Lights finale.

## Story and setting

### Lumenfall

Lumenfall was once connected by living lanterns. Every lantern preserved a small neighborhood memory: a recipe, song, shortcut, friendship, or tradition. During the **Great Dimming**, the lantern network became overloaded and stopped sharing those memories. Streets grew quiet and neighbors forgot how their lives were connected.

The last **Lantern Market** still opens in the central square. Each helpful trade, repaired object, shared meal, or thoughtful gift gives the central lantern a memory. Returning enough memories allows Lantern Square to wake again.

### The player

The player is the new **Market Keeper**. They inherit a stall, notebook, handcart, and the unusual ability to hear unlit lanterns. Their goal is to reconnect people rather than defeat an enemy.

### The mystery

The Great Dimming has no villain. Lumenfall depended so heavily on its lantern network that residents stopped preserving traditions themselves. The oldest lantern, the **Heartlight**, became filled with unfinished memories and went silent.

### Short class-version story arc

| Act | City state | Player objective | Visible result |
|---|---|---|---|
| I — First Light | The square is dark and mostly empty | Relight the first lantern and learn the market | Warm lights appear around the stall |
| II — Returning Voices | Visitors return with different needs | Serve customers and complete two community requests | Decorations, plants, and repaired objects appear |
| III — Small Lights Festival | The square is connected again | Complete the final market shift | The square changes according to the player's choices |

## Class-version scope

### Included

- One top-down map: Lantern Square.
- One exploration area and one market area on the same map.
- One playable Market Keeper.
- Four named characters: Sable, Nori, Orlo, and Piko.
- Three collectible ingredients.
- Six craftable products.
- Three customer personality profiles.
- Four market events.
- Two short quests and one festival finale.
- Three upgrades: extra shelf, tea station, and lantern strings.
- Save and load using browser storage.
- Keyboard controls and responsive desktop layout.
- Explainable AI with visible debugging information.

### Excluded from the 16-week build

- Multiplayer.
- Five complete districts.
- Mobile touch controls.
- Full 3D graphics.
- Complex animation software.
- Voice acting.
- Procedural open worlds.
- Neural networks, large language models, and external AI services.
- Accounts, databases, or online payments.

## Visual and audio direction

### Canvas visual style

- Top-down rectangular play area with a slight vertical-depth illusion.
- Warm amber and gold lights against dark blue and teal streets.
- Simple geometric characters with clear silhouettes.
- Buildings, stalls, crates, lanterns, paths, plants, and water drawn with Canvas shapes.
- Gradients, shadows, glow, and small particles used carefully for atmosphere.
- Character emotions shown through color, icons, and animation instead of detailed faces.
- The game must remain readable before decorative effects are added.

### Drawing layers

The renderer draws objects back-to-front in a predictable order:

1. Ground and paths.
2. Buildings and fixed scenery.
3. Collectible items and interaction markers.
4. Characters and customers.
5. Lantern glow and particles.
6. Canvas-based debugging information.
7. HTML interface panels above the canvas.

### Audio

- One calm market music loop.
- Short sounds for collecting, crafting, ordering, serving, and lighting a lantern.
- A mute button and separate volume controls are optional polish goals.
- The game must remain fully understandable without sound.

## Educational goals

By the end of the project, the student should be able to explain and demonstrate:

### JavaScript and browser programming

- HTML page structure and the Canvas element.
- CSS layout and interface styling.
- Variables, arrays, objects, functions, classes, and modules.
- Keyboard input and browser events.
- The game loop and elapsed time.
- Coordinates, velocity, distance, and collision checks.
- Separation between game data, logic, rendering, and interface code.
- JSON data and browser `localStorage`.
- Debugging with browser developer tools.
- Git commits and incremental development.

### Artificial intelligence

- Agent, environment, observation, action, and goal.
- Finite-state machines for customer behavior.
- Grid graphs and A* pathfinding.
- Heuristics and path cost.
- Utility-based decision scoring.
- Rule-based adaptation using player-performance statistics.
- Randomness, weighted choices, cooldowns, and fairness.
- AI evaluation through measurable tests rather than appearance alone.

## Explainable AI systems

### 1. Customer finite-state machine

Each customer is always in one clear state:

| State | Customer behavior | Possible next state |
|---|---|---|
| `ENTERING` | Walks from the entrance toward the queue | `QUEUEING` |
| `QUEUEING` | Moves to an assigned queue position | `WAITING` |
| `WAITING` | Watches the timer and available stock | `ORDERING` or `LEAVING` |
| `ORDERING` | Selects a product using utility scores | `WAITING_FOR_ITEM` |
| `WAITING_FOR_ITEM` | Waits for the player to serve the order | `HAPPY` or `LEAVING` |
| `HAPPY` | Gives payment and reputation | `LEAVING` |
| `LEAVING` | Walks to the exit and is removed | End |

The current state can be printed above every customer in debug mode.

### 2. A* pathfinding

Lantern Square is represented by a small hidden grid. Each cell is either walkable or blocked. Customers use A* to find a route between an entrance, queue position, stall, and exit.

The implementation demonstrates:

- Nodes and neighbors.
- Open and closed sets.
- Travel cost `g`.
- Estimated remaining cost `h`.
- Total score `f = g + h`.
- Reconstructing the final path.

A debug mode will display the grid and selected route during the final presentation.

### 3. Utility-based product choice

A customer assigns a score to each valid product. A beginner-friendly formula is:

`score = preference + mood bonus - price concern - waiting penalty`

Unavailable products are removed before scoring. The highest valid score becomes the order. A small controlled random value may prevent every customer from acting identically.

### 4. Adaptive event director

The game records recent performance:

- Average service time.
- Number of completed orders.
- Number of abandoned orders.
- Current stock level.
- Current reputation.

Simple rules adjust event weights. A struggling player may receive a quiet period or supply gift, while a successful player may receive a busier customer wave. Cooldowns prevent the same event from repeating too often.

This is adaptive, rule-based AI. It is not machine learning, and every decision can be explained with a log.

## Technical stack

| Area | Choice | Reason |
|---|---|---|
| Page | HTML5 | Provides the canvas, menus, buttons, and semantic structure |
| Styling | CSS3 | Keeps interface presentation separate from gameplay code |
| Graphics | Canvas 2D API | Draws the world with JavaScript and requires no engine |
| Programming | Modern JavaScript modules | Supports clear reusable files and classes |
| Data | JavaScript objects and JSON | Stores products, recipes, customer profiles, and events |
| Save system | `localStorage` | Saves small amounts of progress without a server |
| Development server | Python local HTTP server | Runs modules locally with tools already available to the student |
| Testing | Browser developer tools and small test functions | Supports logs, breakpoints, performance checks, and repeatable scenarios |
| Version control | Git, with GitHub optional | Preserves weekly checkpoints and documents progress |
| Deployment | Static web hosting or local submission folder | No database or backend is required |

## Project structure

```text
lantern-market/
├── index.html
├── README.md
├── css/
│   └── styles.css
├── js/
│   ├── main.js
│   ├── core/
│   │   ├── Game.js
│   │   ├── Input.js
│   │   └── Time.js
│   ├── rendering/
│   │   ├── Renderer.js
│   │   └── Effects.js
│   ├── entities/
│   │   ├── Player.js
│   │   ├── Customer.js
│   │   └── Item.js
│   ├── ai/
│   │   ├── CustomerStateMachine.js
│   │   ├── Pathfinder.js
│   │   ├── UtilityDecision.js
│   │   └── EventDirector.js
│   ├── systems/
│   │   ├── CollisionSystem.js
│   │   ├── InventorySystem.js
│   │   ├── CraftingSystem.js
│   │   ├── MarketSystem.js
│   │   └── SaveSystem.js
│   ├── data/
│   │   ├── products.js
│   │   ├── recipes.js
│   │   ├── customers.js
│   │   └── events.js
│   └── ui/
│       └── Interface.js
└── assets/
    └── audio/
```

Folders will be created only when their first file is needed. The student should not create every empty module on the first day.

## Program architecture

| Part | Responsibility | Must not do |
|---|---|---|
| `Game` | Owns the main loop and current game phase | Draw every visual directly |
| `Input` | Records keyboard state | Move the player by itself |
| `Player` | Stores position and updates player behavior | Read or modify HTML panels directly |
| `Renderer` | Draws the current game state | Decide customer behavior |
| AI modules | Select customer states, paths, products, and events | Control page layout |
| Systems | Apply inventory, crafting, market, and save rules | Contain unrelated drawing code |
| Interface | Updates HTML text, panels, and buttons | Own the authoritative game data |
| Data modules | Define products, recipes, profiles, and event settings | Run the game loop |

### Browser game loop

The browser repeatedly requests a new animation frame. Each frame follows this order:

1. Calculate elapsed time.
2. Read the current input state.
3. Update the player and game systems.
4. Update customer AI.
5. Resolve movement and collisions.
6. Clear the canvas.
7. Draw the latest game state.
8. Update interface elements only when needed.

Movement uses elapsed time so the game behaves consistently on computers with different frame rates.

## Sixteen-week development roadmap

Only the current week receives detailed implementation instructions. Later weeks remain targets, not permission to build everything early.

| Week | Build target | Programming concept | AI concept | Test required before continuing |
|---:|---|---|---|---|
| 1 | Web page, canvas, first drawn Lantern Square | HTML, CSS, JavaScript connection, Canvas coordinates | Define agents, environment, observations, actions, and goals | Page loads locally with no console errors and draws a labeled square |
| 2 | Player shape and keyboard movement | Events, variables, vectors, elapsed time | Human-controlled agent versus autonomous agent | Player moves consistently and remains inside the canvas |
| 3 | Buildings, walls, collision, and lantern interaction | Objects, functions, distance, rectangle collision | Perception range and condition-action rules | Player cannot cross walls; prompt appears only near the lantern |
| 4 | Collectible items and inventory | Arrays, classes, object references, interface updates | World-state representation | Three item types can be collected and inventory capacity is enforced |
| 5 | Crafting station and recipes | Modules, data files, validation, lookup operations | Preconditions, actions, and results | Valid recipes succeed and invalid recipes change nothing |
| 6 | Market opening and shift phases | Constants, timers, transitions, events | Finite-state-machine preparation | Setup, open, closing, and results phases occur in order |
| 7 | First customer finite-state machine | Classes, composition, encapsulation | States and transitions | One customer enters, queues, orders, receives service, and leaves |
| 8 | Grid map and A* pathfinding | Arrays as grids, sets, parent links, algorithms | Search, heuristic, path cost, reconstruction | Debug mode shows a valid route around blocked cells |
| 9 | Multiple customers and queue positions | Collections, reusable functions, ownership | Multi-agent movement rules and waiting behavior | Three customers use the queue without sharing one position |
| 10 | Preferences and utility decisions | Pure functions, scoring, data-driven profiles | Utility AI | Different profiles choose different products from identical stock |
| 11 | Products, patience, stock, and failed orders | Events, edge cases, decoupled systems | Decisions under changing state | Customers reconsider or leave correctly when stock changes |
| 12 | Adaptive event director | Weighted randomness, cooldowns, statistics | Rule-based adaptation and fairness | Logs explain why an event was eligible and selected |
| 13 | Quests, upgrades, and save system | JSON, `localStorage`, versioned save data | Persistent state and consequences | Progress survives refresh and invalid data falls back safely |
| 14 | Integrated vertical slice and playtesting | Refactoring, debugging, performance measurement | Evaluate behavior with measurable scenarios | A new player completes a 15–20 minute session without guidance |
| 15 | Visual polish, documentation, and presentation build | Responsive canvas, accessibility, packaging, diagrams | Compare FSM, A*, utility AI, and adaptive rules | Final folder runs on another computer; AI debug demonstrations work |
| 16 | Final QA and university demonstration | Release checklist, retrospective, limitations | AI evaluation, fairness, ethics, future improvements | Final build and presentation run from start to finish without blockers |

## Weekly teaching format

Every week follows the same structure:

1. **What we are building** — the visible result.
2. **Why it is needed** — its role in the full game.
3. **How it works** — browser, programming, and AI explanation.
4. **Small tasks** — normally 15–45 minutes each.
5. **Code walkthrough** — each important line and responsibility.
6. **Testing checklist** — normal cases and edge cases.
7. **Evidence** — screenshot, short recording, console log, or Git commit.
8. **Reflection questions** — questions the student should answer without reading the code.

The next week begins only after the current test passes and the student can explain its key concept.

## Code quality rules

- Use descriptive English names such as `customerState`, not unclear abbreviations.
- Give each function one main responsibility.
- Keep game logic separate from drawing logic.
- Store product and customer differences in data rather than copying functions.
- Comment the reason for unusual code, not every obvious line.
- Avoid unexplained copied code.
- Log AI decisions in debug mode.
- Make one Git commit whenever a small feature works.
- Never replace a working system without keeping a recoverable checkpoint.

## Testing and AI evaluation

| Category | Example question |
|---|---|
| Normal behavior | Can a customer enter, order an available product, and leave? |
| Boundary behavior | Can the player or customer leave the map? |
| Missing data | What happens when inventory or stock is empty? |
| Timing | Does movement remain similar at different frame rates? |
| AI state | Can a customer become stuck in one state? |
| Pathfinding | Does A* correctly report that no route exists? |
| Fairness | Can a difficult event repeat too many times? |
| Saving | What happens if saved data is missing or invalid? |

### Final AI demonstration scenarios

1. Pause the game and show a customer's current state.
2. Display the navigation grid and A* path around an obstacle.
3. Show utility scores for three products and explain the selected order.
4. Change performance statistics and show how event weights respond.
5. Compare expected and observed behavior using a short results table.

## Scope priorities

### Must have

- Canvas renderer.
- Keyboard movement and collision.
- Lantern interaction.
- Three ingredients and at least three recipes.
- Inventory and basic interface.
- Market phase controller.
- Customer finite-state machine.
- A* pathfinding.
- Utility product choice.
- One adaptive event rule.
- Save and load.
- Debug mode and stable final browser build.

### Should have

- Six products.
- Three customer profiles.
- Four events.
- Two quests.
- Three upgrades.
- Audio and atmospheric effects.
- Complete Festival of Small Lights ending.

### Could have

- More products and customer appearances.
- Weather effects.
- Additional dialogue.
- More decorations.
- Character customization.
- A second small map.

When time is limited, remove decorative content before removing a programming or AI learning objective.

## Final university deliverables

- Working browser game folder.
- Source code with readable modules.
- README with setup, controls, architecture, and known limitations.
- Git history or weekly source checkpoints.
- Architecture diagram.
- AI state diagram.
- A* explanation and demonstration.
- Utility-score example.
- Testing report with results.
- Short presentation and live demonstration plan.
- One-page reflection describing successes, limitations, and future improvements.

## Immediate next task

Begin **Week 1, Task 1 only**:

1. Create a new `lantern-market` folder.
2. Create `index.html`, `css/styles.css`, and `js/main.js`.
3. Connect the CSS and JavaScript files to the HTML page.
4. Add one Canvas element.
5. Use JavaScript to draw a dark-blue background and the title **Lantern Market**.
6. Open the project through a local server.
7. Confirm the browser console contains no errors.

Do not create movement, customers, pathfinding, inventory, or final artwork yet.
