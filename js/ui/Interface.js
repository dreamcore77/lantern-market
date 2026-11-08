import { ITEMS, ITEM_IDS, SUPPLY_TARGET } from "../data/items.js";
function setText(element, text) {
  if (element.textContent !== String(text)) element.textContent = text;
}
export class Interface {
  constructor() {
    const ids = [
      "lightCount",
      "progressNumber",
      "progressFill",
      "lanternGoalCount",
      "discoverCount",
      "supplyCount",
      "lightGoal",
      "discoverGoal",
      "stockGoal",
      "capacityText",
      "bagHint",
      "satchelCard",
      "guidanceText",
      "compass",
      "statusMessage",
      "interactionPrompt",
      "promptText",
      "pauseOverlay",
      "pauseButton",
      "completionBanner",
    ];
    this.el = Object.fromEntries(
      ids.map((id) => [id, document.getElementById(id)]),
    );
    this.progress = document.querySelector('[role="progressbar"]');
    document.querySelector("#capacitySlots").innerHTML = Array.from(
      { length: 9 },
      () => '<span class="capacity-slot"></span>',
    ).join("");
    this.slots = [...document.querySelectorAll(".capacity-slot")];
    // Item metadata is trusted source data; changing counts use textContent.
    document.querySelector("#inventoryRows").innerHTML = ITEM_IDS.map(
      (id) =>
        `<div class="item-row" title="${ITEMS[id].description}"><span class="item-icon" style="--item-color:${ITEMS[id].color}" aria-hidden="true">${ITEMS[id].symbol}</span><span>${ITEMS[id].name}</span><strong id="bag-${id}" class="item-amount">0</strong></div>`,
    ).join("");
    document.querySelector("#storageRows").innerHTML = ITEM_IDS.map(
      (id) =>
        `<span title="${ITEMS[id].name}"><i style="--item-color:${ITEMS[id].color}" aria-hidden="true">${ITEMS[id].symbol}</i><b id="stored-${id}" aria-label="Stored ${ITEMS[id].name}">0/3</b></span>`,
    ).join("");
    this.bagCounts = Object.fromEntries(
      ITEM_IDS.map((id) => [id, document.getElementById(`bag-${id}`)]),
    );
    this.storedCounts = Object.fromEntries(
      ITEM_IDS.map((id) => [id, document.getElementById(`stored-${id}`)]),
    );
    this.dismissedCompletion = false;
    document.querySelector("#keepExploring").addEventListener("click", () => {
      this.dismissedCompletion = true;
      document.querySelector("#gameCanvas").focus({ preventScroll: true });
    });
  }
  focusInventory() {
    this.el.satchelCard.focus({ preventScroll: true });
    this.el.satchelCard.scrollIntoView({ block: "nearest" });
    this.el.satchelCard.classList.add("highlight");
    clearTimeout(this.highlightTimer);
    this.highlightTimer = setTimeout(
      () => this.el.satchelCard.classList.remove("highlight"),
      1500,
    );
  }
  update(game) {
    const e = this.el,
      lit = game.litCount,
      total = game.inventory.total,
      full = total === game.inventory.capacity;
    setText(e.lightCount, `${lit} of 3 lights restored`);
    setText(e.lanternGoalCount, `${lit}/3`);
    setText(e.discoverCount, `${game.discovered.size}/3`);
    const supply = ITEM_IDS.reduce(
      (sum, id) => sum + Math.min(game.storage[id], SUPPLY_TARGET),
      0,
    );
    setText(e.supplyCount, `${supply}/9`);
    for (const [element, done] of [
      [e.lightGoal, lit === 3],
      [e.discoverGoal, game.discovered.size === 3],
      [e.stockGoal, game.suppliesReady],
    ])
      element.classList.toggle("done", done);
    const percent = Math.round(game.progress * 100);
    setText(e.progressNumber, `${percent}%`);
    if (this.lastPercent !== percent) {
      e.progressFill.style.width = `${percent}%`;
      this.progress.setAttribute("aria-valuenow", String(percent));
      this.lastPercent = percent;
    }
    setText(e.capacityText, `${total} / ${game.inventory.capacity}`);
    e.satchelCard.classList.toggle("full", full);
    this.slots.forEach((slot, i) => slot.classList.toggle("filled", i < total));
    ITEM_IDS.forEach((id) => {
      setText(this.bagCounts[id], game.inventory.counts[id]);
      setText(this.storedCounts[id], `${game.storage[id]}/3`);
    });
    setText(
      e.bagHint,
      full
        ? "Satchel full — store ingredients at your stall."
        : "Press E at your stall to store everything.",
    );
    const guidance = game.guidance;
    setText(e.guidanceText, guidance.text);
    e.compass.style.transform = guidance.target
      ? `rotate(${Math.atan2(guidance.target.y - game.player.y, guidance.target.x - game.player.x)}rad)`
      : "rotate(-90deg)";
    const target = game.target;
    e.interactionPrompt.hidden = !target || game.paused;
    if (target) {
      const prompt =
        target.kind === "lantern"
          ? `Relight ${target.name}`
          : target.kind === "depot"
            ? total
              ? `Store ${total} ingredients`
              : "Check your stall"
            : full
              ? "Satchel full · return to your stall"
              : `Collect ${ITEMS[target.type].name}`;
      setText(e.promptText, prompt);
    }
    setText(
      e.statusMessage,
      game.paused
        ? "Paused. Take your time."
        : game.notice.ttl > 0
          ? game.notice.text
          : target
            ? e.promptText.textContent
            : "Look for small glowing ingredients. Walk close, then press E.",
    );
    e.pauseOverlay.hidden =
      !game.paused || Boolean(document.querySelector("dialog[open]"));
    e.pauseButton.setAttribute("aria-pressed", String(game.paused));
    e.completionBanner.hidden = !game.completed || this.dismissedCompletion;
  }
}
