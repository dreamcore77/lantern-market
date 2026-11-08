import { createWorld } from "../data/world.js";
import { ITEM_IDS, SUPPLY_TARGET } from "../data/items.js";
import { createPlayer, updatePlayer } from "../entities/Player.js";
import { Inventory } from "../systems/InventorySystem.js";
import { findInteraction, interact } from "../systems/InteractionSystem.js";
export class Game {
  constructor() {
    this.reset();
  }
  reset() {
    this.world = createWorld();
    this.player = createPlayer(this.world.width);
    this.inventory = new Inventory();
    this.storage = Object.fromEntries(ITEM_IDS.map((id) => [id, 0]));
    this.discovered = new Set();
    this.time = 0;
    this.paused = false;
    this.debug = false;
    this.target = null;
    this.effects = [];
    this.completed = false;
    this.notice = {
      text: "Welcome, Keeper. Follow the glowing ingredients and bring light back to the square.",
      ttl: 7,
    };
  }
  get litCount() {
    return this.world.lanterns.filter((l) => l.isLit).length;
  }
  get suppliesReady() {
    return ITEM_IDS.every((id) => this.storage[id] >= SUPPLY_TARGET);
  }
  get progress() {
    return (
      (this.litCount / 3 +
        this.discovered.size / 3 +
        ITEM_IDS.reduce(
          (s, id) => s + Math.min(this.storage[id], SUPPLY_TARGET),
          0,
        ) /
          9) /
      3
    );
  }
  update(dt, keys) {
    if (this.paused) return;
    this.time += dt;
    updatePlayer(this.player, keys, dt, this.world);
    this.target = findInteraction(this.player, this.world);
    this.notice.ttl = Math.max(0, this.notice.ttl - dt);
    this.effects = this.effects.filter((e) => this.time - e.start < 1.5);
  }
  act() {
    if (this.paused) return null;
    // Recompute at keydown; an old prompt must never authorize an action.
    this.target = findInteraction(this.player, this.world);
    const result = interact(this, this.target);
    this.notice = { text: result.message, ttl: 4 };
    if (result.ok)
      this.effects.push({
        x: this.target.x,
        y: this.target.y,
        start: this.time,
        type: result.effect,
      });
    if (
      !this.completed &&
      this.litCount === 3 &&
      this.discovered.size === 3 &&
      this.suppliesReady
    ) {
      this.completed = true;
      this.notice = {
        text: "The square is awake. Your stall is stocked for a new beginning.",
        ttl: 8,
      };
      result.completed = true;
    }
    return result;
  }
  get guidance() {
    if (this.inventory.total === this.inventory.capacity)
      return {
        text: "Satchel full · return to your stall",
        target: this.world.depot,
      };
    if (this.litCount < 3) {
      const target = this.world.lanterns
        .filter((l) => !l.isLit)
        .sort(
          (a, b) =>
            Math.hypot(a.x - this.player.x, a.y - this.player.y) -
            Math.hypot(b.x - this.player.x, b.y - this.player.y),
        )[0];
      return { text: `Relight the ${target.name.toLowerCase()}`, target };
    }
    if (
      ITEM_IDS.every(
        (id) => this.storage[id] + this.inventory.counts[id] >= SUPPLY_TARGET,
      ) &&
      !this.suppliesReady
    )
      return {
        text: "Deliver the ingredients to your stall",
        target: this.world.depot,
      };
    const needed = this.world.items
      .filter(
        (i) =>
          !i.collected &&
          this.storage[i.type] + this.inventory.counts[i.type] < SUPPLY_TARGET,
      )
      .sort(
        (a, b) =>
          Math.hypot(a.x - this.player.x, a.y - this.player.y) -
          Math.hypot(b.x - this.player.x, b.y - this.player.y),
      )[0];
    return needed
      ? { text: "Gather ingredients for your stall", target: needed }
      : { text: "The square is ready · enjoy the evening", target: null };
  }
}
