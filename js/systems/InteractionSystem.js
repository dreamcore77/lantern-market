import { hasLineOfSight } from "./CollisionSystem.js";
import { tryLightLantern } from "../entities/Lantern.js";
import { ITEMS } from "../data/items.js";
export function canInteract(player, target, world) {
  return (
    Math.hypot(player.x - target.x, player.y - target.y) <=
      target.interactionRadius &&
    hasLineOfSight(player, target, world.obstacles)
  );
}
export function findInteraction(player, world) {
  const available = [
    ...world.lanterns.filter((l) => !l.isLit),
    ...world.items.filter((i) => !i.collected),
    world.depot,
    ...(world.interactables ?? []).filter((t) => !t.done),
    ...(world.customers ?? []).filter((t) => t.state === "waiting" && !t.done),
  ];
  return (
    available
      .filter((t) => canInteract(player, t, world))
      .sort(
        (a, b) =>
          Math.hypot(player.x - a.x, player.y - a.y) -
          Math.hypot(player.x - b.x, player.y - b.y),
      )[0] ?? null
  );
}
export function interact(game, target) {
  if (!target || !canInteract(game.player, target, game.world))
    return {
      ok: false,
      message: "Move closer to a lantern, ingredient or your stall.",
    };
  if (target.kind === "lantern") {
    const ok = tryLightLantern(game.player, target, game.world.obstacles);
    return {
      ok,
      effect: "light",
      message: ok
        ? `${target.name} is glowing again.`
        : "This lantern is already lit.",
    };
  }
  if (target.kind === "item") {
    if (target.collected)
      return { ok: false, message: "You already collected this ingredient." };
    if (!game.inventory.add(target.type))
      return {
        ok: false,
        message:
          "Satchel full. Deposit ingredients at your stall, then come back.",
      };
    // Commit world state only after the inventory accepts the item.
    target.collected = true;
    game.discovered.add(target.type);
    return {
      ok: true,
      effect: "collect",
      message: `Collected ${ITEMS[target.type].name}.`,
    };
  }
  if (target.kind !== "depot")
    return { ok: false, message: "This object needs a different action." };
  const count = game.inventory.depositInto(game.storage);
  return {
    ok: count > 0,
    effect: "deposit",
    message: count
      ? `${count} ingredient${count === 1 ? "" : "s"} stored safely at your stall.`
      : "Your satchel is empty. Look for glowing ingredients around the square.",
  };
}
