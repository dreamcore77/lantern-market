import { LEVELS, RECIPES } from "./content.js";
import { ITEM_IDS } from "../data/items.js";
export const SAVE_KEY = "lantern-market-adventure-v1";
const int = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
const num = (n, max) => Number.isFinite(n) && n >= 0 && n <= max;
const counts = (o, keys, max) =>
  o && typeof o === "object" && keys.every((k) => int(o[k], max));
const strings = (v, max) =>
  Array.isArray(v) &&
  v.length <= max &&
  v.every((x) => typeof x === "string" && x.length < 80);
export function parseSave(text) {
  try {
    if (typeof text !== "string" || text.length > 100000) return null;
    const data = JSON.parse(text),
      p = data.profile,
      r = data.run;
    if (
      data.version !== 1 ||
      !p ||
      !r ||
      !Array.isArray(p.stars) ||
      ![6, LEVELS.length].includes(p.stars.length) ||
      !p.stars.every((s) => int(s, 3))
    )
      return null;
    if (
      !int(p.unlocked, p.stars.length - 1) ||
      !int(p.coins, 99999) ||
      !p.upgrades ||
      !["satchel", "boots", "lens"].every(
        (id) => typeof p.upgrades[id] === "boolean",
      )
    )
      return null;
    if (
      !int(r.index, p.unlocked) ||
      !num(r.time, 1e7) ||
      !r.player ||
      !num(r.player.x, 1120) ||
      !num(r.player.y, 720)
    )
      return null;
    if (
      r.view !== undefined &&
      (!r.view ||
        !Number.isFinite(r.view.yaw) ||
        Math.abs(r.view.yaw) > Math.PI ||
        !Number.isFinite(r.view.tilt) ||
        r.view.tilt < -0.48 ||
        r.view.tilt > 0.67 ||
        typeof r.view.first !== "boolean")
    )
      return null;
    const cap = p.upgrades.satchel ? 15 : 9;
    if (
      !counts(r.bag, ITEM_IDS, cap) ||
      Object.values(r.bag).reduce((s, n) => s + n, 0) > cap ||
      !counts(r.storage, ITEM_IDS, 9999) ||
      !counts(r.products, Object.keys(RECIPES), 12) ||
      Object.values(r.products).reduce((s, n) => s + n, 0) > 12
    )
      return null;
    if (
      !strings(r.discovered, 3) ||
      !r.discovered.every((id) => ITEM_IDS.includes(id)) ||
      !strings(r.lit, 3) ||
      !r.lit.every((id) => ["hearth", "river", "garden"].includes(id)) ||
      !strings(r.done, 14)
    )
      return null;
    if (
      !Array.isArray(r.items) ||
      r.items.length > 12 ||
      !r.items.every(
        (i) => i && /^pickup-(?:[0-9]|1[01])$/.test(i.id) && num(i.at, r.time),
      )
    )
      return null;
    if (
      !int(r.runeStep, 3) ||
      !int(r.crafted, 9999) ||
      !int(r.served, LEVELS[r.index].serve ?? 0) ||
      !int(r.visitorSerial, 99999) ||
      !int(r.bestCombo, 9999)
    )
      return null;
    if (
      !["delivered", "heartlight", "completed"].every(
        (k) => typeof r[k] === "boolean",
      )
    )
      return null;
    if (r.dead !== undefined && typeof r.dead !== "boolean") return null;
    if (r.dead && r.completed) return null;
    if (r.finishTime !== null && !num(r.finishTime, r.time)) return null;
    if (
      r.completed &&
      (!r.result ||
        !int(r.result.stars, 3) ||
        !num(r.result.time, r.time) ||
        !int(r.result.earned, 1000) ||
        !int(r.result.memories, 2) ||
        typeof r.result.final !== "boolean" ||
        r.finishTime === null)
    )
      return null;
    if (
      r.shadows !== undefined &&
      (!Array.isArray(r.shadows) ||
        r.shadows.length > 3 ||
        !r.shadows.every((s) => s && num(s.x, 1120) && num(s.y, 720)))
    )
      return null;
    if (!Array.isArray(r.customers) || r.customers.length > 3) return null;
    for (const c of r.customers) {
      if (
        !c ||
        typeof c.id !== "string" ||
        c.id.length > 60 ||
        !["Sable", "Mira", "Orlo"].includes(c.name) ||
        !["#d2b68d", "#a9bfde", "#c19b7c"].includes(c.color) ||
        c.kind !== "customer" ||
        !["entering", "waiting", "leaving"].includes(c.state) ||
        !Object.hasOwn(RECIPES, c.order) ||
        !num(c.x, 1120) ||
        !num(c.y, 720) ||
        !num(c.targetX, 1120) ||
        !num(c.targetY, 720) ||
        !num(c.patience, 65) ||
        !int(c.slot, 2) ||
        !int(c.serial, 99999) ||
        !int(c.waypoint, 1) ||
        typeof c.done !== "boolean" ||
        !num(c.interactionRadius, 100)
      )
        return null;
    }
    if (p.stars.length === 6) {
      // Previously, tea and market runs could finish before every lamp was lit.
      // Keep those completed expeditions safe when upgrading the campaign.
      if (r.completed) r.lit = ["hearth", "river", "garden"];
      p.stars.push(0, 0);
      if (p.stars[5] > 0) p.unlocked = Math.max(p.unlocked, 6);
    }
    if (r.result) r.result.final = r.index === LEVELS.length - 1;
    return data;
  } catch {
    return null;
  }
}
export class SaveSystem {
  constructor(storage) {
    this.storage = storage;
    this.status = "ready";
  }
  load() {
    try {
      const text = this.storage?.getItem(SAVE_KEY);
      if (!text) return null;
      const data = parseSave(text);
      if (!data) this.status = "invalid";
      return data;
    } catch {
      this.status = "unavailable";
      return null;
    }
  }
  save(game) {
    try {
      if (!this.storage) throw new Error("No browser storage");
      this.storage.setItem(SAVE_KEY, JSON.stringify(game.snapshot()));
      this.status = "saved";
      return true;
    } catch {
      this.status = "unavailable";
      return false;
    }
  }
}
