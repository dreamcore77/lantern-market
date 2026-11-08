import { RECIPES } from "./content.js";
const ORDER_IDS = Object.keys(RECIPES);
const PROFILES = [
  { name: "Sable", color: "#d2b68d" },
  { name: "Mira", color: "#a9bfde" },
  { name: "Orlo", color: "#c19b7c" },
];
export function newCustomer(serial) {
  const profile = PROFILES[serial % 3],
    slot = serial % 3;
  return {
    id: `visitor-${serial}`,
    kind: "customer",
    ...profile,
    serial,
    slot,
    x: 905,
    y: 648,
    interactionRadius: 58,
    state: "entering",
    order: ORDER_IDS[serial % 3],
    patience: 65,
    waypoint: 0,
    done: false,
    targetX: 750 + slot * 68,
    targetY: 450 + slot * 8,
  };
}
function stepToward(customer, x, y, dt) {
  const dx = x - customer.x,
    dy = y - customer.y,
    d = Math.hypot(dx, dy),
    step = 95 * dt;
  if (d <= step) {
    customer.x = x;
    customer.y = y;
    return true;
  }
  customer.x += (dx / d) * step;
  customer.y += (dy / d) * step;
  return false;
}
export function updateMarket(game, dt) {
  if (!game.level.serve) return;
  const customers = game.world.customers;
  for (let slot = 0; slot < 3; slot++)
    if (
      !game.completed &&
      game.served < game.level.serve &&
      !customers.some((c) => c.slot === slot && !c.done)
    ) {
      let serial = game.visitorSerial++;
      while (serial % 3 !== slot) serial = game.visitorSerial++;
      customers.push(newCustomer(serial));
    }
  for (const c of customers) {
    if (game.served >= game.level.serve && c.state !== "leaving") {
      c.state = "leaving";
      c.waypoint = 0;
    }
    if (c.state === "entering") {
      const arrived =
        c.waypoint === 0
          ? stepToward(c, 905, 460, dt)
          : stepToward(c, c.targetX, c.targetY, dt);
      if (arrived) {
        if (c.waypoint === 0) c.waypoint = 1;
        else c.state = "waiting";
      }
    } else if (c.state === "waiting") {
      c.patience -= dt;
      if (c.patience <= 0) {
        c.order = ORDER_IDS[(ORDER_IDS.indexOf(c.order) + 1) % 3];
        c.patience = 65;
        game.notice = {
          text: `${c.name} is trying something new: ${RECIPES[c.order].name}.`,
          ttl: 3,
        };
      }
    } else if (c.state === "leaving") {
      const arrived =
        c.waypoint === 0
          ? stepToward(c, 905, 460, dt)
          : stepToward(c, 905, 648, dt);
      if (arrived) {
        if (c.waypoint === 0) c.waypoint = 1;
        else c.done = true;
      }
    }
  }
  game.world.customers = customers.filter((c) => !c.done);
}
export function serve(game, customer) {
  if (game.served >= game.level.serve)
    return {
      ok: false,
      message: "Everyone has been served. Enjoy the evening!",
    };
  if (customer.state !== "waiting")
    return {
      ok: false,
      message: "This visitor is still walking. Give them a moment.",
    };
  if (!game.products[customer.order])
    return {
      ok: false,
      message: `${customer.name} would love ${RECIPES[customer.order].name}. Make one at the worktable.`,
    };
  game.products[customer.order]--;
  game.served++;
  customer.state = "leaving";
  customer.waypoint = 0;
  game.combo = game.time - game.lastServe < 18 ? game.combo + 1 : 1;
  game.lastServe = game.time;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  return {
    ok: true,
    effect: "serve",
    message: `${customer.name}: “Exactly what I needed. Thank you!”${game.combo > 1 ? ` · ${game.combo} happy visitors in a row!` : ""}`,
  };
}
