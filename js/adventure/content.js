export const RECIPES = {
  tea: {
    name: "Moonberry Tea",
    symbol: "♨",
    color: "#b7d3b6",
    cost: { emberleaf: 2, moonberry: 1 },
    description: "A little warmth for a long evening.",
  },
  jam: {
    name: "Starlit Jam",
    symbol: "●",
    color: "#d5a6c9",
    cost: { moonberry: 2, emberleaf: 1 },
    description: "Nori remembers this recipe from home.",
  },
  charm: {
    name: "Lantern Charm",
    symbol: "✧",
    color: "#efcf86",
    cost: { glowshard: 2, emberleaf: 1 },
    description: "A tiny charm that holds a memory of light.",
  },
};
export const UPGRADES = [
  {
    id: "satchel",
    name: "Room for wonder",
    cost: 25,
    description: "Six extra ingredient spaces. Your satchel grows to 15.",
  },
  {
    id: "boots",
    name: "Wandering boots",
    cost: 30,
    description: "Walk and sprint 20% faster in every level.",
  },
  {
    id: "lens",
    name: "Firefly lens",
    cost: 35,
    description: "Reach objects from a little farther away.",
  },
];
export const CHAPTERS = [
  { name: "A Spark Returns", subtitle: "Every beginning is a small one." },
  {
    name: "Returning Voices",
    subtitle: "The city remembers through its people.",
  },
  { name: "The Small Lights Festival", subtitle: "No one has to shine alone." },
  {
    name: "Beyond the Lamplight",
    subtitle: "Carry a little courage into the dark.",
  },
];
export const LEVELS = [
  {
    id: "gathering",
    chapter: 0,
    title: "The Gathering",
    location: "Lantern Square",
    tag: "EXPLORE & RESTORE",
    par: 240,
    color: "#c8b97c",
    map: 0,
    intro:
      "Sable left you the keys to a sleeping market. Relight its memory lanterns and fill the shelves. Somewhere in the square, two forgotten memories are waiting.",
    hint: "Walk close and press E. Look for the striped stall on the south side. Approach its counter from the fence. Store three of every ingredient.",
    outro:
      "The first light travels from window to window. Beyond the square, a little golden flicker is calling you.",
    type: "gather",
    flies: 0,
  },
  {
    id: "garden",
    chapter: 0,
    title: "The Firefly Garden",
    location: "Whispering Garden",
    tag: "CHASE & DISCOVER",
    par: 180,
    color: "#a4cd9d",
    map: 1,
    intro:
      "Piko, a wayward lantern spirit, has scattered five fireflies across the old garden. They will settle down when the garden lights return.",
    hint: "Catch five drifting fireflies with E, and restore all three garden lanterns. Hold Shift to sprint.",
    outro:
      "Five fireflies make a little constellation. Piko follows you home, and a familiar scent of tea fills the street.",
    type: "garden",
    flies: 5,
  },
  {
    id: "tea",
    chapter: 1,
    title: "A Cup for Nori",
    location: "Tea House Courtyard",
    tag: "GATHER & CRAFT",
    par: 300,
    color: "#d9a58e",
    map: 2,
    intro:
      "Nori wants to reopen the teahouse, but the recipes feel like distant memories. Make two Moonberry Teas and one Starlit Jam, then bring them to her.",
    hint: "Use E at the worktable to craft. Recipes use ingredients from your bag AND your stall. Plants regrow here.",
    outro:
      "Nori takes one sip and smiles. “There you are. I thought I had forgotten.” Across the river, Orlo is trying to wake an old machine.",
    type: "tea",
    flies: 0,
    craft: true,
    regrow: 10,
  },
  {
    id: "echoes",
    chapter: 1,
    title: "The River of Echoes",
    location: "Echo River Gardens",
    tag: "OBSERVE & SOLVE",
    par: 240,
    color: "#a6bfdc",
    map: 3,
    intro:
      "Orlo found three memory stones, but their order has been lost. The river remembers: first the leaf, then the moon, then the star.",
    hint: "Touch LEAF → MOON → STAR with E. A wrong choice only resets the sequence. Solve it to unlock the river lantern.",
    outro:
      "The stones answer in harmony. A path of light crosses the water. For the first time in years, people are coming to the market.",
    type: "runes",
    flies: 3,
  },
  {
    id: "market",
    chapter: 2,
    title: "The Night Market",
    location: "Market Promenade",
    tag: "CRAFT & SERVE",
    par: 360,
    color: "#d8ae77",
    map: 4,
    intro:
      "The square is alive again. Prepare tea, jam and charms, then bring the matching goods to your visitors. A good market begins with a little kindness.",
    hint: "Craft at the worktable; press E beside a visitor to serve their order. Serve six visitors. Requests change when patience runs out, but shadows can still catch you.",
    outro:
      "Six visitors leave with something they needed. Nori brings a table, Orlo hangs the lights, and Piko has one last surprise.",
    type: "market",
    flies: 0,
    craft: true,
    regrow: 8,
    serve: 6,
  },
  {
    id: "festival",
    chapter: 2,
    title: "A Thousand Small Lights",
    location: "Heartlight Festival",
    tag: "THE FESTIVAL",
    par: 480,
    color: "#dec58f",
    map: 5,
    intro:
      "The Heartlight can shine again, but it needs a whole neighborhood of memories. Light three lanterns with crafted charms, gather five fireflies, and help four visitors.",
    hint: "Each lantern needs one Lantern Charm. When all three goals are done, press E at the Heartlight fountain to finish the festival.",
    outro:
      "The Heartlight wakes. It never needed one brilliant keeper. It needed a city willing to remember together. And tonight, every window has a light.",
    type: "festival",
    flies: 5,
    craft: true,
    regrow: 7,
    serve: 4,
  },
  {
    id: "orchard",
    chapter: 3,
    title: "The Forgotten Orchard",
    location: "Moonroot Orchard",
    tag: "SHELTER & EXPLORE",
    par: 300,
    color: "#b9c789",
    map: 6,
    type: "garden",
    flies: 5,
    intro:
      "Beyond the festival, an orchard has lost its lights. Shadows patrol the winding hedges. Lead five fireflies home and reopen a path through the trees.",
    hint: "Light all three orchard lamps and catch five fireflies. Golden circles are safe places to rest. All shadows vanish only when every lamp is lit.",
    outro:
      "The orchard glows again. Above its branches, the old watchtower waits for a signal.",
  },
  {
    id: "watchtower",
    chapter: 3,
    title: "Dawn at the Watchtower",
    location: "The Last Watch",
    tag: "CRAFT & SURVIVE",
    par: 480,
    color: "#c6b2db",
    map: 7,
    type: "beacon",
    flies: 0,
    craft: true,
    regrow: 6,
    intro:
      "Three signal stations surround the watchtower. Each needs a Lantern Charm. Restore the signals, light the sealed northern lamp, then send one last light toward dawn.",
    hint: "Light the garden lamp beside the worktable for shelter. Craft three charms and press E at each signal station. Repair all signals to unlock the River Lantern; light every lamp, then wake the Dawn Beacon.",
    outro:
      "The signal crosses the hills. The shadows retreat, the first birds answer, and Lumenfall finally welcomes the morning.",
  },
];
export const MEMORY_LINES = [
  "A market bell. A shared umbrella. Someone waiting for you.",
  "A recipe written in the margin of a letter: “Make enough for two.”",
  "Orlo once fixed every lantern on this street in a single night.",
  "Nori always saved the last cup for whoever arrived late.",
  "Piko was not lost. It was looking for a place to belong.",
  "The festival began with three neighbors and one borrowed candle.",
];
