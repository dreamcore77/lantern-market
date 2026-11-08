import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/core/Game.js";
import { Inventory } from "../js/systems/InventorySystem.js";
import { createPlayer, updatePlayer } from "../js/entities/Player.js";
import {
  createLantern,
  tryLightLantern,
  isNearLantern,
} from "../js/entities/Lantern.js";
import {
  canStand,
  moveWithCollisions,
  overlaps,
  hasLineOfSight,
} from "../js/systems/CollisionSystem.js";
import {
  canInteract,
  findInteraction,
  interact,
} from "../js/systems/InteractionSystem.js";
import { ITEM_IDS } from "../js/data/items.js";
const empty = { width: 1120, height: 720, obstacles: [] };

test("30 / 60 / 144 fps movement covers the same distance", () => {
  for (const fps of [30, 60, 144]) {
    const p = createPlayer(1120);
    for (let i = 0; i < fps; i++)
      updatePlayer(p, { ArrowRight: true }, 1 / fps, empty);
    assert.ok(Math.abs(p.x - 740) < 1e-6);
  }
});
test("diagonal normalization, opposite keys and release", () => {
  const p = createPlayer(1120),
    start = { ...p };
  updatePlayer(p, { KeyD: true, KeyS: true }, 0.5, empty);
  assert.ok(Math.abs(Math.hypot(p.x - start.x, p.y - start.y) - 90) < 1e-6);
  const before = { ...p };
  updatePlayer(p, { KeyA: true, KeyD: true, KeyW: true, KeyS: true }, 1, empty);
  assert.equal(p.x, before.x);
  assert.equal(p.y, before.y);
  updatePlayer(p, {}, 1, empty);
  assert.equal(p.x, before.x);
  assert.equal(p.moving, false);
});
test("WASD and arrow controls agree", () => {
  const p = createPlayer(1120),
    q = createPlayer(1120);
  updatePlayer(p, { ArrowRight: true }, 0.1, empty);
  updatePlayer(q, { KeyD: true }, 0.1, empty);
  assert.equal(p.x, q.x);
});
test("AABB touching allowed; overlap rejected", () => {
  const a = { x: 10, y: 10, width: 20, height: 20 };
  assert.equal(overlaps(a, { x: 30, y: 10, width: 5, height: 5 }), false);
  assert.equal(overlaps(a, { x: 29, y: 10, width: 5, height: 5 }), true);
});
test("large movements cannot tunnel through thin walls", () => {
  const p = { x: 100, y: 200, collisionRadius: 12 },
    w = { ...empty, obstacles: [{ x: 180, y: 100, width: 8, height: 300 }] };
  moveWithCollisions(p, 600, 0, w);
  assert.ok(p.x <= 168 && p.x >= 164);
  assert.ok(canStand(p, p.x, p.y, w));
});
test("wall sliding remains possible", () => {
  const p = { x: 166, y: 200, collisionRadius: 12 },
    w = { ...empty, obstacles: [{ x: 180, y: 100, width: 30, height: 400 }] };
  moveWithCollisions(p, 60, 60, w);
  assert.ok(p.x <= 168);
  assert.ok(p.y >= 259);
});
test("all four world edges contain the player", () => {
  for (const [dx, dy] of [
    [-3000, 0],
    [3000, 0],
    [0, -3000],
    [0, 3000],
  ]) {
    const p = createPlayer(1120);
    moveWithCollisions(p, dx, dy, empty);
    assert.ok(canStand(p, p.x, p.y, empty));
  }
});
test("lantern exact radius, remote failure and one-time activation", () => {
  const l = createLantern("test", "Test", 200, 200),
    p = { x: 278, y: 200 };
  assert.ok(isNearLantern(p, l));
  assert.equal(isNearLantern({ x: 278.01, y: 200 }, l), false);
  assert.equal(tryLightLantern({ x: 400, y: 400 }, l), false);
  assert.equal(l.isLit, false);
  assert.equal(tryLightLantern(p, l), true);
  assert.equal(tryLightLantern(p, l), false);
});
test("line of sight prevents interaction through walls", () => {
  const l = createLantern("test", "Test", 200, 200),
    p = { x: 150, y: 200 },
    walls = [{ id: "wall", x: 170, y: 180, width: 10, height: 40 }];
  assert.equal(hasLineOfSight(p, l, walls), false);
  assert.equal(tryLightLantern(p, l, walls), false);
  assert.ok(hasLineOfSight({ x: 200, y: 250 }, l, walls));
});
test("bag has three item types and a nine-unit capacity", () => {
  const bag = new Inventory();
  for (const id of ITEM_IDS) assert.ok(bag.add(id, 3));
  assert.equal(bag.total, 9);
  assert.equal(bag.add("emberleaf"), false);
  assert.equal(bag.total, 9);
});
test("invalid inventory input changes nothing", () => {
  const bag = new Inventory();
  for (const amount of [0, -1, 1.5, NaN, Infinity])
    assert.equal(bag.add("emberleaf", amount), false);
  assert.equal(bag.add("unknown"), false);
  assert.equal(bag.total, 0);
  assert.throws(() => new Inventory(0), RangeError);
});
test("full bag leaves pickup on map, retry succeeds after depositing", () => {
  const g = new Game(),
    item = g.world.items[0];
  g.player.x = item.x;
  g.player.y = item.y + 30;
  g.inventory.add("emberleaf", 9);
  assert.equal(interact(g, item).ok, false);
  assert.equal(item.collected, false);
  assert.equal(g.discovered.size, 0);
  assert.equal(g.inventory.total, 9);
  g.inventory.depositInto(g.storage);
  assert.equal(interact(g, item).ok, true);
  assert.equal(item.collected, true);
  assert.equal(g.inventory.total, 1);
  assert.equal(interact(g, item).ok, false);
  assert.equal(g.inventory.total, 1);
});
test("remote pickup leaves all state unchanged", () => {
  const g = new Game(),
    item = g.world.items[0];
  assert.equal(interact(g, item).ok, false);
  assert.equal(item.collected, false);
  assert.equal(g.inventory.total, 0);
});
test("deposit requires proximity, preserves counts, and is repeat safe", () => {
  const g = new Game();
  g.inventory.add("emberleaf", 3);
  g.inventory.add("moonberry", 2);
  assert.equal(interact(g, g.world.depot).ok, false);
  g.player.x = 576;
  g.player.y = 645;
  assert.equal(interact(g, g.world.depot).ok, true);
  assert.equal(g.storage.emberleaf, 3);
  assert.equal(g.storage.moonberry, 2);
  assert.equal(g.inventory.total, 0);
  assert.equal(interact(g, g.world.depot).ok, false);
  assert.equal(g.storage.emberleaf, 3);
});
test("prompt and action share the same validity rules", () => {
  const g = new Game();
  g.player.x = 349;
  g.player.y = 290;
  const target = findInteraction(g.player, g.world);
  assert.equal(target.id, "hearth");
  assert.ok(canInteract(g.player, target, g.world));
  assert.equal(g.act().ok, true);
  assert.notEqual(findInteraction(g.player, g.world)?.id, "hearth");
});
test("new games do not share mutable state", () => {
  const a = new Game(),
    b = new Game();
  a.world.lanterns[0].isLit = true;
  a.world.items[0].collected = true;
  a.inventory.add("emberleaf");
  assert.equal(b.litCount, 0);
  assert.equal(b.world.items[0].collected, false);
  assert.equal(b.inventory.total, 0);
});
test("pause freezes simulation and blocks actions", () => {
  const g = new Game();
  g.paused = true;
  const x = g.player.x;
  g.update(1, { KeyD: true });
  assert.equal(g.player.x, x);
  assert.equal(g.time, 0);
  assert.equal(g.act(), null);
});
test("reset restores lanterns, items, inventory and flags", () => {
  const g = new Game();
  g.inventory.add("emberleaf");
  g.storage.moonberry = 3;
  g.world.lanterns[0].isLit = true;
  g.world.items[0].collected = true;
  g.debug = true;
  g.completed = true;
  g.paused = true;
  g.reset();
  assert.equal(g.inventory.total, 0);
  assert.equal(g.storage.moonberry, 0);
  assert.equal(g.litCount, 0);
  assert.equal(g.world.items.filter((i) => i.collected).length, 0);
  assert.equal(g.completed, false);
  assert.equal(g.paused, false);
  assert.equal(g.debug, false);
});

// Test-only breadth-first search validates map reachability. It is not in-game AI.
function walkToTarget(g, target) {
  const step = 8,
    start = {
      x: Math.round(g.player.x / step) * step,
      y: Math.round(g.player.y / step) * step,
    };
  assert.ok(canStand(g.player, start.x, start.y, g.world));
  const key = (p) => `${p.x},${p.y}`,
    queue = [start],
    parents = new Map([[key(start), null]]);
  let goal = null;
  for (let index = 0; index < queue.length; index++) {
    const p = queue[index];
    if (findInteraction(p, g.world)?.id === target.id) {
      goal = p;
      break;
    }
    for (const [dx, dy] of [
      [step, 0],
      [-step, 0],
      [0, step],
      [0, -step],
    ]) {
      const n = { x: p.x + dx, y: p.y + dy };
      if (parents.has(key(n)) || !canStand(g.player, n.x, n.y, g.world))
        continue;
      const probe = { ...g.player, x: p.x, y: p.y };
      moveWithCollisions(probe, dx, dy, g.world);
      if (Math.hypot(probe.x - n.x, probe.y - n.y) > 0.01) continue;
      parents.set(key(n), p);
      queue.push(n);
    }
  }
  assert.ok(goal, `${target.id} must be reachable from ${key(start)}`);
  const path = [];
  for (let p = goal; p; p = parents.get(key(p))) path.unshift(p);
  for (const point of path) {
    moveWithCollisions(
      g.player,
      point.x - g.player.x,
      point.y - g.player.y,
      g.world,
    );
    assert.ok(Math.hypot(g.player.x - point.x, g.player.y - point.y) < 0.01);
  }
  assert.equal(findInteraction(g.player, g.world)?.id, target.id);
}
test("complete playthrough: actual movement reaches all lights, all 12 pickups and stall", () => {
  const g = new Game();
  assert.ok(canStand(g.player, g.player.x, g.player.y, g.world));
  for (const l of g.world.lanterns) {
    walkToTarget(g, l);
    assert.equal(g.act().ok, true);
  }
  for (const item of g.world.items) {
    if (g.inventory.total === 9) {
      walkToTarget(g, g.world.depot);
      assert.equal(g.act().ok, true);
    }
    walkToTarget(g, item);
    assert.equal(g.act().ok, true);
  }
  walkToTarget(g, g.world.depot);
  assert.equal(g.act().ok, true);
  assert.equal(g.litCount, 3);
  assert.equal(g.discovered.size, 3);
  assert.equal(g.suppliesReady, true);
  assert.equal(g.completed, true);
  assert.equal(g.progress, 1);
  assert.equal(g.inventory.total, 0);
  for (const id of ITEM_IDS) assert.equal(g.storage[id], 4);
});
