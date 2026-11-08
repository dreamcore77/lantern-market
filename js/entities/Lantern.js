import { hasLineOfSight } from "../systems/CollisionSystem.js";
export function createLantern(
  id = "first",
  name = "First Lantern",
  x = 700,
  y = 365,
) {
  return {
    id,
    kind: "lantern",
    name,
    x,
    y,
    interactionRadius: 78,
    isLit: false,
  };
}
export function isNearLantern(player, lantern) {
  return (
    Math.hypot(player.x - lantern.x, player.y - lantern.y) <=
    lantern.interactionRadius
  );
}
export function tryLightLantern(player, lantern, obstacles = []) {
  if (
    lantern.isLit ||
    !isNearLantern(player, lantern) ||
    !hasLineOfSight(player, lantern, obstacles)
  )
    return false;
  lantern.isLit = true;
  return true;
}
