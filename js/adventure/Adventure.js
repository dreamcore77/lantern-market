import { newView } from "../three/Camera.js";
import { Game } from "../core/Game.js";
import { Inventory } from "../systems/InventorySystem.js";
import { createPlayer, updatePlayer } from "../entities/Player.js";
import { canStand } from "../systems/CollisionSystem.js";
import {
  findInteraction,
  interact,
  canInteract,
} from "../systems/InteractionSystem.js";
import { ITEM_IDS } from "../data/items.js";
import { LEVELS, RECIPES, UPGRADES } from "./content.js";
import { createLevelWorld } from "./worlds.js";
import { craft, unpack } from "./Crafting.js";
import { updateMarket, serve } from "./Market.js";
import {
  setupShadows,
  updateShadows,
  banishShadows,
  allLampsLit,
} from "./Shadows.js";
export const freshProfile = () => ({
  unlocked: 0,
  stars: LEVELS.map(() => 0),
  coins: 0,
  upgrades: { satchel: false, boots: false, lens: false },
});
export class Adventure extends Game {
  constructor() {
    super();
    this.profile = freshProfile();
    this.startLevel(0);
  }
  get level() {
    return LEVELS[this.levelIndex ?? 0];
  }
  startLevel(index) {
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index > this.profile.unlocked ||
      !LEVELS[index]
    )
      return false;
    this.levelIndex = index;
    this.world = createLevelWorld(index);
    this.player = createPlayer(this.world.width);
    this.view = newView();
    this.player.facing = {
      x: Math.sin(this.view.yaw),
      y: -Math.cos(this.view.yaw),
    };
    this.inventory = new Inventory(this.profile.upgrades.satchel ? 15 : 9);
    this.storage = Object.fromEntries(ITEM_IDS.map((id) => [id, 0]));
    this.discovered = new Set();
    this.time = 0;
    this.paused = false;
    this.debug = false;
    this.target = null;
    this.effects = [];
    this.completed = false;
    this.dead = false;
    this.result = null;
    this.finishTime = null;
    this.products = { tea: 0, jam: 0, charm: 0 };
    this.crafted = 0;
    this.served = 0;
    this.runeStep = 0;
    this.delivered = false;
    this.heartlight = false;
    this.visitorSerial = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.lastServe = -100;
    this.stamina = 100;
    this.sprintExhausted = false;
    this.openCraft = false;
    this.notice = { text: "", ttl: 0 };
    this.applyUpgrades();
    setupShadows(this);
    return true;
  }
  applyUpgrades() {
    this.inventory.capacity = this.profile.upgrades.satchel ? 15 : 9;
    for (const t of [
      ...this.world.lanterns,
      ...this.world.items,
      ...this.world.interactables,
      this.world.depot,
    ]) {
      t.baseRange ??= t.interactionRadius;
      t.interactionRadius = t.baseRange + (this.profile.upgrades.lens ? 14 : 0);
    }
  }
  buyUpgrade(id) {
    if (this.dead) return false;
    const upgrade = UPGRADES.find((u) => u.id === id);
    if (
      !upgrade ||
      this.profile.upgrades[id] ||
      this.profile.coins < upgrade.cost
    )
      return false;
    this.profile.coins -= upgrade.cost;
    this.profile.upgrades[id] = true;
    this.applyUpgrades();
    return true;
  }
  get fireflyCount() {
    return this.world.interactables.filter(
      (t) => t.kind === "firefly" && t.done,
    ).length;
  }
  get memoryCount() {
    return this.world.interactables.filter((t) => t.kind === "memory" && t.done)
      .length;
  }
  get goals() {
    const light = {
      label: "Restore the memory lanterns",
      hint:
        this.level.type === "festival"
          ? "Each light needs a Lantern Charm."
          : "Walk close, then press E.",
      value: this.litCount,
      max: 3,
    };
    const flies = {
      label: "Bring the fireflies home",
      hint: "Follow their gentle golden flicker.",
      value: this.fireflyCount,
      max: this.level.flies,
    };
    switch (this.level.type) {
      case "gather":
        return [
          light,
          {
            label: "Discover three ingredients",
            hint: "Leaf, berry and shard.",
            value: this.discovered.size,
            max: 3,
          },
          {
            label: "Stock your stall",
            hint: "Store three of each ingredient.",
            value: ITEM_IDS.reduce(
              (s, id) => s + Math.min(3, this.storage[id]),
              0,
            ),
            max: 9,
          },
        ];
      case "garden":
        return [light, flies];
      case "tea":
        return [
          light,
          {
            label: "Prepare 2 teas and 1 jam",
            hint: "Craft 2 teas and 1 jam for Nori.",
            value: this.delivered
              ? 3
              : Math.min(2, this.products.tea) + Math.min(1, this.products.jam),
            max: 3,
          },
          {
            label: "Bring Nori her first order",
            hint: "Talk to her outside the teahouse.",
            value: Number(this.delivered),
            max: 1,
          },
        ];
      case "runes":
        return [
          {
            label: "Remember the river song",
            hint: "LEAF → MOON → STAR",
            value: this.runeStep,
            max: 3,
          },
          flies,
          light,
        ];
      case "market":
        return [
          light,
          {
            label: "Prepare goods at the worktable",
            hint: "Ingredients regrow around the square.",
            value: Math.min(this.crafted, 6),
            max: 6,
          },
          {
            label: "Make six visitors smile",
            hint: "Serve matching orders with E.",
            value: this.served,
            max: 6,
          },
        ];
      case "beacon":
        return [
          light,
          {
            label: "Restore three signal stations",
            hint: "Each station needs one Lantern Charm.",
            value: this.signalCount,
            max: 3,
          },
        ];
      default:
        return [
          light,
          flies,
          {
            label: "Share the festival",
            hint: "Serve four visitors, then wake the Heartlight.",
            value: this.served,
            max: 4,
          },
        ];
    }
  }
  get signalCount() {
    return this.world.interactables.filter((t) => t.kind === "signal" && t.done)
      .length;
  }
  get objectivesDone() {
    return this.goals.every((g) => g.value >= g.max);
  }
  get progress() {
    const goals = this.goals;
    return (
      goals.reduce((s, g) => s + Math.min(1, g.value / g.max), 0) / goals.length
    );
  }
  get guidance() {
    if (this.completed)
      return {
        text: "Evening complete · explore for memories, or continue your journey",
        target: null,
      };
    if (["festival", "beacon"].includes(this.level.type) && this.objectivesDone)
      return {
        text: "Wake the Heartlight at the fountain",
        target: this.world.interactables.find((t) => t.kind === "heartlight"),
      };
    if (this.inventory.total === this.inventory.capacity)
      return {
        text: "Satchel full · store ingredients at your stall",
        target: this.world.depot,
      };
    if (this.level.type === "gather") return super.guidance;
    const nearest = (list) =>
      list.sort(
        (a, b) =>
          Math.hypot(a.x - this.player.x, a.y - this.player.y) -
          Math.hypot(b.x - this.player.x, b.y - this.player.y),
      )[0];
    if (this.level.type === "tea" && !this.delivered && this.litCount === 3) {
      if (this.products.tea >= 2 && this.products.jam >= 1)
        return {
          text: "Take the tea and jam to Nori",
          target: this.world.interactables.find((t) => t.id === "nori"),
        };
      return {
        text: "Gather ingredients, then use the crafting worktable",
        target: this.world.interactables.find((t) => t.kind === "craft"),
      };
    }
    if (this.level.type === "runes" && this.runeStep < 3)
      return {
        text: `River song: LEAF → MOON → STAR · ${this.runeStep}/3`,
        target: this.world.interactables.find(
          (t) => t.kind === "rune" && t.rune === this.runeStep,
        ),
      };
    if (this.level.serve && this.served < this.level.serve) {
      const visitor = nearest(
        this.world.customers.filter(
          (c) => c.state === "waiting" && this.products[c.order] > 0,
        ),
      );
      if (visitor)
        return {
          text: `Bring ${RECIPES[visitor.order].name} to ${visitor.name}`,
          target: visitor,
        };
      if (this.level.type === "market" && this.litCount === 3)
        return {
          text: "Check the orders board, then craft at the worktable",
          target: this.world.interactables.find((t) => t.kind === "craft"),
        };
    }
    if (
      this.level.type === "beacon" &&
      this.litCount >= 2 &&
      this.signalCount < 3
    )
      return {
        text: this.products.charm
          ? "Restore a signal station"
          : "Craft a charm for the signal stations",
        target: this.world.interactables.find((t) =>
          this.products.charm
            ? t.kind === "signal" && !t.done
            : t.kind === "craft",
        ),
      };
    if (this.litCount < 3) {
      if (this.level.type === "festival" && !this.products.charm)
        return {
          text: "Craft a Lantern Charm to restore a festival light",
          target: this.world.interactables.find((t) => t.kind === "craft"),
        };
      return {
        text: "Bring back another memory lantern",
        target: nearest(
          this.world.lanterns.filter(
            (l) =>
              !l.isLit &&
              !(
                l.id === "river" &&
                this.level.type === "beacon" &&
                this.signalCount < 3
              ),
          ),
        ),
      };
    }
    const fly = nearest(
      this.world.interactables.filter((t) => t.kind === "firefly" && !t.done),
    );
    return fly
      ? { text: "Catch the wandering fireflies with E", target: fly }
      : { text: this.level.hint, target: null };
  }
  update(dt, keys) {
    if (this.paused || this.dead) return;
    this.time += dt;
    const wantsMove = [
      "KeyW",
      "KeyA",
      "KeyS",
      "KeyD",
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
    ].some((k) => keys[k]);
    const shift = keys.ShiftLeft || keys.ShiftRight;
    if (!shift) this.sprintExhausted = false;
    const sprint =
      shift && wantsMove && !this.sprintExhausted && this.stamina > 0;
    this.stamina = Math.max(
      0,
      Math.min(100, this.stamina + (sprint ? -32 : 24) * dt),
    );
    if (this.stamina === 0) this.sprintExhausted = true;
    this.player.speed =
      110 * (this.profile.upgrades.boots ? 1.2 : 1) * (sprint ? 1.5 : 1);
    updatePlayer(this.player, keys, dt, this.world);
    for (const t of this.world.interactables)
      if (t.kind === "firefly" && !t.done) {
        const x = t.homeX + Math.sin(this.time * 0.7 + t.phase) * 18,
          y = t.homeY + Math.cos(this.time * 0.6 + t.phase) * 13;
        if (canStand({ collisionRadius: 3 }, x, y, this.world)) {
          t.x = x;
          t.y = y;
        }
      }
    if (this.level.regrow)
      for (const item of this.world.items)
        if (
          item.collected &&
          this.time - (item.collectedAt ?? 0) >= this.level.regrow
        )
          item.collected = false;
    updateMarket(this, dt);
    updateShadows(this, dt);
    if (this.profile.upgrades.lens)
      for (const visitor of this.world.customers)
        visitor.interactionRadius = 72;
    this.target = findInteraction(this.player, this.world);
    this.notice.ttl = Math.max(0, this.notice.ttl - dt);
    this.effects = this.effects.filter((e) => this.time - e.start < 1.5);
  }
  act() {
    if (this.paused || this.dead) return null;
    this.target = findInteraction(this.player, this.world);
    const target = this.target;
    if (!target)
      return this.feedback({
        ok: false,
        message: "Walk close to a glowing object or a neighbor, then press E.",
      });
    let result;
    if (target.kind === "craft") {
      this.openCraft = true;
      return { ok: true, panel: "craft" };
    }
    if (target.kind === "memory") {
      target.done = true;
      result = {
        ok: true,
        effect: "memory",
        message: `Memory found · “${target.line}”`,
      };
    } else if (target.kind === "firefly") {
      target.done = true;
      result = {
        ok: true,
        effect: "firefly",
        message: `A firefly found its way home. ${this.fireflyCount}/${this.level.flies}`,
      };
    } else if (target.kind === "rune") {
      if (target.rune === this.runeStep) {
        target.done = true;
        this.runeStep++;
        result = {
          ok: true,
          effect: "rune",
          message:
            this.runeStep === 3
              ? "The river song is complete. The River Lantern is unlocked."
              : `${target.name} answers. Remember the next note.`,
        };
      } else {
        this.runeStep = 0;
        this.world.interactables
          .filter((t) => t.kind === "rune")
          .forEach((t) => (t.done = false));
        result = {
          ok: false,
          message: "The stones fall quiet. Try LEAF, then MOON, then STAR.",
        };
      }
    } else if (target.kind === "npc") {
      if (this.products.tea >= 2 && this.products.jam >= 1) {
        this.products.tea -= 2;
        this.products.jam--;
        this.delivered = true;
        target.done = true;
        result = {
          ok: true,
          effect: "gift",
          message:
            "Nori: “You remembered! Two teas and a little jam. Stay a while.”",
        };
      } else
        result = {
          ok: false,
          message:
            "Nori: “Could you bring me two Moonberry Teas and one Starlit Jam?”",
        };
    } else if (target.kind === "signal") {
      if (this.products.charm > 0) {
        this.products.charm--;
        target.done = true;
        result = {
          ok: true,
          effect: "light",
          message: `${target.name} restored. ${this.signalCount}/3 signals ready.`,
        };
      } else
        result = {
          ok: false,
          message: "This signal station needs one Lantern Charm.",
        };
    } else if (target.kind === "customer") result = serve(this, target);
    else if (target.kind === "heartlight") {
      if (this.objectivesDone) {
        this.heartlight = true;
        target.done = true;
        result = {
          ok: true,
          effect: "finale",
          message: "The Heartlight wakes. Every small light mattered.",
        };
      } else
        result = {
          ok: false,
          message:
            this.level.type === "beacon"
              ? "Repair three signal stations and light every lamp first."
              : "The Heartlight needs three lanterns, five fireflies and four happy visitors.",
        };
    } else if (
      target.kind === "lantern" &&
      ["runes", "beacon"].includes(this.level.type) &&
      target.id === "river" &&
      (this.level.type === "beacon" ? this.signalCount < 3 : this.runeStep < 3)
    )
      result = {
        ok: false,
        message:
          this.level.type === "beacon"
            ? "Restore all three signal stations to unlock this lamp."
            : "This lantern is sealed by the river song. LEAF → MOON → STAR.",
      };
    else if (
      target.kind === "lantern" &&
      this.level.type === "festival" &&
      !this.products.charm
    )
      result = {
        ok: false,
        message:
          "This festival lantern needs one Lantern Charm from the worktable.",
      };
    else {
      result = interact(this, target);
      if (
        result.ok &&
        target.kind === "lantern" &&
        this.level.type === "festival"
      )
        this.products.charm--;
      if (result.ok && target.kind === "item") target.collectedAt = this.time;
    }
    if (
      result.ok &&
      target.kind === "lantern" &&
      allLampsLit(this) &&
      banishShadows(this)
    )
      result.message += " The shadows vanish in the lamplight.";
    return this.feedback(result);
  }
  craft(id) {
    if (this.dead)
      return { ok: false, message: "Restart the level to continue." };
    return this.feedback(craft(this, id));
  }
  unpack(id) {
    if (this.dead)
      return { ok: false, message: "Restart the level to continue." };
    return this.feedback(unpack(this, id));
  }
  feedback(result) {
    this.notice = { text: result.message, ttl: 6 };
    if (result.ok && this.target)
      this.effects.push({
        x: this.target.x,
        y: this.target.y,
        start: this.time,
        type: result.effect ?? "collect",
      });
    if (
      !this.dead &&
      !this.completed &&
      this.objectivesDone &&
      (!["festival", "beacon"].includes(this.level.type) || this.heartlight)
    )
      this.finish();
    // Optional memories found after completion can improve the secret star once.
    if (this.completed && result.ok && this.target?.kind === "memory")
      this.updateReward();
    return result;
  }
  die() {
    if (this.dead || this.completed) return;
    this.dead = true;
    this.paused = true;
    this.openCraft = false;
    this.notice = {
      text: "The shadows caught the Keeper. Restart this level to try again.",
      ttl: 6,
    };
  }
  finish() {
    this.completed = true;
    this.finishTime = this.time;
    this.updateReward();
  }
  updateReward() {
    const stars =
        1 +
        Number(this.memoryCount === 2) +
        Number(this.finishTime <= this.level.par),
      previous = this.profile.stars[this.levelIndex];
    const earned =
      previous === 0 ? 20 + stars * 5 : Math.max(0, stars - previous) * 5;
    this.profile.coins += earned;
    this.profile.stars[this.levelIndex] = Math.max(previous, stars);
    this.profile.unlocked = Math.max(
      this.profile.unlocked,
      Math.min(LEVELS.length - 1, this.levelIndex + 1),
    );
    this.result = {
      stars,
      earned: (this.result?.earned ?? 0) + earned,
      time: this.finishTime,
      memories: this.memoryCount,
      final: this.levelIndex === LEVELS.length - 1,
    };
  }
  snapshot() {
    return {
      version: 1,
      profile: structuredClone(this.profile),
      run: {
        index: this.levelIndex,
        time: this.time,
        player: { x: this.player.x, y: this.player.y },
        view: { ...this.view },
        bag: { ...this.inventory.counts },
        storage: { ...this.storage },
        products: { ...this.products },
        discovered: [...this.discovered],
        lit: this.world.lanterns.filter((l) => l.isLit).map((l) => l.id),
        items: this.world.items
          .filter((i) => i.collected)
          .map((i) => ({ id: i.id, at: i.collectedAt ?? 0 })),
        done: this.world.interactables.filter((t) => t.done).map((t) => t.id),
        runeStep: this.runeStep,
        delivered: this.delivered,
        heartlight: this.heartlight,
        crafted: this.crafted,
        served: this.served,
        completed: this.completed,
        dead: this.dead,
        finishTime: this.finishTime ?? null,
        result: this.result,
        visitorSerial: this.visitorSerial,
        bestCombo: this.bestCombo,
        shadows: this.shadows.map((s) => ({ x: s.x, y: s.y })),
        customers: this.world.customers.map((c) => ({ ...c })),
      },
    };
  }
  restore(snapshot) {
    this.profile = structuredClone(snapshot.profile);
    this.startLevel(snapshot.run.index);
    const r = snapshot.run;
    this.time = r.time;
    if (r.view) {
      this.view = { ...r.view };
      this.player.facing = {
        x: Math.sin(this.view.yaw),
        y: -Math.cos(this.view.yaw),
      };
    }
    Object.assign(this.inventory.counts, r.bag);
    Object.assign(this.storage, r.storage);
    Object.assign(this.products, r.products);
    this.discovered = new Set(r.discovered);
    this.world.lanterns.forEach((l) => (l.isLit = r.lit.includes(l.id)));
    this.world.items.forEach((i) => {
      const saved = r.items.find((s) => s.id === i.id);
      i.collected = Boolean(saved);
      if (saved) i.collectedAt = saved.at;
    });
    this.world.interactables.forEach((t) => (t.done = r.done.includes(t.id)));
    for (const key of [
      "runeStep",
      "delivered",
      "heartlight",
      "crafted",
      "served",
      "completed",
      "finishTime",
      "result",
      "visitorSerial",
      "bestCombo",
    ])
      this[key] = r[key];
    this.world.customers = r.customers.map((c) => ({ ...c }));
    if (canStand(this.player, r.player.x, r.player.y, this.world))
      Object.assign(this.player, r.player);
    this.dead = r.dead ?? false;
    this.paused = this.dead;
    setupShadows(this, r.shadows);
    this.notice = {
      text: "Welcome back, Keeper. Your evening is just where you left it.",
      ttl: 6,
    };
  }
}
