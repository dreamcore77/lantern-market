import { RECIPES } from "./content.js";
import { canInteract } from "../systems/InteractionSystem.js";
export function availableIngredients(game, type) {
  return game.inventory.counts[type] + game.storage[type];
}
export function craft(game, id) {
  const recipe = RECIPES[id],
    station = game.world.interactables.find((t) => t.kind === "craft");
  if (!recipe || !station || !canInteract(game.player, station, game.world))
    return { ok: false, message: "Use the worktable to craft." };
  if (Object.values(game.products).reduce((s, n) => s + n, 0) >= 12)
    return {
      ok: false,
      message:
        "Your product tray is full. Serve a visitor or deliver your goods first.",
    };
  if (
    !Object.entries(recipe.cost).every(
      ([type, n]) => availableIngredients(game, type) >= n,
    )
  )
    return {
      ok: false,
      message: "You need more ingredients. Your stall supplies also count.",
    };
  // Validate the complete recipe first, then consume bag items before stored items.
  for (const [type, n] of Object.entries(recipe.cost)) {
    const fromBag = Math.min(n, game.inventory.counts[type]);
    game.inventory.counts[type] -= fromBag;
    game.storage[type] -= n - fromBag;
  }
  game.products[id]++;
  game.crafted++;
  return {
    ok: true,
    effect: "craft",
    message: `Made ${recipe.name}. It is ready on your product tray.`,
  };
}
export function unpack(game, id) {
  const recipe = RECIPES[id],
    station = game.world.interactables.find((t) => t.kind === "craft");
  if (
    !recipe ||
    !station ||
    !canInteract(game.player, station, game.world) ||
    game.products[id] < 1
  )
    return {
      ok: false,
      message: "Bring a crafted item back to the worktable to unpack it.",
    };
  game.products[id]--;
  for (const [type, n] of Object.entries(recipe.cost)) game.storage[type] += n;
  return {
    ok: true,
    effect: "unpack",
    message: `Unpacked ${recipe.name}. Its ingredients are back at your stall.`,
  };
}
