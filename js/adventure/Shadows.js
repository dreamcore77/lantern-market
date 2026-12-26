import { canStand, moveWithCollisions } from "../systems/CollisionSystem.js";
export const LIGHT_RADIUS = 105;
export const CATCH_RADIUS = 18;
const STEP = 24,
  BODY = { collisionRadius: 9 };
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const allLampsLit = (g) =>
  g.world.lanterns.length > 0 && g.world.lanterns.every((l) => l.isLit);
export const inLamplight = (g, p, radius = LIGHT_RADIUS) =>
  g.world.lanterns.some((l) => l.isLit && distance(l, p) <= radius);
function clearRoute(a, b, world) {
  const probe = { ...BODY, x: a.x, y: a.y };
  moveWithCollisions(probe, b.x - a.x, b.y - a.y, world);
  return distance(probe, b) < 0.01;
}
function darkRoute(g, a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    length = dx * dx + dy * dy;
  return g.world.lanterns.every((l) => {
    if (!l.isLit) return true;
    const t = length
      ? Math.max(0, Math.min(1, ((l.x - a.x) * dx + (l.y - a.y) * dy) / length))
      : 0;
    return (
      Math.hypot(a.x + t * dx - l.x, a.y + t * dy - l.y) >
      LIGHT_RADIUS + BODY.collisionRadius
    );
  });
}
function nearest(nodes, p) {
  return nodes.reduce((a, b) => (distance(b, p) < distance(a, p) ? b : a));
}
function flow(g) {
  const nav = g.shadowNav,
    key = g.world.lanterns.map((l) => Number(l.isLit)).join("");
  if (key !== nav.lightKey) {
    nav.lightKey = key;
    for (const n of nav.nodes) {
      n.allowed = !inLamplight(g, n, LIGHT_RADIUS + BODY.collisionRadius + 2);
      n.escape = n.allowed ? 0 : Infinity;
    }
    const queue = nav.nodes.filter((n) => n.allowed);
    for (let i = 0; i < queue.length; i++)
      for (const n of queue[i].edges)
        if (n.escape === Infinity) {
          n.escape = queue[i].escape + 1;
          queue.push(n);
        }
    g.shadows.forEach((s) => (s.waypoint = null));
  }
  const allowed = nav.nodes.filter((n) => n.allowed);
  nav.nodes.forEach((n) => (n.distance = Infinity));
  if (!allowed.length) return;
  const goal = nearest(allowed, g.player),
    queue = [goal];
  goal.distance = 0;
  for (let i = 0; i < queue.length; i++)
    for (const n of queue[i].edges) {
      if (!n.allowed || n.distance !== Infinity || !darkRoute(g, queue[i], n))
        continue;
      n.distance = queue[i].distance + 1;
      queue.push(n);
    }
}
export function setupShadows(game, saved) {
  game.shadows = [];
  game.shadowFades = [];
  game.shadowNav = null;
  if (allLampsLit(game)) return;
  const nodes = [],
    lookup = new Map();
  for (let y = 48; y < game.world.height - 36; y += STEP)
    for (let x = 48; x < game.world.width - 36; x += STEP)
      if (canStand(BODY, x, y, game.world)) {
        const n = { x, y, edges: [], distance: Infinity };
        nodes.push(n);
        lookup.set(`${x},${y}`, n);
      }
  for (const n of nodes)
    for (const [dx, dy] of [
      [STEP, 0],
      [-STEP, 0],
      [0, STEP],
      [0, -STEP],
    ]) {
      const other = lookup.get(`${n.x + dx},${n.y + dy}`);
      if (other && clearRoute(n, other, game.world)) n.edges.push(other);
    }
  game.shadowNav = { nodes, clock: 0, lightKey: null };
  flow(game);
  const count = game.levelIndex < 2 ? 2 : 3,
    anchors = [
      { x: 96, y: 336 },
      { x: 888, y: 552 },
      { x: 816, y: 216 },
    ];
  for (let i = 0; i < count; i++) {
    const candidates = nodes.filter(
      (n) =>
        n.allowed &&
        distance(n, game.player) > 240 &&
        game.shadows.every((s) => distance(s, n) > 160),
    );
    if (!candidates.length) continue;
    const old = saved?.[i],
      spawn = nearest(candidates, anchors[i]);
    const position =
      old && canStand(BODY, old.x, old.y, game.world) ? old : spawn;
    game.shadows.push({
      x: position.x,
      y: position.y,
      collisionRadius: BODY.collisionRadius,
      waypoint: null,
    });
  }
}
export function banishShadows(game) {
  if (!game.shadows.length) return false;
  game.shadowFades.push(
    ...game.shadows.map((s) => ({ x: s.x, y: s.y, start: game.time })),
  );
  game.shadows = [];
  return true;
}
export function updateShadows(game, dt) {
  game.shadowFades = game.shadowFades.filter((s) => game.time - s.start < 0.8);
  if (allLampsLit(game)) {
    banishShadows(game);
    return;
  }
  const nav = game.shadowNav;
  if (!nav || !game.shadows.length || game.dead) return;
  nav.clock -= dt;
  if (
    nav.clock <= 0 ||
    nav.lightKey !== game.world.lanterns.map((l) => Number(l.isLit)).join("")
  ) {
    flow(game);
    nav.clock = 0.35;
  }
  const caught = (s) =>
    !inLamplight(game, game.player) &&
    distance(s, game.player) <= CATCH_RADIUS &&
    clearRoute(s, game.player, game.world);
  for (const s of game.shadows) {
    if (caught(s)) {
      game.die();
      return;
    }
    const fleeing = inLamplight(
      game,
      s,
      LIGHT_RADIUS + BODY.collisionRadius + 2,
    );
    let target;
    if (
      !fleeing &&
      distance(s, game.player) < 64 &&
      darkRoute(game, s, game.player) &&
      clearRoute(s, game.player, game.world)
    )
      target = game.player;
    else {
      if (!s.waypoint || distance(s, s.waypoint) < 1) {
        const node = nearest(nav.nodes, s);
        const choices = node.edges.filter(
          (n) => fleeing || (n.allowed && darkRoute(game, s, n)),
        );
        s.waypoint =
          distance(s, node) > 1
            ? node
            : choices.reduce(
                (best, n) =>
                  (
                    fleeing
                      ? n.escape < best.escape
                      : n.distance < best.distance
                  )
                    ? n
                    : best,
                node,
              );
      }
      target = s.waypoint;
    }
    const d = distance(s, target);
    if (d > 0 && (fleeing || darkRoute(game, s, target))) {
      const travel = Math.min(
        d,
        (fleeing ? 108 : 39 + game.levelIndex * 1.65) * dt,
      );
      moveWithCollisions(
        s,
        ((target.x - s.x) / d) * travel,
        ((target.y - s.y) / d) * travel,
        game.world,
      );
    } else if (!fleeing) s.waypoint = null;
    if (caught(s)) {
      game.die();
      return;
    }
  }
}
