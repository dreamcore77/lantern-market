import { createWorld } from "../data/world.js";
import { Item } from "../entities/Item.js";
import { LEVELS, MEMORY_LINES } from "./content.js";
const point = (id, kind, name, x, y, extra = {}) => ({
  id,
  kind,
  name,
  x,
  y,
  interactionRadius: 58,
  done: false,
  ...extra,
});
export function createLevelWorld(index) {
  const world = createWorld(),
    level = LEVELS[index];
  world.level = index;
  world.name = level.location;
  world.palette = [
    ["#29464a", "#203c40"],
    ["#244d43", "#233c37"],
    ["#514443", "#303d3d"],
    ["#2b4158", "#1e374d"],
    ["#3e3e43", "#273b40"],
    ["#423e52", "#233b46"],
    ["#344c3b", "#24392e"],
    ["#443c59", "#263747"],
  ][index];
  world.interactables = [];
  world.customers = [];
  world.rain = index === 3;
  if (index === 1) {
    world.buildings = [
      {
        id: "garden-house",
        x: 420,
        y: 60,
        width: 230,
        height: 110,
        name: "THE GLASS GARDEN",
        roof: "#64795e",
      },
    ];
    world.props = world.props.filter((p) => p.kind === "stall");
    world.props.push(
      ...[
        [140, 270, 185, 40],
        [140, 430, 40, 125],
        [400, 260, 40, 100],
        [680, 260, 180, 40],
        [760, 480, 40, 110],
        [360, 520, 65, 40],
      ].map(([x, y, width, height], i) => ({
        id: `hedge-${i}`,
        kind: "planter",
        x,
        y,
        width,
        height,
      })),
    );
  }
  if (index === 2) {
    world.buildings[0].name = "NORI'S OPEN TEAHOUSE";
    world.buildings[0].roof = "#86675c";
    world.props = world.props.filter(
      (p) => p.id !== "wall" && p.id !== "crates",
    );
    world.props.push({
      id: "courtyard-bed",
      kind: "planter",
      x: 275,
      y: 330,
      width: 110,
      height: 42,
    });
    world.interactables.push(
      point("nori", "npc", "Nori", 236, 232, {
        role: "quest",
        color: "#d6a7be",
      }),
    );
  }
  if (index === 3) {
    world.buildings = [
      {
        id: "river-house",
        x: 470,
        y: 55,
        width: 230,
        height: 120,
        name: "ORLO'S RIVER WORKSHOP",
        roof: "#5c6f86",
      },
    ];
    world.props = world.props.filter(
      (p) => p.kind === "stall" || p.id === "fountain",
    );
    world.props.push(
      ...[
        [260, 275, 28, 105],
        [675, 335, 145, 35],
        [210, 485, 30, 105],
      ].map(([x, y, width, height], i) => ({
        id: `echo-wall-${i}`,
        kind: "wall",
        x,
        y,
        width,
        height,
      })),
    );
    world.interactables.push(
      point("rune-leaf", "rune", "LEAF", 164, 252, { rune: 0, symbol: "❧" }),
      point("rune-moon", "rune", "MOON", 815, 229, { rune: 1, symbol: "☾" }),
      point("rune-star", "rune", "STAR", 817, 608, { rune: 2, symbol: "✦" }),
    );
  }
  if (index === 4 || index === 5) {
    world.props = world.props.filter(
      (p) => p.id !== "crates" && p.id !== "wall" && p.id !== "garden-east",
    );
    world.buildings[1].name =
      index === 4 ? "THE NIGHT MARKET" : "THE SMALL LIGHTS FESTIVAL";
    if (index === 5)
      world.interactables.push(
        point("heartlight", "heartlight", "The Heartlight", 556, 375, {
          interactionRadius: 55,
        }),
      );
  }
  if (index === 6 || index === 7) {
    world.buildings = [
      {
        id: "old-lodge",
        x: 440,
        y: 55,
        width: 220,
        height: 110,
        name: index === 6 ? "ORCHARD LODGE" : "THE WATCHTOWER",
        roof: index === 6 ? "#687953" : "#726484",
      },
    ];
    world.props = world.props.filter(
      (p) => p.kind === "stall" || p.id === "fountain",
    );
    const barriers =
      index === 6
        ? [
            [180, 270, 130, 36],
            [480, 260, 36, 105],
            [700, 280, 150, 36],
            [250, 470, 36, 100],
            [720, 500, 36, 100],
          ]
        : [
            [180, 290, 150, 28],
            [685, 290, 150, 28],
            [280, 440, 28, 105],
            [775, 445, 28, 110],
          ];
    world.props.push(
      ...barriers.map(([x, y, width, height], i) => ({
        id: `new-barrier-${i}`,
        kind: index === 6 ? "planter" : "wall",
        x,
        y,
        width,
        height,
      })),
    );
    const positions =
      index === 6
        ? [
            [150, 190],
            [845, 390],
            [420, 600],
          ]
        : [
            [160, 210],
            [850, 210],
            [480, 590],
          ];
    world.lanterns.forEach((lamp, i) =>
      Object.assign(lamp, { x: positions[i][0], y: positions[i][1] }),
    );
    if (index === 7) {
      [
        [170, 405],
        [850, 405],
        [545, 230],
      ].forEach(([x, y], i) =>
        world.interactables.push(
          point(`signal-${i}`, "signal", `Signal ${i + 1}`, x, y, {
            interactionRadius: 58,
          }),
        ),
      );
      world.interactables.push(
        point("dawn-beacon", "heartlight", "The Dawn Beacon", 556, 375, {
          interactionRadius: 55,
        }),
      );
    }
  }
  if (level.craft) {
    world.props.push({
      id: "worktable-base",
      kind: "crates",
      x: 390,
      y: 510,
      width: 62,
      height: 35,
    });
    world.interactables.push(
      point("worktable", "craft", "Crafting worktable", 420, 567, {
        interactionRadius: 56,
      }),
    );
  }
  // All levels keep a depot, allowing a full satchel to be emptied at any time.
  const alternate = [
    ["emberleaf", 110, 220],
    ["moonberry", 222, 390],
    ["glowshard", 465, 375],
    ["emberleaf", 110, 590],
    ["moonberry", 385, 640],
    ["glowshard", 843, 637],
    ["emberleaf", 372, 180],
    ["moonberry", 705, 234],
    ["glowshard", 893, 310],
    ["emberleaf", 75, 640],
    ["moonberry", 705, 454],
    ["glowshard", 1016, 526],
  ];
  if (index > 0)
    world.items = alternate.map(
      ([type, x, y], i) => new Item(`pickup-${i}`, type, x, y),
    );
  const flyPositions = [
    [100, 385],
    [370, 225],
    [681, 400],
    [873, 560],
    [450, 655],
  ];
  for (let i = 0; i < level.flies; i++) {
    const [x, y] = flyPositions[i];
    world.interactables.push(
      point(`fly-${i}`, "firefly", "A wandering firefly", x, y, {
        homeX: x,
        homeY: y,
        phase: i * 1.7,
        interactionRadius: 56,
      }),
    );
  }
  const secrets =
    index === 0
      ? [
          [80, 205],
          [890, 653],
        ]
      : [
          [78, 202],
          [896, 648],
        ];
  secrets.forEach(([x, y], i) =>
    world.interactables.push(
      point(`memory-${i}`, "memory", "A forgotten memory", x, y, {
        line: MEMORY_LINES[(index + i) % MEMORY_LINES.length],
        interactionRadius: 42,
      }),
    ),
  );
  rebuildObstacles(world);
  return world;
}
export function rebuildObstacles(world) {
  world.obstacles = [
    ...world.buildings,
    ...world.props,
    { id: "river-north", x: 953, y: 195, width: 143, height: 291 },
    { id: "river-south", x: 953, y: 568, width: 143, height: 128 },
    ...world.lanterns.map((l) => ({
      id: l.id,
      x: l.x - 9,
      y: l.y - 7,
      width: 18,
      height: 14,
    })),
  ];
}
