import test from "node:test";
import assert from "node:assert/strict";
import { LIGHT_RADIUS, inLamplight } from "../js/adventure/Shadows.js";
import { Adventure } from "../js/adventure/Adventure.js";
import { LEVELS, RECIPES } from "../js/adventure/content.js";
import { parseSave, SaveSystem, SAVE_KEY } from "../js/adventure/SaveSystem.js";
import { availableIngredients } from "../js/adventure/Crafting.js";
import { canStand, moveWithCollisions } from "../js/systems/CollisionSystem.js";
import { findInteraction } from "../js/systems/InteractionSystem.js";
import { serve, updateMarket } from "../js/adventure/Market.js";
const objects = (g) => [
  ...g.world.items,
  ...g.world.lanterns,
  ...g.world.interactables,
  g.world.depot,
  ...g.world.customers,
];
function advance(g, seconds) {
  for (let t = 0; t < seconds; t += 0.05) g.update(0.05, {});
}
function route(g, target) {
  const step = 8,
    key = (p) => `${p.x},${p.y}`,
    start = {
      x: Math.round(g.player.x / step) * step,
      y: Math.round(g.player.y / step) * step,
    };
  assert.ok(canStand(g.player, start.x, start.y, g.world), "valid path start");
  const queue = [start],
    parent = new Map([[key(start), null]]);
  let end = null;
  for (let index = 0; index < queue.length; index++) {
    const p = queue[index];
    if (
      Math.hypot(p.x - target.x, p.y - target.y) <
        target.interactionRadius * 0.65 &&
      findInteraction(p, g.world)?.id === target.id
    ) {
      end = p;
      break;
    }
    for (const [dx, dy] of [
      [8, 0],
      [-8, 0],
      [0, 8],
      [0, -8],
    ]) {
      const n = { x: p.x + dx, y: p.y + dy };
      if (parent.has(key(n)) || !canStand(g.player, n.x, n.y, g.world))
        continue;
      const probe = { ...g.player, x: p.x, y: p.y };
      moveWithCollisions(probe, dx, dy, g.world);
      if (Math.hypot(probe.x - n.x, probe.y - n.y) > 0.01) continue;
      parent.set(key(n), p);
      queue.push(n);
    }
  }
  assert.ok(end, `${g.level.id}: ${target.id} reachable`);
  const path = [];
  for (let p = end; p; p = parent.get(key(p))) path.unshift(p);
  return path;
}
function walk(g, id) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const target = objects(g).find((o) => o.id === id);
    assert.ok(target, id);
    for (const p of route(g, target)) {
      const dx = p.x - g.player.x,
        dy = p.y - g.player.y;
      // Navigation uses the same movement system and advances actual game time.
      moveWithCollisions(g.player, dx, dy, g.world);
      g.update(Math.hypot(dx, dy) / 110, {});
      assert.ok(canStand(g.player, g.player.x, g.player.y, g.world));
    }
    if (findInteraction(g.player, g.world)?.id === id) return;
  }
  assert.fail(`Could not catch moving target ${id}`);
}
function action(g, id) {
  walk(g, id);
  const r = g.act();
  assert.equal(r.ok, true, `${id}: ${r.message}`);
  return r;
}
function gatherFor(g, id) {
  for (const [type, n] of Object.entries(RECIPES[id].cost)) {
    for (
      let attempts = 0;
      availableIngredients(g, type) < n && attempts < 30;
      attempts++
    ) {
      if (g.inventory.total === g.inventory.capacity) action(g, "depot");
      const item = g.world.items.find((i) => i.type === type && !i.collected);
      if (!item) {
        advance(g, 11);
        continue;
      }
      action(g, item.id);
    }
    assert.ok(availableIngredients(g, type) >= n, `enough ${type}`);
  }
  walk(g, "worktable");
  assert.ok(g.craft(id).ok);
}
function market(g) {
  for (
    let attempts = 0;
    g.served < g.level.serve && attempts < 35;
    attempts++
  ) {
    advance(g, 5);
    let ready = g.world.customers.find(
      (c) => c.state === "waiting" && g.products[c.order],
    );
    if (!ready) {
      const c = g.world.customers.find((c) => c.state === "waiting");
      if (!c) continue;
      gatherFor(g, c.order);
      ready = g.world.customers.find(
        (c) => c.state === "waiting" && g.products[c.order],
      );
    }
    if (ready) {
      walk(g, ready.id);
      if (g.products[ready.order]) assert.ok(g.act().ok);
    }
  }
  assert.equal(g.served, g.level.serve, "required customers served");
}

test("eight distinct level layouts have reachable objectives and supplies", () => {
  for (let i = 0; i < LEVELS.length; i++) {
    const g = new Adventure();
    g.profile.unlocked = LEVELS.length - 1;
    g.startLevel(i);
    assert.ok(canStand(g.player, g.player.x, g.player.y, g.world));
    for (const t of objects(g)) route(g, t);
  }
});
test("crafting validates all inputs and consumes bag then storage atomically", () => {
  const g = new Adventure();
  g.profile.unlocked = 2;
  g.startLevel(2);
  walk(g, "worktable");
  g.inventory.add("emberleaf", 1);
  g.storage.emberleaf = 1;
  g.storage.moonberry = 1;
  assert.ok(g.craft("tea").ok);
  assert.equal(g.inventory.total, 0);
  assert.equal(g.storage.emberleaf, 0);
  assert.equal(g.storage.moonberry, 0);
  assert.equal(g.products.tea, 1);
  const before = JSON.stringify(g.products);
  assert.equal(g.craft("tea").ok, false);
  assert.equal(JSON.stringify(g.products), before);
  g.player.x = 560;
  g.player.y = 422;
  g.storage.emberleaf = 10;
  g.storage.moonberry = 10;
  assert.equal(g.craft("tea").ok, false);
  assert.equal(g.storage.emberleaf, 10);
});
test("full product trays can always be unpacked without ingredient loss", () => {
  const g = new Adventure();
  g.profile.unlocked = 2;
  g.startLevel(2);
  walk(g, "worktable");
  g.products.jam = 12;
  assert.equal(g.craft("tea").ok, false);
  assert.ok(g.unpack("jam").ok);
  assert.equal(g.products.jam, 11);
  assert.equal(g.storage.moonberry, 2);
  assert.equal(g.storage.emberleaf, 1);
  assert.equal(g.unpack("tea").ok, false);
});
test("rune mistakes reset the sequence without consuming resources", () => {
  const g = new Adventure();
  g.profile.unlocked = 3;
  g.startLevel(3);
  g.shadows = []; // Isolate this subsystem; survival is tested below.
  action(g, "rune-leaf");
  walk(g, "rune-star");
  assert.equal(g.act().ok, false);
  assert.equal(g.runeStep, 0);
  assert.equal(g.inventory.total, 0);
  walk(g, "river");
  assert.equal(g.act().ok, false);
  for (const id of ["rune-leaf", "rune-moon", "rune-star"]) action(g, id);
  action(g, "river");
  assert.ok(g.world.lanterns.find((l) => l.id === "river").isLit);
});
test("resources regrow in crafting levels; finite first chapter pickups stay collected", () => {
  const g = new Adventure();
  action(g, "pickup-0");
  advance(g, 20);
  assert.equal(g.world.items[0].collected, true);
  g.profile.unlocked = 2;
  g.startLevel(2);
  g.shadows = []; // Isolate this subsystem; survival is tested below.
  action(g, "pickup-0");
  advance(g, 11);
  assert.equal(g.world.items[0].collected, false);
});
test("sprinting consumes stamina, recovers, and pause freezes all clocks", () => {
  const g = new Adventure();
  g.update(0.1, { KeyD: true, ShiftLeft: true });
  assert.ok(g.stamina < 100);
  assert.equal(g.player.speed, 165);
  g.update(0.2, {});
  assert.equal(g.stamina, 100);
  g.paused = true;
  const time = g.time;
  g.update(5, { KeyD: true });
  assert.equal(g.time, time);
});
test("levels are locked, upgrades cost once, and lens applies without stacking", () => {
  const g = new Adventure();
  assert.equal(g.startLevel(1), false);
  assert.equal(g.buyUpgrade("boots"), false);
  g.profile.coins = 100;
  assert.ok(g.buyUpgrade("satchel"));
  assert.equal(g.inventory.capacity, 15);
  assert.equal(g.profile.coins, 75);
  assert.equal(g.buyUpgrade("satchel"), false);
  const range = g.world.items[0].interactionRadius;
  assert.ok(g.buyUpgrade("lens"));
  g.applyUpgrades();
  assert.equal(g.world.items[0].interactionRadius, range + 14);
});
test("completion/replay rewards are idempotent; better stars earn only the difference", () => {
  const g = new Adventure();
  g.time = 999;
  g.finish();
  assert.equal(g.profile.coins, 25);
  g.updateReward();
  assert.equal(g.profile.coins, 25);
  g.startLevel(0);
  g.time = 20;
  g.finish();
  assert.equal(g.profile.coins, 30);
  g.world.interactables
    .filter((t) => t.kind === "memory")
    .forEach((t) => (t.done = true));
  g.updateReward();
  assert.equal(g.profile.coins, 35);
  g.updateReward();
  assert.equal(g.profile.coins, 35);
  assert.equal(g.profile.stars[0], 3);
});
test("customer state machine walks, waits, changes requests and departs once", () => {
  const g = new Adventure();
  g.profile.unlocked = 4;
  g.startLevel(4);
  g.shadows = []; // Isolate this subsystem; survival is tested below.
  advance(g, 8);
  const c = g.world.customers[0];
  assert.equal(c.state, "waiting");
  const previous = c.order;
  advance(g, 66);
  assert.notEqual(c.order, previous);
  assert.equal(serve(g, c).ok, false);
  g.products[c.order] = 1;
  assert.ok(serve(g, c).ok);
  assert.equal(g.served, 1);
  assert.equal(serve(g, c).ok, false);
  assert.equal(g.served, 1);
  advance(g, 8);
  assert.ok(!g.world.customers.includes(c));
});
test("served targets stop accepting extra orders and festival requires the final Heartlight", () => {
  const g = new Adventure();
  g.profile.unlocked = LEVELS.length - 1;
  g.startLevel(5);
  g.served = 4;
  g.products.tea = 1;
  assert.equal(serve(g, { state: "waiting", order: "tea" }).ok, false);
  g.world.lanterns.forEach((l) => (l.isLit = true));
  g.world.interactables
    .filter((t) => t.kind === "firefly")
    .forEach((t) => (t.done = true));
  assert.ok(g.objectivesDone);
  assert.equal(g.completed, false);
  action(g, "heartlight");
  assert.ok(g.completed);
  assert.equal(g.result.final, false);
});
test("saved state resumes world, recipes, upgrades and progress exactly", () => {
  const g = new Adventure();
  g.profile.unlocked = 4;
  g.startLevel(4);
  g.profile.coins = 40;
  g.buyUpgrade("satchel");
  action(g, "pickup-0");
  g.products.jam = 2;
  advance(g, 8);
  const data = parseSave(JSON.stringify(g.snapshot()));
  assert.ok(data);
  const copy = new Adventure();
  copy.restore(data);
  assert.deepEqual(copy.snapshot(), g.snapshot());
  const map = new Map(),
    storage = { getItem: (k) => map.get(k), setItem: (k, v) => map.set(k, v) },
    saves = new SaveSystem(storage);
  assert.ok(saves.save(g));
  assert.ok(saves.load());
  assert.ok(map.has(SAVE_KEY));
});
test("invalid saves and storage errors do not crash the game", () => {
  for (const text of ["", null, "{bad", "{}", "null", "[]"])
    assert.equal(parseSave(text), null);
  const g = new Adventure(),
    bad = g.snapshot();
  bad.run.bag.emberleaf = -2;
  assert.equal(parseSave(JSON.stringify(bad)), null);
  const bad2 = g.snapshot();
  bad2.run.customers = [{ name: "<script>" }];
  assert.equal(parseSave(JSON.stringify(bad2)), null);
  const saves = new SaveSystem({
    getItem() {
      throw Error("blocked");
    },
    setItem() {
      throw Error("full");
    },
  });
  assert.equal(saves.load(), null);
  assert.equal(saves.save(g), false);
  assert.equal(saves.status, "unavailable");
});
test("a completed level and the next fresh level both produce valid resumable saves", () => {
  const g = new Adventure();
  g.time = 120;
  g.finish();
  assert.ok(parseSave(JSON.stringify(g.snapshot())));
  g.startLevel(1);
  assert.equal(g.finishTime, null);
  assert.ok(parseSave(JSON.stringify(g.snapshot())));
});
test("all eight quest paths complete with real resource gathering and crafting (encounters isolated)", () => {
  const g = new Adventure();
  for (let level = 0; level < LEVELS.length; level++) {
    assert.ok(g.startLevel(level));
    g.shadows = []; // Resource/progression regression. Lethal pursuit is covered separately.
    for (const t of g.world.interactables.filter((t) => t.kind === "memory"))
      action(g, t.id);
    if (level === 3)
      for (const id of ["rune-leaf", "rune-moon", "rune-star"]) action(g, id);
    if (level === 7)
      for (const t of g.world.interactables.filter(
        (t) => t.kind === "signal",
      )) {
        gatherFor(g, "charm");
        action(g, t.id);
      }
    for (const l of g.world.lanterns) {
      if (level === 5) gatherFor(g, "charm");
      action(g, l.id);
    }
    if (level === 0) {
      for (const item of g.world.items) {
        if (g.inventory.total === g.inventory.capacity) action(g, "depot");
        action(g, item.id);
      }
      action(g, "depot");
    }
    for (const t of g.world.interactables.filter((t) => t.kind === "firefly"))
      action(g, t.id);
    if (level === 2) {
      gatherFor(g, "tea");
      gatherFor(g, "tea");
      gatherFor(g, "jam");
      action(g, "nori");
    }
    if (g.level.serve) market(g);
    if (level === 5) action(g, "heartlight");
    if (level === 7) action(g, "dawn-beacon");
    assert.ok(g.completed, LEVELS[level].title);
    assert.ok(g.profile.stars[level] >= 2);
    assert.ok(parseSave(JSON.stringify(g.snapshot())));
  }
  assert.equal(g.profile.unlocked, 7);
  assert.equal(g.profile.stars.length, 8);
  assert.ok(g.result.final);
});
test("shadows navigate obstacles and kill an unprotected Keeper in all eight levels", () => {
  for (let level = 0; level < 8; level++) {
    const g = new Adventure();
    g.profile.unlocked = 7;
    g.startLevel(level);
    for (let frame = 0; frame < 1000 && !g.dead; frame++) {
      g.update(0.05, {});
      assert.ok(g.shadows.every((s) => canStand(s, s.x, s.y, g.world)));
    }
    assert.equal(g.dead, true, `level ${level} lethal pursuit`);
    assert.equal(g.paused, true);
    const time = g.time,
      position = { x: g.player.x, y: g.player.y };
    g.update(2, { KeyD: true });
    assert.equal(g.time, time);
    assert.equal(g.player.x, position.x);
    assert.equal(g.act(), null);
  }
});
test("one lamp creates shelter and repels shadows without deleting them", () => {
  const g = new Adventure();
  action(g, "hearth");
  assert.equal(g.litCount, 1);
  assert.equal(g.shadows.length, 2);
  assert.ok(inLamplight(g, g.player));
  Object.assign(g.shadows[0], { x: g.player.x, y: g.player.y, waypoint: null });
  advance(g, 15);
  assert.equal(g.dead, false);
  assert.equal(g.shadows.length, 2);
  assert.ok(
    g.shadows.every((s) => !inLamplight(g, s, LIGHT_RADIUS + 8)),
    "shadows flee and stay outside the golden area",
  );
  assert.ok(g.shadows.every((s) => canStand(s, s.x, s.y, g.world)));
});
test("only the final lamp banishes shadows; pause and reload preserve the rule", () => {
  const g = new Adventure();
  g.paused = true;
  const pos = g.snapshot().run.shadows;
  advance(g, 2);
  assert.deepEqual(g.snapshot().run.shadows, pos);
  g.paused = false;
  action(g, "hearth");
  const loaded = new Adventure();
  loaded.restore(parseSave(JSON.stringify(g.snapshot())));
  assert.equal(loaded.shadows.length, 2);
  g.world.lanterns.find((l) => l.id === "river").isLit = true;
  action(g, "garden");
  assert.equal(g.shadows.length, 0);
  loaded.restore(parseSave(JSON.stringify(g.snapshot())));
  assert.equal(loaded.shadows.length, 0);
  loaded.startLevel(0);
  assert.equal(loaded.shadows.length, 2);
});
test("failed festival lighting keeps shadows, and a single charm creates only one refuge", () => {
  const g = new Adventure();
  g.profile.unlocked = 7;
  g.startLevel(5);
  walk(g, "garden");
  assert.equal(g.act().ok, false);
  assert.equal(g.shadows.length, 3);
  g.products.charm = 1;
  assert.equal(g.act().ok, true);
  assert.equal(g.shadows.length, 3);
  assert.equal(g.products.charm, 0);
});
test("death persists until restart; permanent progress stays while run supplies reset", () => {
  const g = new Adventure();
  g.profile.coins = 40;
  g.profile.stars[0] = 2;
  g.inventory.add("emberleaf", 2);
  Object.assign(g.shadows[0], { x: g.player.x, y: g.player.y });
  g.update(0.05, {});
  assert.ok(g.dead);
  assert.equal(g.craft("tea").ok, false);
  assert.equal(g.buyUpgrade("boots"), false);
  const loaded = new Adventure();
  loaded.restore(parseSave(JSON.stringify(g.snapshot())));
  assert.ok(loaded.dead);
  assert.ok(loaded.paused);
  loaded.startLevel(0);
  assert.equal(loaded.dead, false);
  assert.equal(loaded.inventory.total, 0);
  assert.equal(loaded.profile.coins, 40);
  assert.equal(loaded.profile.stars[0], 2);
});
test("legacy six-level completion unlocks the orchard without losing old progress", () => {
  const g = new Adventure();
  g.profile.unlocked = 5;
  g.startLevel(5);
  g.profile.stars = [2, 2, 2, 2, 2, 2];
  g.completed = true;
  g.finishTime = 100;
  g.time = 100;
  g.result = { stars: 2, time: 100, earned: 30, memories: 0, final: true };
  const data = parseSave(JSON.stringify(g.snapshot()));
  assert.equal(data.profile.stars.length, 8);
  assert.equal(data.profile.unlocked, 6);
  assert.equal(data.run.result.final, false);
  const loaded = new Adventure();
  loaded.restore(data);
  assert.equal(loaded.litCount, 3);
  assert.equal(loaded.shadows.length, 0);
  assert.ok(loaded.startLevel(6));
  assert.equal(loaded.startLevel(7), false);
});

test("shadow positions survive saves; older saves migrate and invalid coordinates are rejected", () => {
  const g = new Adventure();
  advance(g, 4);
  const data = parseSave(JSON.stringify(g.snapshot())),
    loaded = new Adventure();
  loaded.restore(data);
  assert.deepEqual(loaded.snapshot().run.shadows, data.run.shadows);
  delete data.run.shadows;
  assert.ok(parseSave(JSON.stringify(data)));
  loaded.restore(data);
  assert.equal(loaded.shadows.length, 2);
  data.run.shadows = [{ x: -1, y: 100 }];
  assert.equal(parseSave(JSON.stringify(data)), null);
});

test("a live first-level route lights every lamp and survives without disabling pursuit", () => {
  const orders = [
    ["hearth", "river", "garden"],
    ["hearth", "garden", "river"],
    ["garden", "hearth", "river"],
    ["garden", "river", "hearth"],
    ["river", "hearth", "garden"],
    ["river", "garden", "hearth"],
  ];
  let survivor;
  for (const order of orders) {
    const g = new Adventure();
    for (const id of order) {
      walk(g, id);
      if (g.dead) break;
      assert.equal(g.act().ok, true);
    }
    if (!g.dead && g.litCount === 3) {
      survivor = g;
      break;
    }
  }
  assert.ok(
    survivor,
    "at least one direct walking route survives the live encounter",
  );
  assert.equal(survivor.shadows.length, 0);
  for (const item of survivor.world.items) {
    if (survivor.inventory.total === survivor.inventory.capacity)
      action(survivor, "depot");
    action(survivor, item.id);
  }
  action(survivor, "depot");
  assert.ok(survivor.completed);
});
