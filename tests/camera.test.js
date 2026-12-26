import test from "node:test";
import assert from "node:assert/strict";
import { newView, turn, boomLength, bearing } from "../js/three/Camera.js";
import { Adventure } from "../js/adventure/Adventure.js";
import { parseSave } from "../js/adventure/SaveSystem.js";
import {
  canStand,
  segmentIntersectsRectangle,
} from "../js/systems/CollisionSystem.js";
import { createLevelWorld } from "../js/adventure/worlds.js";
test("walking forward follows yaw and diagonal input keeps the same speed", () => {
  for (const yaw of [0, Math.PI / 2, -Math.PI / 2, Math.PI, 0.67]) {
    const g = new Adventure(),
      before = { ...g.player };
    g.update(0.1, { KeyW: true, cameraYaw: yaw });
    assert.ok(Math.abs(g.player.x - before.x - 11 * Math.sin(yaw)) < 1e-6);
    assert.ok(Math.abs(g.player.y - before.y + 11 * Math.cos(yaw)) < 1e-6);
    const mid = { ...g.player };
    g.update(0.1, { KeyW: true, KeyD: true, cameraYaw: yaw });
    assert.ok(
      Math.abs(Math.hypot(g.player.x - mid.x, g.player.y - mid.y) - 11) < 1e-6,
    );
  }
});
test("third person boom stays out of walls, posts and buildings across eight levels", () => {
  let clipped = 0,
    open = 0;
  for (let i = 0; i < 8; i++) {
    const w = createLevelWorld(i);
    for (let x = 45; x < 1080; x += 47)
      for (let y = 50; y < 680; y += 39) {
        const p = { x, y, collisionRadius: 12 };
        if (!canStand(p, x, y, w)) continue;
        for (let j = 0; j < 12; j++) {
          const yaw = (j * Math.PI) / 6,
            d = boomLength(w, p, { yaw });
          const camera = { x: x - d * Math.sin(yaw), y: y + d * Math.cos(yaw) };
          assert.ok(d >= 0 && d <= 80);
          if (d < 80) clipped++;
          else open++;
          for (const o of w.obstacles)
            if (!o.id.startsWith("river-") && o.kind !== "crates")
              assert.ok(
                !segmentIntersectsRectangle(p, camera, o),
                "clipped through " + o.id,
              );
        }
      }
  }
  assert.ok(open > 0 && clipped > 0);
});
test("camera heading and mode survive a save, and older runs receive a default view", () => {
  const g = new Adventure();
  turn(g.view, Math.PI * 100 + 1, 20);
  g.view.first = true;
  const state = g.snapshot(),
    restored = new Adventure();
  restored.restore(parseSave(JSON.stringify(state)));
  assert.deepEqual(restored.view, g.view);
  assert.equal(boomLength(g.world, g.player, g.view), 0);
  assert.ok(g.view.tilt < Math.PI / 4);
  state.run.view.tilt = "NaN";
  assert.equal(parseSave(JSON.stringify(state)), null);
  delete state.run.view;
  restored.restore(parseSave(JSON.stringify(state)));
  assert.deepEqual(restored.view, newView());
});
test("warning arrow points left, right and behind from the player's perspective", () => {
  const p = { x: 0, y: 0 };
  assert.equal(bearing(p, { x: 1, y: 0 }, Math.PI / 2), 0);
  assert.ok(bearing(p, { x: 0, y: -1 }, Math.PI / 2) < 0);
  assert.ok(bearing(p, { x: 0, y: 1 }, Math.PI / 2) > 0);
  assert.equal(Math.abs(bearing(p, { x: 0, y: 1 }, 0)), Math.PI);
});
