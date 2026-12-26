// The adventure's horizontal (x,y) coordinates are the 3D world's (x,z).
// Heading zero faces north. Positive angles turn to the right.
export function newView() {
  return { yaw: -0.84, tilt: 0.185, first: false };
}
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
export function turn(view, x, y) {
  view.yaw = Math.atan2(Math.sin(view.yaw + x), Math.cos(view.yaw + x));
  view.tilt = clamp(view.tilt + y, -0.48, 0.67);
}
export function attachLook(canvas, game) {
  let drag = null;
  canvas.addEventListener("pointerdown", (e) => {
    if (game.paused || e.button !== 0) return;
    canvas.focus({ preventScroll: true });
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  canvas.addEventListener("lostpointercapture", () => (drag = null));
  canvas.addEventListener("pointermove", (e) => {
    if (game.paused || !drag || e.pointerId !== drag.id) return;
    turn(game.view, (e.clientX - drag.x) * 0.006, (e.clientY - drag.y) * 0.004);
    drag.x = e.clientX;
    drag.y = e.clientY;
  });
  document.addEventListener("mousemove", (e) => {
    if (document.pointerLockElement === canvas && !game.paused)
      turn(game.view, e.movementX * 0.0028, e.movementY * 0.0025);
  });
  canvas.addEventListener("dblclick", () => {
    if (!game.paused && canvas.requestPointerLock)
      Promise.resolve(canvas.requestPointerLock()).catch(() => {});
  });
  window.addEventListener("keydown", (e) => {
    if (e.repeat || game.paused || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.code === "KeyV") {
      game.view.first = !game.view.first;
      game.view.tilt = game.view.first ? 0.075 : 0.185;
    }
    if (e.code === "KeyC") {
      game.view.yaw = Math.atan2(game.player.facing.x, -game.player.facing.y);
      game.view.tilt = game.view.first ? 0.075 : 0.185;
    }
  });
  return () => {
    drag = null;
    if (document.pointerLockElement === canvas) document.exitPointerLock();
  };
}
export function lookKeys(g, k, dt) {
  if (g.paused) return;
  turn(
    g.view,
    (+k.KeyL - +k.KeyJ) * dt * 2.35,
    (+k.KeyK - +k.KeyU) * dt * 1.35,
  );
}
// Sweep a short boom from the Keeper's shoulders to the requested camera.
// Contract immediately at masonry or a post. The renderer eases back out.
export function boomLength(w, p, view) {
  if (view.first) return 0;
  let length = 80;
  const dx = -Math.sin(view.yaw),
    dz = Math.cos(view.yaw);
  // Keep the eye on the village side of the tree line.
  for (const [a, d, lo, hi] of [
    [p.x, dx, 30, w.width - 30],
    [p.y, dz, 31, w.height - 25],
  ]) {
    if (Math.abs(d) > 1e-7)
      length = Math.min(length, ((d > 0 ? hi : lo) - a) / d);
  }
  for (const o of w.obstacles) {
    if (o.id.startsWith("river-") || o.kind === "crates") continue;
    let near = 0,
      far = length;
    for (const [a, d, b, size] of [
      [p.x, dx, o.x, o.width],
      [p.y, dz, o.y, o.height],
    ]) {
      const lo = b - 6 - a,
        hi = b + size + 6 - a;
      if (Math.abs(d) < 1e-7) {
        if (lo > 0 || hi < 0) far = -1;
      } else {
        near = Math.max(near, Math.min(lo / d, hi / d));
        far = Math.min(far, Math.max(lo / d, hi / d));
      }
    }
    if (far >= near) length = near;
  }
  return length;
}
export function bearing(player, t, yaw) {
  const d = Math.atan2(t.x - player.x, player.y - t.y) - yaw;
  return Math.atan2(Math.sin(d), Math.cos(d));
}
