import * as T from "../vendor/three.js";
import { group, TAU } from "./Kit.js";
import { LIGHT_RADIUS } from "../adventure/Shadows.js";
import { ITEMS } from "../data/items.js";
import { RECIPES } from "../adventure/content.js";
const gold = "#ffc25c",
  leather = "#773e32",
  ink = "#30273a",
  skin = "#edaf84",
  cream = "#ffe3ac";
function character(p, k, coat, keeper = false) {
  const base = group(p),
    body = group(base),
    limbs = [];
  k.shade(base, 0, 0, 35, 27);
  for (const a of [-1, 1]) {
    const leg = group(body, a * 3.2, 12, 0),
      arm = group(body, a * 7, 21, 0);
    k.cyl(leg, 0, -5, 0, 2.7, 2.2, 10, ink, 7);
    k.box(leg, 0, -9, 1, 5, 5, 7, leather);
    k.cyl(arm, 0, -4, 0, 2.7, 2.1, 9, coat, 7);
    k.cyl(arm, 0, -8, 0, 2.3, 2.4, 1.3, gold);
    k.round(arm, 0, -10, 0, 2, 2.5, 2, skin);
    limbs.push({ a, leg, arm });
  }
  k.cyl(body, 0, 16, 0, 6.6, 8.5, 13, coat, 10);
  k.cyl(body, 0, 10, 0, 8.4, 8.7, 1, gold);
  k.cyl(body, 0, 15, 0, 7.6, 7.8, 2, leather);
  k.box(body, 0, 15, 7.5, 3, 2, 0.8, gold);
  k.round(body, 0, 29, 0, 8, 8, 7.9, skin, 1);
  k.round(body, 0, 31, -1.7, 8.8, 8, 8.1, ink, 1);
  for (const a of [-1, 1]) {
    k.round(body, a * 3.1, 28, 7.2, 0.91, 1.53, 0.81, ink, 1);
    k.round(body, a * 4.4, 26.4, 6.1, 1.2, 0.56, 0.64, "#df805e");
    k.round(body, a * 7, 28, 2.6, 1.76, 3.8, 2.9, ink);
  }
  k.cyl(body, 0, 22.7, 0, 8.6, 8.1, 3.8, keeper ? gold : cream);
  if (keeper) {
    k.cyl(body, 0, 34, 0, 9.1, 12.7, 2.3, "#006864", 12);
    k.cyl(body, 0, 37, 0, 6.2, 9, 6.5, "#14847d", 10);
    k.cyl(body, 0, 35, 0, 8.8, 9.3, 1.6, gold);
    k.round(body, 0, 40, 0, 6.5, 2, 6, "#208c82", 1);
    k.beam(body, [6.8, 35, 2], [11, 44, 0], 0.46, cream);
    k.round(body, 9.3, 40, 1, 1.6, 4.7, 1.2, "#ffb751").rotation.z = -0.42;
    k.box(body, 0, 16.3, -7, 11, 10, 5, leather);
    k.box(body, 0, 18.3, -9.6, 11.3, 5, 1.4, "#c27b3e");
    k.box(body, 0, 16.5, -10.6, 2.8, 2.8, 0.9, gold).rotation.z = Math.PI / 4;
    k.box(body, -5.7, 18, -7, 2.6, 11, 1.7, "#f29539").rotation.z = -0.3;
    const hand = limbs[1].arm;
    k.beam(hand, [1, -10, 0], [4, -13, 0], 0.6, ink);
    k.cyl(hand, 4, -16, 0, 2.4, 2.4, 5, "!#ffe5a0", 6);
    for (const y of [-13, -19]) k.cyl(hand, 4, y, 0, 2.7, 2.7, 1, ink, 6);
    k.light(hand, 4, -16, 0, 21, "#ff9b32", 0.8);
  } else {
    k.round(body, 0, 37, -4, 5, 5, 5, ink, 1);
    k.round(body, 6, 34, 2, 2.8, 2.7, 2.5, cream);
  }
  return {
    base,
    pose: (x, z, direction, walk, moving) => {
      base.position.set(x, 0, z);
      body.rotation.y = direction;
      const swing = moving ? Math.sin(walk) : 0;
      body.position.y = Math.abs(swing) * 1.25;
      for (const { a, leg, arm } of limbs) {
        leg.rotation.x = a * swing * 0.68;
        arm.rotation.x = -a * swing * 0.54;
      }
    },
  };
}
function lamp(scene, k, l) {
  const p = group(scene, l.x, 0, l.y);
  k.shade(p, 0, 0, 50, 45);
  for (const [y, top, bot, h, c] of [
    [3, 10, 12, 6, ink],
    [8, 6, 9, 6, "#997258"],
    [30, 2, 4, 43, ink],
    [48, 5, 4, 4, gold],
    [52, 11, 5, 5, ink],
    [73, 3, 14, 9, "#354357"],
    [78, 1, 4, 5, gold],
  ])
    k.cyl(p, 0, y, 0, top, bot, h, c, 8);
  for (let i = 0; i < 6; i++)
    k.cyl(
      p,
      9 * Math.cos((i * TAU) / 6),
      61,
      9 * Math.sin((i * TAU) / 6),
      1,
      1,
      17,
      ink,
      6,
    );
  const glass = k.cyl(p, 0, 61, 0, 8.8, 8.8, 15, "!#88c9d6", 6);
  const glow = k.light(p, 0, 61, 0, 86, "#ffc251");
  const light = new T.PointLight(0xffa947, 0, 165, 1.6);
  light.position.y = 49;
  p.add(light);
  const safe = group(p);
  const ring = new T.Mesh(
    new T.RingGeometry(LIGHT_RADIUS - 1.6, LIGHT_RADIUS, 96),
    new T.MeshBasicMaterial({ color: "#ffdd78", side: T.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 1.35;
  safe.add(ring);
  const field = new T.Mesh(
    new T.CircleGeometry(LIGHT_RADIUS, 80),
    new T.MeshBasicMaterial({
      color: "#f9a53b",
      transparent: true,
      opacity: 0.23,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  field.rotation.x = -Math.PI / 2;
  field.position.y = 1.14;
  safe.add(field);
  const title = k.label(p, l.name, 0, 92, 0, 83);
  return (time, player) => {
    title.visible =
      !l.isLit && Math.hypot(l.x - player.x, l.y - player.y) < 425;
    safe.visible = l.isLit;
    light.intensity = l.isLit ? 3200 : 0;
    glass.material = k.mat(l.isLit ? "!#ffed97" : "!#88c9d6");
    glow.visible = l.isLit;
    glow.material.opacity = 0.8 + 0.1 * Math.sin(time * 4);
  };
}
function pickup(scene, k, t) {
  const p = group(scene, t.x, 0, t.y),
    float = group(p),
    color = ITEMS[t.type]?.color || "#ffeb8d";
  k.shade(p, 0, 0, 23, 21);
  if (t.kind === "item") {
    if (t.type === "moonberry") {
      for (const [x, y, z] of [
        [-3, 1, 0],
        [3, 1, 0],
        [0, -3, 2],
      ]) {
        k.round(float, x, y, z, 4, 4, 4, "#b377e5", 1);
        k.round(float, x - 1, y + 1.6, z + 3.3, 1, 1, 1, "!#ffdefe");
      }
      k.round(float, 0, 6, 0, 5, 2, 2, "#69cc75");
    } else if (t.type === "glowshard") {
      for (let i = -1; i <= 1; i++)
        k.shape(
          float,
          k.geo("gem", () => new T.OctahedronGeometry()),
          i ? "#ff9f31" : "!#ffe58f",
          i * 4,
          i ? -1 : 2,
          0,
          3.3,
          i ? 6 : 9,
          3,
        ).rotation.z = -i * 0.35;
    } else {
      for (let i = -1; i <= 1; i++)
        k.round(
          float,
          i * 4,
          0,
          0,
          3,
          8,
          2,
          i ? "#55bf70" : "!#a2ed88",
        ).rotation.z = -i * 0.65;
      k.beam(float, [0, -7, 1], [0, 6, 1], 0.54, cream);
    }
  } else if (t.kind === "memory") {
    k.box(float, 0, 0, 0, 13, 9, 2, cream);
    k.box(float, 0, 0, 0, 2, 10, 2.4, leather);
    k.round(float, 0, 0, 1.4, 2.4, 2.4, 1, "#c54233");
  } else {
    k.round(float, 0, 0, 0, 3, 3, 3, "!#fffcad", 1);
    for (const a of [-1, 1]) k.round(float, 4 * a, 2, 0, 3, 1, 2, "!#c8fff3");
  }
  const glow = k.light(
    float,
    0,
    1,
    0,
    t.kind === "firefly" ? 40 : 33,
    color,
    0.75,
  );
  return (time) => {
    p.visible = !t.done && !t.collected;
    p.position.set(t.x, 0, t.y);
    float.position.y =
      (t.kind === "firefly" ? 27 : 12) + Math.sin(time * 2.7 + t.x) * 2.1;
    float.rotation.y = time * 1.1 + t.y;
    glow.material.opacity = 0.6 + Math.sin(time * 4 + t.y) * 0.18;
  };
}
function marker(scene, k, t) {
  const p = group(scene, t.x, 0, t.y);
  if (t.kind === "craft" || t.kind === "depot") {
    k.label(
      p,
      t.kind === "craft" ? "Worktable" : "Store supplies",
      0,
      t.kind === "craft" ? 53 : 33,
      0,
      61,
      "#ffeebc",
    );
    k.cyl(p, 0, 3, 0, 0, 3, 6, "!#ffe9a8");
    return () => {};
  }
  const beacon = t.kind === "heartlight";
  k.cyl(p, 0, 10, 0, 7, 10, 19, "#69576c", 7);
  k.cyl(p, 0, 19, 0, 10, 8, 4, gold, 7);
  const stone = k.shape(
    p,
    k.geo("gem", () => new T.OctahedronGeometry()),
    "#6c93b4",
    0,
    33,
    0,
    beacon ? 7 : 6,
    beacon ? 10 : 8,
    6,
  );
  const glow = k.light(p, 0, 34, 0, 48, "#ffb031");
  const tag = k.label(p, t.name, 0, 62, 0, 65);
  return (time, player) => {
    p.visible = Math.hypot(t.x - player.x, t.y - player.y) > 10;
    stone.rotation.y = time;
    glow.visible = t.done;
    tag.visible = !t.done;
    stone.material = k.mat(
      t.done ? "!#ffe081" : beacon ? "!#ffc893" : "#86b4cc",
    );
  };
}
function spirit(scene, k) {
  const p = group(scene),
    ghost = group(p);
  k.shade(p, 0, 0, 45, 34);
  k.round(ghost, 0, 27, 0, 12, 14, 11, "#443451", 1);
  k.cyl(ghost, 0, 15, 0, 9, 13, 19, "#2c2643", 9);
  k.round(ghost, 0, 26, 6, 10, 10, 6, "#1b142c", 1);
  for (const a of [-1, 1]) {
    k.cyl(ghost, 8 * a, 37, 0, 0, 4.8, 15, "#312642", 5).rotation.z = -a * 0.37;
    k.round(ghost, 4 * a, 27, 11.5, 1.9, 2.9, 1.4, "!#ff7b99", 1);
    k.light(ghost, 4 * a, 27, 13, 13, "#ff338d");
    k.round(ghost, 12 * a, 16, 1, 3, 8, 4, "#352844").rotation.z = 0.5 * a;
  }
  for (let i = 0; i < 7; i++)
    k.cyl(
      ghost,
      9 * Math.sin((i * TAU) / 7),
      6,
      9 * Math.cos((i * TAU) / 7),
      4,
      0.5,
      10,
      "#302440",
      5,
    );
  return (s, g, i) => {
    p.visible = !!s;
    if (!s) return;
    const age = s.start == null ? 0 : (g.time - s.start) / 0.8;
    p.position.set(s.x, age * 33, s.y);
    p.scale.setScalar(Math.max(0.01, 1 - age));
    ghost.rotation.y = Math.atan2(g.player.x - s.x, g.player.y - s.y);
    ghost.position.y = 3 + Math.sin(g.time * 3 + i) * 3;
  };
}
export function actors(scene, k, g) {
  const w = g.world,
    keeper = character(scene, k, "#278b85", true),
    updates = [];
  const spirits = [0, 1, 2].map(() => spirit(scene, k));
  const follower = group(scene);
  k.round(follower, 0, 0, 0, 4, 5, 4, "!#ffe387", 1);
  for (const s of [-1, 1]) k.round(follower, s * 5, 1, 0, 3, 1, 2, "!#bcffff");
  k.light(follower, 0, 0, 0, 23, "#ffba33");
  for (const l of w.lanterns) updates.push(lamp(scene, k, l));
  for (const t of [...w.items, ...w.interactables, w.depot]) {
    if (t.kind === "npc") {
      const npc = character(scene, k, t.color);
      k.label(npc.base, "Nori", 0, 51, 0, 42);
      updates.push((time, p) =>
        npc.pose(t.x, t.y, Math.atan2(p.x - t.x, p.y - t.y), 0, false),
      );
    } else if (["firefly", "memory", "item"].includes(t.kind))
      updates.push(pickup(scene, k, t));
    else updates.push(marker(scene, k, t));
  }
  const visitors = g.level.serve
    ? ["#d2b68d", "#a9bfde", "#c19b7c"].map((color) => {
        const char = character(scene, k, color);
        const tags = Object.keys(RECIPES).map((id) => [
          id,
          k.label(char.base, RECIPES[id].name, 0, 53, 0, 56),
        ]);
        return { char, tags };
      })
    : [];
  const sparks = Array.from({ length: 16 }, () =>
    k.round(scene, 0, 0, 0, 1, 1.7, 1, "!#ffdf78"),
  );
  const debug = group(scene);
  for (const o of w.obstacles) {
    const lines = new T.LineSegments(
      new T.EdgesGeometry(new T.BoxGeometry(o.width, 48, o.height)),
      new T.LineBasicMaterial({ color: 0xff8598 }),
    );
    lines.position.set(o.x + o.width / 2, 24, o.y + o.height / 2);
    debug.add(lines);
  }
  let facing = Math.PI - g.view.yaw;
  return (g, dist, dt) => {
    const p = g.player,
      time = g.time;
    if (!g.time) facing = Math.PI - g.view.yaw;
    if (p.moving) {
      const diff = Math.atan2(p.facing.x, p.facing.y) - facing;
      facing +=
        Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 20));
    }
    keeper.base.visible = dist > 38;
    keeper.pose(p.x, p.y, facing, p.walkTime * 12, p.moving);
    follower.visible = g.profile.stars[1] > 0 || g.levelIndex === 1;
    follower.position.set(
      p.x + 18 * Math.cos(g.view.yaw),
      31 + Math.sin(time * 3) * 3,
      p.y + 18 * Math.sin(g.view.yaw),
    );
    updates.forEach((fn) => fn(time, p));
    visitors.forEach(({ char, tags }, slot) => {
      const c = w.customers.find((c) => c.slot === slot);
      char.base.visible = !!c;
      if (!c) return;
      const waiting = c.state === "waiting";
      char.pose(
        c.x,
        c.y,
        waiting
          ? Math.atan2(p.x - c.x, p.y - c.y)
          : c.state === "entering"
            ? Math.PI
            : 0,
        time * 9,
        !waiting,
      );
      tags.forEach(
        ([id, label]) => (label.visible = waiting && c.order === id),
      );
    });
    spirits.forEach((move, i) => move(g.shadows[i] || g.shadowFades[i], g, i));
    debug.visible = g.debug;
    const fx = g.effects.at(-1),
      age = fx ? time - fx.start : 2;
    sparks.forEach((s, i) => {
      s.visible = age < 0.8;
      if (s.visible) {
        s.position.set(
          fx.x + Math.sin(i * 13) * age * 22,
          9 + age * (28 + i * 2),
          fx.y + Math.cos(i * 13) * age * 22,
        );
        s.scale.setScalar(1.7 - age * 2);
      }
    });
  };
}
