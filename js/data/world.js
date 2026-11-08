import { Item } from "../entities/Item.js";
import { createLantern } from "../entities/Lantern.js";
export const WORLD = { width: 1120, height: 720 };
export function createWorld() {
  const buildings = [
    {
      id: "tea",
      x: 66,
      y: 58,
      width: 225,
      height: 127,
      name: "NORI'S TEAHOUSE",
      roof: "#566f69",
    },
    {
      id: "archive",
      x: 447,
      y: 46,
      width: 225,
      height: 137,
      name: "THE MEMORY HOUSE",
      roof: "#5e6076",
    },
    {
      id: "workshop",
      x: 768,
      y: 63,
      width: 235,
      height: 116,
      name: "ORLO'S WORKSHOP",
      roof: "#765d58",
    },
  ];
  const props = [
    {
      id: "garden-west",
      kind: "planter",
      x: 103,
      y: 318,
      width: 131,
      height: 42,
    },
    {
      id: "garden-east",
      kind: "planter",
      x: 746,
      y: 332,
      width: 120,
      height: 42,
    },
    { id: "fountain", kind: "fountain", x: 511, y: 280, width: 90, height: 70 },
    { id: "wall", kind: "wall", x: 317, y: 436, width: 26, height: 145 },
    { id: "crates", kind: "crates", x: 707, y: 534, width: 66, height: 56 },
    { id: "stall", kind: "stall", x: 490, y: 501, width: 174, height: 102 },
  ];
  const lanterns = [
    createLantern("hearth", "Hearth Lantern", 349, 234),
    createLantern("river", "River Lantern", 861, 430),
    createLantern("garden", "Garden Lantern", 233, 601),
  ];
  const placements = [
    ["emberleaf", 145, 250],
    ["moonberry", 244, 415],
    ["glowshard", 399, 337],
    ["emberleaf", 126, 514],
    ["moonberry", 420, 632],
    ["glowshard", 831, 609],
    ["emberleaf", 371, 180],
    ["moonberry", 713, 243],
    ["glowshard", 894, 283],
    ["emberleaf", 74, 632],
    ["moonberry", 706, 446],
    ["glowshard", 1016, 526],
  ];
  const items = placements.map(
    ([type, x, y], index) => new Item(`pickup-${index}`, type, x, y),
  );
  const obstacles = [
    ...buildings,
    ...props,
    { id: "river-north", x: 953, y: 195, width: 143, height: 291 },
    { id: "river-south", x: 953, y: 568, width: 143, height: 128 },
    ...lanterns.map((l) => ({
      id: l.id,
      x: l.x - 9,
      y: l.y - 7,
      width: 18,
      height: 14,
    })),
  ];
  return {
    ...WORLD,
    buildings,
    props,
    lanterns,
    items,
    obstacles,
    depot: {
      id: "depot",
      kind: "depot",
      name: "Keeper's stall",
      x: 576,
      y: 628,
      interactionRadius: 72,
    },
  };
}
