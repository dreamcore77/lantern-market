import { moveWithCollisions } from "../systems/CollisionSystem.js";
export function createPlayer(canvasWidth) {
  return {
    name: "Market Keeper",
    x: canvasWidth / 2,
    y: 422,
    speed: 180,
    collisionRadius: 12,
    bodyRadius: 14,
    bodyColor: "#8bc8bb",
    scarfColor: "#e8ba66",
    facing: { x: 0, y: 1 },
    moving: false,
    walkTime: 0,
  };
}
export function updatePlayer(player, keys, dt, world) {
  let dx =
    Number(Boolean(keys.ArrowRight || keys.KeyD)) -
    Number(Boolean(keys.ArrowLeft || keys.KeyA));
  let dy =
    Number(Boolean(keys.ArrowDown || keys.KeyS)) -
    Number(Boolean(keys.ArrowUp || keys.KeyW));
  const length = Math.hypot(dx, dy);
  player.moving = length > 0;
  if (!length) return;
  dx /= length;
  dy /= length;
  const angle = keys.cameraYaw ?? 0;
  [dx, dy] = [
    dx * Math.cos(angle) - dy * Math.sin(angle),
    dx * Math.sin(angle) + dy * Math.cos(angle),
  ];
  player.facing = { x: dx, y: dy };
  const before = { x: player.x, y: player.y };
  moveWithCollisions(
    player,
    dx * player.speed * dt,
    dy * player.speed * dt,
    world,
  );
  player.moving = Math.hypot(player.x - before.x, player.y - before.y) > 0.01;
  if (player.moving) player.walkTime += dt;
}
