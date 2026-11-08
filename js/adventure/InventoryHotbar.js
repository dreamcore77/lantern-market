import { ITEMS, ITEM_IDS } from "../data/items.js";
import { RECIPES } from "./content.js";

// Small original pixel drawings. Kept inline so the game remains fully offline.
const drawings = {
  emberleaf:
    '<path fill="#528969" d="M3 9h2V6h3V3h5v5h-2v3H8v2H5v2H3z"/><path fill="#a5ddb0" d="M6 8h2V5h3v3H9v2H6z"/><path fill="#d5e6b6" d="M4 12h2v-2h2V8h2v2H8v2H6v2H4z"/>',
  moonberry:
    '<path fill="#779e77" d="M7 2h2v3h4v2H8V5H5V3h2z"/><path fill="#856297" d="M3 7h5v5H3zm5-2h5v5H8zm-2 6h5v4H6z"/><path fill="#cda8e8" d="M3 7h3v3H3zm5-2h3v3H8zm-2 6h3v2H6z"/>',
  glowshard:
    '<path fill="#a98a4e" d="M7 1h2v2h2v3h2v5h-2v2H9v2H7v-2H5v-2H3V6h2V3h2z"/><path fill="#f4d68d" d="M7 2h2v11H7v-2H5V6h2z"/><path fill="#fff2c7" d="M7 3h2v4H7z"/>',
  tea: '<path fill="#a9d0b4" d="M3 7h8v6H9v2H5v-2H3zm8 1h3v4h-3v-2h1V9h-1z"/><path fill="#536f53" d="M4 7h6v2H4z"/><path fill="#f0e8c8" d="M4 2h1v3H4zm4-1h1v4H8z"/><path fill="#dce8c9" d="M4 10h2v3H4z"/>',
  jam: '<path fill="#d3b37d" d="M4 3h8v3H4z"/><path fill="#8c547d" d="M4 6h8v2h1v6H3V8h1z"/><path fill="#ca8ab4" d="M4 8h2v5H4z"/><path fill="#eee0b9" d="M6 9h5v3H6z"/><path fill="#905881" d="M8 10h1v1H8z"/>',
  charm:
    '<path fill="#b49a63" d="M7 1h2v3h3v2h-1v6h1v2H4v-2h1V6H4V4h3z"/><path fill="#f4d58b" d="M6 6h4v6H6z"/><path fill="#fff3bf" d="M7 7h2v4H7z"/><path fill="#e4bd68" d="M7 14h2v2H7z"/>',
  firefly:
    '<path fill="#a4cfbb" d="M2 4h4v4H3zm8 0h4v3h-1v1h-3z"/><path fill="#719681" d="M3 9h3v3H2v-2h1zm7 0h3v1h1v2h-4z"/><path fill="#fff0a0" d="M6 6h4v6H6z"/><path fill="#c5a95b" d="M7 3h2v3H7zm0 9h2v2H7z"/>',
  memory:
    '<path fill="#a48d62" d="M3 2h10v12H3z"/><path fill="#ebd9a8" d="M4 2h8v11H4z"/><path fill="#9c8a61" d="M6 5h4v1H6zm0 3h4v1H6zm0 3h2v1H6z"/><path fill="#c3aa77" d="M3 13h10v2H3z"/>',
  coins:
    '<path fill="#99723b" d="M5 2h6v1h2v2h1v6h-1v2h-2v1H5v-1H3v-2H2V5h1V3h2z"/><path fill="#e4be72" d="M5 3h6v2h2v6h-2v2H5v-2H3V5h2z"/><path fill="#fff0b2" d="M5 4h2v2H5z"/><path fill="#ab7d3d" d="M7 5h2v2h2v2H9v2H7V9H5V7h2z"/>',
};
const slots = [
  ...ITEM_IDS.map((id) => ({
    id,
    name: ITEMS[id].name,
    kind: "Ingredient",
    countId: `bag-${id}`,
    count: (g) => g.inventory.counts[id],
  })),
  ...Object.entries(RECIPES).map(([id, r]) => ({
    id,
    name: r.name,
    kind: "Crafted good",
    countId: `product-${id}`,
    count: (g) => g.products[id],
  })),
  {
    id: "firefly",
    name: "Fireflies",
    kind: "Caught this evening",
    count: (g) => g.fireflyCount,
  },
  {
    id: "memory",
    name: "Memories",
    kind: "Found this evening",
    count: (g) => g.memoryCount,
  },
  {
    id: "coins",
    name: "Glowcoins",
    kind: "For Keeper upgrades",
    count: (g) => g.profile.coins,
  },
];

export class InventoryHotbar {
  constructor(element) {
    this.element = element;
    element.innerHTML = slots
      .map(
        (slot) =>
          `<li class="hotbar-slot empty" data-item="${slot.id}" tabindex="0"><svg class="hotbar-icon" width="14" height="14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${drawings[slot.id]}</svg><span class="hotbar-count" id="${slot.countId ?? `hotbar-${slot.id}-count`}" aria-hidden="true">0</span><span class="hotbar-tooltip" aria-hidden="true"><strong>${slot.name}</strong><span>${slot.kind}</span></span></li>`,
      )
      .join("");
    this.cells = [...element.children];
    this.counts = [];
    this.levelIndex = null;
  }
  update(g) {
    const newLevel = this.levelIndex !== g.levelIndex;
    slots.forEach((slot, index) => {
      const count = slot.count(g);
      if (count === this.counts[index] && !newLevel) return;
      const cell = this.cells[index];
      cell.classList.toggle("empty", count === 0);
      cell.querySelector(".hotbar-count").textContent = count;
      cell.setAttribute("aria-label", `${slot.name}: ${count}. ${slot.kind}.`);
      cell.title = `${slot.name} · ${count} · ${slot.kind}`;
      if (
        !newLevel &&
        count > (this.counts[index] ?? count) &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        cell.animate(
          [
            { borderColor: "#f4db96", transform: "translateY(-3px)" },
            { borderColor: "#829686", transform: "translateY(0)" },
          ],
          { duration: 320 },
        );
      }
      this.counts[index] = count;
    });
    this.levelIndex = g.levelIndex;
  }
}
