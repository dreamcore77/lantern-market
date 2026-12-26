import { InventoryHotbar } from "./InventoryHotbar.js";
import { ITEMS, ITEM_IDS } from "../data/items.js";
import { LEVELS, CHAPTERS, RECIPES, UPGRADES } from "./content.js";
import { availableIngredients } from "./Crafting.js";
const set = (el, value) => {
  if (el.textContent !== String(value)) el.textContent = value;
};
export const duration = (seconds) =>
  `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")}:${Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0")}`;
export class AdventureInterface {
  constructor() {
    this.el = Object.fromEntries(
      [...document.querySelectorAll("[id]")].map((el) => [el.id, el]),
    );
    this.signature = "";
    this.goalKey = "";
    this.orderKey = "";
    this.hotbar = new InventoryHotbar(this.el.inventoryHotbar);
    this.el.storageRows.innerHTML = ITEM_IDS.map(
      (id) =>
        `<span title="Stored ${ITEMS[id].name}"><i style="--item-color:${ITEMS[id].color}">${ITEMS[id].symbol}</i><b id="stored-${id}">0</b></span>`,
    ).join("");
  }
  update(g, saveStatus) {
    const e = this.el,
      l = g.level;
    set(e.levelTitle, l.title);
    set(
      e.shadowCount,
      g.shadows.length ? `Shadows ${g.shadows.length}` : "Shadows cleared",
    );
    e.shadowCount.classList.toggle("cleared", !g.shadows.length);
    set(e.locationName, l.location.toUpperCase());
    set(
      e.chapterLabel,
      `CHAPTER 0${l.chapter + 1} / LEVEL 0${g.levelIndex + 1}`,
    );
    set(e.levelClock, duration(g.completed ? g.finishTime : g.time));
    set(e.journalChapter, CHAPTERS[l.chapter].name.toUpperCase());
    set(e.journalTitle, l.title);
    set(e.sceneCaption, CHAPTERS[l.chapter].subtitle);
    set(e.footerChapter, CHAPTERS[l.chapter].name);
    set(e.totalStars, `${g.profile.stars.reduce((s, n) => s + n, 0)}★`);
    set(e.coins, g.profile.coins);
    set(
      e.memoryLabel,
      `${g.memoryCount === 2 ? "◆" : "◇"} Memories ${g.memoryCount} / 2`,
    );
    set(
      e.paceLabel,
      `Bonus pace ${duration(l.par)} · ${g.time <= l.par ? "no rush" : "keep exploring"}`,
    );
    set(
      e.saveStatus,
      saveStatus === "unavailable"
        ? "Saving unavailable"
        : saveStatus === "invalid"
          ? "Save could not load"
          : saveStatus === "saved"
            ? "✓ Saved"
            : "Ready",
    );
    const percent = Math.round(g.progress * 100);
    set(e.progressNumber, `${percent}%`);
    e.progressFill.style.width = `${percent}%`;
    e.progressFill.parentElement.setAttribute("aria-valuenow", String(percent));
    e.staminaFill.style.width = `${g.stamina}%`;
    const goals = g.goals,
      key = JSON.stringify(goals);
    if (key !== this.goalKey) {
      e.objectives.innerHTML = goals
        .map(
          (goal, i) =>
            `<li class="${goal.value >= goal.max ? "done" : ""}"><span class="goal-icon">${goal.value >= goal.max ? "✓" : `0${i + 1}`}</span><div><strong>${goal.label}</strong></div><span class="goal-count">${Math.min(goal.value, goal.max)}/${goal.max}</span></li>`,
        )
        .join("");
      this.goalKey = key;
    }
    e.continueButton.hidden = !g.completed;
    const total = g.inventory.total;
    this.hotbar.update(g);
    e.inventoryHotbar.setAttribute(
      "aria-label",
      `Inventory: ${total} of ${g.inventory.capacity} ingredients. ${Object.values(g.products).reduce((a, b) => a + b, 0)} of 12 crafted goods. Fireflies, memories and coins.`,
    );
    e.inventoryHotbar.title = `${total}/${g.inventory.capacity} ingredients · ${Object.values(g.products).reduce((a, b) => a + b, 0)}/12 crafted goods`;
    set(e.capacityText, `${total} / ${g.inventory.capacity}`);
    e.capacityText.classList.toggle("full", total === g.inventory.capacity);
    for (const id of ITEM_IDS)
      set(document.getElementById(`stored-${id}`), g.storage[id]);
    set(
      e.productTotal,
      `${Object.values(g.products).reduce((s, n) => s + n, 0)} / 12`,
    );
    e.productCapacity.hidden = !l.craft;
    e.helpButton.setAttribute("aria-label", `How to play: ${l.title}`);
    const guidance = g.guidance;
    set(
      e.guidanceText,
      g.completed
        ? "Evening complete"
        : guidance.target
          ? `Next stop · ${guidance.target.name ?? "Explore the square"}`
          : "Explore the square",
    );
    e.compass.style.transform = guidance.target
      ? `rotate(${Math.atan2(guidance.target.y - g.player.y, guidance.target.x - g.player.x) - g.view.yaw}rad)`
      : "rotate(-90deg)";
    const t = g.target;
    e.interactionPrompt.hidden = !t || g.paused;
    if (t) set(e.promptText, this.prompt(t, g));
    set(
      e.statusMessage,
      g.paused
        ? "Your evening is paused."
        : g.notice.ttl > 0
          ? g.notice.text
          : t
            ? this.prompt(t, g)
            : "",
    );
    e.pauseOverlay.hidden = !g.paused || this.el.adventureDialog.open;
    e.pauseButton.setAttribute("aria-pressed", String(g.paused));
    e.ordersCard.hidden = !l.serve;
    if (l.serve) {
      set(e.servedCount, `${g.served} / ${l.serve}`);
      const orders = g.world.customers.filter((c) => c.state === "waiting"),
        orderKey = orders
          .map((c) => c.id + c.order + Boolean(g.products[c.order]))
          .join(",");
      if (orderKey !== this.orderKey) {
        e.orderRows.innerHTML = orders.length
          ? orders
              .map(
                (c) =>
                  `<div class="order-row"><i style="background:${c.color}"></i><span>${c.name}<small>${RECIPES[c.order].name}</small></span><b class="${g.products[c.order] ? "ready" : ""}">${g.products[c.order] ? "READY" : "CRAFT"}</b></div>`,
              )
              .join("")
          : '<p class="small-note">Visitors are finding their way here…</p>';
        this.orderKey = orderKey;
      }
    }
  }
  prompt(t, g) {
    if (t.kind === "item")
      return g.inventory.total === g.inventory.capacity
        ? "Satchel full · visit your stall"
        : `Collect ${ITEMS[t.type].name}`;
    if (t.kind === "lantern")
      return `Relight ${t.name}${g.level.type === "festival" ? " · 1 Charm" : ""}`;
    if (t.kind === "depot")
      return g.inventory.total
        ? `Store ${g.inventory.total} ingredients`
        : "Check your stall";
    if (t.kind === "customer")
      return `Serve ${RECIPES[t.order].name} to ${t.name}`;
    return (
      {
        craft: "Use the crafting worktable",
        firefly: "Catch the firefly",
        memory: "Read a forgotten memory",
        rune: `Touch ${t.name}`,
        npc:
          g.products.tea >= 2 && g.products.jam >= 1
            ? "Give Nori 2 teas and 1 jam"
            : "Nori · " +
              Math.min(2, g.products.tea) +
              "/2 tea · " +
              Math.min(1, g.products.jam) +
              "/1 jam",
        heartlight:
          g.level.type === "beacon"
            ? "Wake the Dawn Beacon"
            : "Wake the Heartlight",
        signal: "Restore signal · 1 Lantern Charm",
      }[t.kind] ?? "Interact"
    );
  }
  focusInventory() {
    this.el.inventoryHotbar.focus({ preventScroll: true });
    this.el.inventoryHotbar.scrollIntoView({ block: "nearest" });
  }
  screen(name, g, options = {}) {
    const l = g.level,
      button = (label, action, primary = false, extra = "") =>
        `<button data-action="${action}" class="${primary ? "primary" : ""}" ${extra}>${label}</button>`;
    let html = "";
    if (name === "welcome")
      html = `<div class="story-art"><div class="moon-disc"></div><span class="story-lantern">✧</span><i></i><i></i><i></i></div><p class="eyebrow">LANTERN MARKET 3D · EIGHT EVENINGS</p><h2 id="dialogTitle">A city made of<br>small lights.</h2><p>Explore quiet gardens. Craft a little kindness. Bring a sleeping night market back to life.</p><div class="dialog-actions">${button(options.resume ? "Continue your journey" : "Begin the adventure", options.resume ? "resume" : "intro", true)}${button("Explore the chapters", "journey")}</div><p class="small-note">Drag to look · WASD to walk · E to interact · V for first person<br>Progress saves automatically in this browser.</p>`;
    if (name === "intro")
      html = `<div class="chapter-seal">0${g.levelIndex + 1}<span>${l.tag}</span></div><p class="eyebrow">CHAPTER ${l.chapter + 1} · ${CHAPTERS[l.chapter].name.toUpperCase()}</p><h2 id="dialogTitle">${l.title}</h2><p>${l.intro}</p><div class="story-hint">${l.hint}</div><div class="medal-hints"><span>★ Complete the evening</span><span>★ Find both memories</span><span>★ Finish within ${duration(l.par)}</span></div><p class="small-note">Drag to look around or turn with J / L. Press V to change view. Follow the gold arrow and avoid the shadows.</p><div class="dialog-actions">${button("Journey map", "journey")}${button("Step into the evening", "play", true)}</div>`;
    if (name === "journey")
      html = `<p class="eyebrow">YOUR LITTLE CORNER OF LUMENFALL</p><h2 id="dialogTitle">The journey so far.</h2><div class="journey-summary"><span>★ ${g.profile.stars.reduce((s, n) => s + n, 0)} / ${LEVELS.length * 3} stars</span><span>◈ ${g.profile.coins} glowcoins</span></div><div class="chapter-board">${CHAPTERS.map(
        (chapter, c) =>
          `<section><h3><span>0${c + 1}</span> ${chapter.name}</h3><div class="level-pair">${LEVELS.map(
            (level, i) => ({ level, i }),
          )
            .filter(({ level }) => level.chapter === c)
            .map(
              ({ level, i }) =>
                `<button class="level-card ${i === g.levelIndex ? "current" : ""}" data-action="select-level" data-level="${i}" ${i > g.profile.unlocked ? "disabled" : ""} style="--level-color:${level.color}"><span class="level-number">${i > g.profile.unlocked ? "◇" : `0${i + 1}`}</span><strong>${level.title}</strong><small>${level.tag}</small><span class="level-stars">${"★".repeat(g.profile.stars[i])}${"☆".repeat(3 - g.profile.stars[i])}</span></button>`,
            )
            .join("")}</div></section>`,
      ).join(
        "",
      )}</div><p class="small-note">Finish each evening to unlock the next. Your travel supplies start fresh in each level; coins, stars and upgrades stay with you.</p><div class="dialog-actions">${button("Keeper upgrades", "shop")}${button("Back to my evening", "resume", true)}</div>`;
    if (name === "select") {
      const target = LEVELS[options.index];
      html = `<p class="eyebrow">LEVEL 0${options.index + 1}</p><h2 id="dialogTitle">${target.title}</h2><p>${target.intro}</p><p class="small-note">Starting this level replaces your current expedition's supplies and objectives. Your earned stars, coins and upgrades are kept.</p><div class="dialog-actions">${button("Go back", "journey")}${button("Start this level", "start-level", true, `data-level="${options.index}"`)}</div>`;
    }
    if (name === "shop")
      html = `<p class="eyebrow">A LITTLE HELP FOR THE ROAD</p><h2 id="dialogTitle">The Keeper's toolkit.</h2><p class="wallet">◈ ${g.profile.coins} glowcoins</p><div class="upgrade-list">${UPGRADES.map((u) => `<article><span class="upgrade-symbol">${{ satchel: "▧", boots: "↗", lens: "✧" }[u.id]}</span><div><h3>${u.name}</h3><p>${u.description}</p></div>${button(g.profile.upgrades[u.id] ? "Owned" : `${u.cost} ◈`, "buy", false, `data-id="${u.id}" ${g.profile.upgrades[u.id] || g.profile.coins < u.cost ? "disabled" : ""}`)}</article>`).join("")}</div><p class="small-note">Earn coins by completing levels. A better star rating earns the difference; replaying does not duplicate completion rewards.</p><div class="dialog-actions">${button("Journey map", "journey")}${button("Keep exploring", "resume", true)}</div>`;
    if (name === "craft")
      html = `<p class="eyebrow">MADE WITH A LITTLE CARE</p><h2 id="dialogTitle">The crafting worktable.</h2><p>Ingredients in your satchel and your stall are both available.</p><div class="recipe-grid">${Object.entries(
        RECIPES,
      )
        .map(([id, r]) => {
          const enough = Object.entries(r.cost).every(
              ([type, n]) => availableIngredients(g, type) >= n,
            ),
            tray = Object.values(g.products).reduce((s, n) => s + n, 0);
          return `<article><span class="recipe-symbol" style="color:${r.color}">${r.symbol}</span><h3>${r.name}</h3><p>${r.description}</p><div class="recipe-cost">${Object.entries(
            r.cost,
          )
            .map(
              ([type, n]) =>
                `<span class="${availableIngredients(g, type) >= n ? "available" : "missing"}">${ITEMS[type].name} ${availableIngredients(g, type)}/${n}</span>`,
            )
            .join(
              "",
            )}</div>${button(tray >= 12 ? "Tray full" : enough ? "Craft one" : "Need ingredients", "craft-one", true, `data-id="${id}" ${!enough || tray >= 12 ? "disabled" : ""}`)}<small>Ready to share: ${g.products[id]}</small>${g.products[id] > 0 ? button("Unpack one", "unpack", false, `data-id="${id}"`) : ""}</article>`;
        })
        .join(
          "",
        )}</div><p class="craft-notice" role="status">${options.message ?? "A good recipe makes something greater than its ingredients."}</p><div class="dialog-actions">${button("Back to the square", "resume", true)}</div>`;
    if (name === "result") {
      const r = g.result;
      html = `<div class="result-stars" aria-label="${r.stars} stars">${"★".repeat(r.stars)}<span>${"☆".repeat(3 - r.stars)}</span></div><p class="eyebrow">${r.final ? "DAWN AT LAST" : "EVENING COMPLETE"}</p><h2 id="dialogTitle">${r.final ? "A new day for Lumenfall." : "A little brighter than before."}</h2><p>${l.outro}</p><div class="result-stats"><span><b>${duration(r.time)}</b>Your evening</span><span><b>${g.memoryCount}/2</b>Memories</span><span><b>+${r.earned} ◈</b>Glowcoins</span></div><p class="small-note">${g.memoryCount < 2 ? "Two memories are hidden in every level. You can keep exploring to find the ones you missed." : "Every memory found. This little corner of the city will remember you."}</p><div class="dialog-actions">${button("Keep exploring", "resume")}${button(r.final ? "See your journey" : "Next evening →", r.final ? "journey" : "next", true)}</div>`;
    }
    if (name === "help")
      html = `<p class="eyebrow">HOW TO PLAY · LEVEL 0${g.levelIndex + 1}</p><h2 id="dialogTitle">${l.title}</h2><div class="story-hint">${l.hint}</div><p class="shadow-guide">Shadow monsters chase the Keeper around obstacles. Lit lamps cast golden safe areas that shadows avoid. They disappear only after ALL lamps are lit. If a shadow catches you outside the light, the Keeper dies and you must restart this level. Stars, coins and upgrades are kept. Festival lamps still need a charm.</p><ol class="help-objectives">${g.goals.map((goal) => `<li><span>${goal.value >= goal.max ? "✓" : "◇"}</span><div><strong>${goal.label}</strong><p>${goal.hint}</p></div><b>${Math.min(goal.value, goal.max)}/${goal.max}</b></li>`).join("")}</ol><div class="help-grid"><section><h3>The controls</h3><p><kbd>WASD / Arrows</kbd> Walk relative to the camera<br>Drag to look, or double-click to capture the mouse. Esc releases it.<br><kbd>J / L</kbd> Turn &nbsp; <kbd>U / K</kbd> Look up or down<br><kbd>V</kbd> First or third person &nbsp; <kbd>C</kbd> Face the direction of your last step<br>The gold arrow points to your next stop. A red arrow warns you about a nearby shadow.<br><br><kbd>Shift</kbd> Sprint; release to recover energy<br><kbd>E</kbd> Interact with a nearby object<br><kbd>Esc</kbd> Pause or close a panel<br><kbd>I</kbd> Focus your inventory<br>Use Fullscreen beside the clock to expand the view; Exit or browser Esc returns.<br><kbd>F3</kbd> Debug view</p></section><section><h3>Your inventory</h3><p>The small square slots at the bottom edge of the view show your carried ingredients, crafted goods, fireflies, memories and coins. The number is your stack count. Hover or focus a slot to see its name.</p><p>Store ingredients with E at the front of your stall. Stored items move out of your pockets and into the stall panel. Crafting uses both. Crafted goods have a separate 12-item tray.</p></section></div><p class="small-note">Find two paper memories in each level. The bonus pace only awards an optional star; there is no timed game over. This game needs a desktop keyboard. Progress saves in this browser and local server address.</p><div class="dialog-actions">${button("Back to the evening", "resume", true)}</div>`;
    if (name === "gameover")
      html = `<div class="death-mark" aria-hidden="true">◇</div><p class="eyebrow">THE LIGHT WENT OUT</p><h2 id="dialogTitle">Game Over</h2><p>The shadows caught the Keeper in ${l.title}.</p><p>Restart this level from the beginning. Its supplies and objectives reset; earned stars, coins and upgrades stay with you.</p><div class="story-hint">Stay inside the golden lamplight to be safe. Light every lamp to banish the shadows.</div><div class="dialog-actions">${button("Restart this level", "start-level", true, `data-level="${g.levelIndex}"`)}</div>`;
    if (name === "replay")
      html = `<p class="eyebrow">A FRESH EVENING</p><h2 id="dialogTitle">Replay ${l.title}?</h2><p>This restarts this level's supplies, visitors and objectives. Your coins, upgrades and best stars are kept.</p><div class="dialog-actions">${button("Keep this evening", "resume")}${button("Replay level", "start-level", true, `data-level="${g.levelIndex}"`)}</div>`;
    this.el.dialogContent.innerHTML = html;
    this.el.adventureDialog.classList.toggle(
      "wide",
      name === "journey" || name === "craft",
    );
    this.screenName = name;
  }
}
