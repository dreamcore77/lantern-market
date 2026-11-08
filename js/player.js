// Create and return the player's starting data.
export function createPlayer(canvasWidth) {
  return {
    name: "Market Keeper",
    x: canvasWidth / 2,
    y: 390,
    speed: 180,
    bodyRadius: 22,
    bodyColor: "#73c7bd",
    scarfColor: "#f0bd58",
  };
}

// Update the player's position without drawing anything.
export function updatePlayer(player, keys, deltaTime, bounds) {
  let directionX = 0;
  let directionY = 0;

  if (keys.ArrowLeft) directionX -= 1;
  if (keys.ArrowRight) directionX += 1;
  if (keys.ArrowUp) directionY -= 1;
  if (keys.ArrowDown) directionY += 1;

  const length = Math.hypot(directionX, directionY);

  // Keep diagonal movement at the same speed.
  if (length > 0) {
    directionX /= length;
    directionY /= length;
  }

  player.x += directionX * player.speed * deltaTime;
  player.y += directionY * player.speed * deltaTime;

  // Leave room for the character's head, shadow, and label.
  player.x = Math.max(
    60,
    Math.min(bounds.width - 60, player.x),
  );

  player.y = Math.max(
    50,
    Math.min(bounds.height - 60, player.y),
  );
}