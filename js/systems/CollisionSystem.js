// A small square footprint measures the player's feet, not the hat or name label.
export function overlaps(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}
export function footprint(player, x = player.x, y = player.y) {
  const r = player.collisionRadius;
  return { x: x - r, y: y - r, width: r * 2, height: r * 2 };
}
export function canStand(player, x, y, world) {
  const r = player.collisionRadius;
  if (
    x - r < 32 ||
    x + r > world.width - 32 ||
    y - r < 36 ||
    y + r > world.height - 28
  )
    return false;
  return !world.obstacles.some((o) => overlaps(footprint(player, x, y), o));
}
export function moveWithCollisions(player, dx, dy, world) {
  // Substeps prevent tunneling through thin walls; separate axes allow sliding.
  const steps = Math.max(
    1,
    Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 4),
  );
  for (let i = 0; i < steps; i++) {
    if (canStand(player, player.x + dx / steps, player.y, world))
      player.x += dx / steps;
    if (canStand(player, player.x, player.y + dy / steps, world))
      player.y += dy / steps;
  }
}
export function segmentIntersectsRectangle(a, b, rect) {
  let near = 0,
    far = 1;
  for (const [key, size] of [
    ["x", "width"],
    ["y", "height"],
  ]) {
    const delta = b[key] - a[key];
    if (Math.abs(delta) < 1e-9) {
      if (a[key] < rect[key] || a[key] > rect[key] + rect[size]) return false;
    } else {
      let enter = (rect[key] - a[key]) / delta,
        leave = (rect[key] + rect[size] - a[key]) / delta;
      if (enter > leave) [enter, leave] = [leave, enter];
      near = Math.max(near, enter);
      far = Math.min(far, leave);
      if (near > far) return false;
    }
  }
  return true;
}
export function hasLineOfSight(player, target, obstacles) {
  return !obstacles.some(
    (o) => o.id !== target.id && segmentIntersectsRectangle(player, target, o),
  );
}
