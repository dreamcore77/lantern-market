export class Item {
  constructor(id, type, x, y) {
    Object.assign(this, {
      id,
      kind: "item",
      type,
      x,
      y,
      interactionRadius: 54,
      collected: false,
    });
  }
}
