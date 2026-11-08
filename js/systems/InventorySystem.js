import { ITEM_IDS, INVENTORY_CAPACITY } from "../data/items.js";
export class Inventory {
  constructor(capacity = INVENTORY_CAPACITY) {
    if (!Number.isInteger(capacity) || capacity < 1)
      throw new RangeError("Capacity must be a positive integer.");
    this.capacity = capacity;
    this.counts = Object.fromEntries(ITEM_IDS.map((id) => [id, 0]));
  }
  get total() {
    return Object.values(this.counts).reduce((sum, count) => sum + count, 0);
  }
  add(type, amount = 1) {
    if (
      !Object.hasOwn(this.counts, type) ||
      !Number.isInteger(amount) ||
      amount <= 0 ||
      this.total + amount > this.capacity
    )
      return false;
    this.counts[type] += amount;
    return true;
  }
  depositInto(storage) {
    const moved = this.total;
    for (const type of ITEM_IDS) {
      storage[type] += this.counts[type];
      this.counts[type] = 0;
    }
    return moved;
  }
}
