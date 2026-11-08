import { ITEMS } from "../data/items.js";
import { footprint } from "../systems/CollisionSystem.js";

const TAU = Math.PI * 2;
function rect(c, x, y, w, h, color, r = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function circle(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}
function ellipse(c, x, y, rx, ry, color) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.fill();
}
function text(
  c,
  label,
  x,
  y,
  size = 12,
  color = "#d7d7b6",
  font = "sans-serif",
) {
  c.font = `${size}px ${font}`;
  c.fillStyle = color;
  c.textAlign = "center";
  c.fillText(label, x, y);
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "#ffcf7200");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
function polygon(c, points, color) {
  c.fillStyle = color;
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
}

export class Renderer {
  constructor(canvas, miniMap, world) {
    this.canvas = canvas;
    this.c = canvas.getContext("2d");
    this.map = miniMap;
    this.m = miniMap.getContext("2d");
    if (!this.c || !this.m) throw new Error("Canvas 2D is unavailable.");
    this.reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.ground = document.createElement("canvas");
    this.ground.width = world.width;
    this.ground.height = world.height;
    this.drawGround(this.ground.getContext("2d"), world);
  }
  drawGround(c, w) {
    const gradient = c.createLinearGradient(0, 0, w.width, w.height);
    gradient.addColorStop(0, w.palette?.[0] ?? "#29464a");
    gradient.addColorStop(1, w.palette?.[1] ?? "#203c40");
    c.fillStyle = gradient;
    c.fillRect(0, 0, w.width, w.height);
    // Fixed arithmetic patterns make scenery stable instead of flickering each frame.
    for (let y = 35; y < 700; y += 31)
      for (let x = 32; x < 1100; x += 45) {
        rect(
          c,
          x + (((y / 31) | 0) % 2) * 20,
          y,
          40,
          26,
          (x + y) % 3 ? "#31505255" : "#63807810",
          4,
        );
        rect(c, x + 3, y + 3, 30, 1, "#93aa8a08");
      }
    // Broad stone paths connect the north houses, plaza, bridge and keeper's stall.
    rect(c, 50, 208, 900, 90, "#a2a18a12", 12);
    rect(c, 366, 190, 110, 485, "#a2a18a0d", 12);
    rect(c, 350, 376, 606, 100, "#b0ae8811", 15);
    rect(c, 514, 364, 124, 316, "#b0ae880e", 12);
    c.strokeStyle = "#adbc9720";
    c.lineWidth = 2;
    c.strokeRect(47, 33, 1049, 658);
    for (let x = 45; x < 1100; x += 37) {
      rect(c, x, 681, 33, 16, "#334e4c", 3);
      rect(c, x, 681, 33, 3, "#5b6f5c", 2);
    }
    for (let y = 45; y < 681; y += 37) {
      rect(c, 20, y, 23, 33, "#304d4b", 3);
      rect(c, 20, y, 23, 4, "#607362", 2);
    }
    rect(c, 955, 195, 165, 501, "#163b47");
    for (let y = 204; y < 697; y += 32) {
      rect(c, 956, y, 8, 28, "#718074", 2);
      rect(c, 964, y + 4, 2, 20, "#abc0a333");
    }
    // The bridge is the only crossing; collision data leaves the same opening.
    rect(c, 948, 486, 172, 82, "#7e7360");
    for (let x = 952; x < 1120; x += 15) {
      rect(c, x, 491, 12, 72, "#9c8b69");
      rect(c, x + 2, 497, 1, 60, "#c5b48344");
    }
    rect(c, 944, 485, 176, 6, "#c3b28c");
    rect(c, 944, 563, 176, 6, "#c3b28c");
    [945, 1104].forEach((x) => {
      rect(c, x, 481, 8, 13, "#697565");
      rect(c, x, 557, 8, 15, "#697565");
    });
    text(c, "R I V E R   W A L K", 1018, 455, 10, "#91adac");
    text(
      c,
      w.name ? w.name.toUpperCase() : "L A N T E R N   S Q U A R E",
      563,
      253,
      14,
      "#c5cbb346",
      "Georgia",
    );
    text(c, "KEEPER'S CORNER", 568, 677, 10, "#b8c1a36b");
    // Small planted borders sit outside traversable space.
    for (let i = 0; i < 42; i++) {
      const x = 55 + i * 25,
        y = 30 + Math.sin(i * 2.1) * 7;
      circle(c, x, y, 9 + (i % 3) * 2, i % 2 ? "#2e5147" : "#3d5c4e");
      if (i % 4 === 0) circle(c, x + 2, y - 2, 2, "#a3a469");
    }
    for (let i = 0; i < 44; i++) {
      const x = 70 + ((i * 167) % 850),
        y = 200 + ((i * 97) % 460);
      if (i % 4 === 0) {
        rect(c, x, y, 3, 8, "#6d8d6b55");
        rect(c, x + 4, y - 3, 2, 10, "#78916e44");
      }
    }
  }
  building(b) {
    const c = this.c,
      { x, y, width: w, height: h } = b;
    rect(c, x + 7, y + 8, w, h, "#0c242a66", 6);
    rect(c, x, y, w, h, "#776f5b", 4);
    rect(c, x, y + h - 31, w, 31, "#a29676", 3);
    rect(c, x + 10, y + h - 26, w - 20, 25, "#8b8166");
    rect(c, x + w / 2 - 16, y + h - 35, 32, 35, "#243a38", 3);
    rect(c, x + w / 2 - 2, y + h - 33, 2, 31, "#7a8365");
    [x + 28, x + w - 60].forEach((wx) => {
      glow(c, wx + 17, y + h - 18, 36, "#ffcd7630");
      rect(c, wx, y + h - 28, 34, 19, "#e8c77d", 2);
      rect(c, wx + 15, y + h - 28, 3, 19, "#5d6653");
      rect(c, wx, y + h - 20, 34, 2, "#5d6653");
    });
    polygon(
      c,
      [
        [x - 5, y + 19],
        [x + w / 2, y - 9],
        [x + w + 5, y + 19],
        [x + w - 1, y + h - 35],
        [x + 1, y + h - 35],
      ],
      b.roof,
    );
    c.strokeStyle = "#d9d4af16";
    c.lineWidth = 2;
    for (let yy = y + 22; yy < y + h - 32; yy += 13) {
      c.beginPath();
      c.moveTo(x + 5, yy);
      c.lineTo(x + w - 5, yy);
      c.stroke();
    }
    c.strokeStyle = "#d8cfaa33";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x - 5, y + 19);
    c.lineTo(x + w / 2, y - 9);
    c.lineTo(x + w + 5, y + 19);
    c.stroke();
    rect(c, x + w / 2 - 76, y + h - 47, 152, 19, "#293c35", 3);
    text(c, b.name, x + w / 2, y + h - 34, 9, "#e6d8ab");
    rect(c, x + w - 40, y + 3, 20, 24, "#655f57");
    rect(c, x + w - 43, y + 1, 26, 6, "#979177", 2);
  }
  prop(p) {
    const c = this.c,
      { x, y, width: w, height: h } = p;
    rect(c, x + 5, y + 6, w, h, "#0b252865", 5);
    if (p.kind === "planter") {
      rect(c, x, y, w, h, "#6d7862", 6);
      rect(c, x + 5, y + 5, w - 10, h - 10, "#31463c", 4);
      for (let i = 0; i < 9; i++) {
        const px = x + 12 + (i * (w - 24)) / 8;
        circle(
          c,
          px,
          y + 18 + Math.sin(i * 2) * 6,
          12,
          i % 2 ? "#78916a" : "#597d62",
        );
        if (i % 3 === 0) circle(c, px + 3, y + 13, 3, "#ddbc80");
      }
      rect(c, x, y + h - 6, w, 6, "#9b9a79", 2);
    } else if (p.kind === "wall") {
      rect(c, x, y, w, h, "#697668", 3);
      for (let yy = y + 5; yy < y + h; yy += 21) {
        rect(c, x + 2, yy, w - 4, 17, "#87917b", 2);
        rect(c, x + 4, yy + 2, 5, 2, "#b4b69766");
      }
    } else if (p.kind === "fountain") {
      rect(c, x - 1, y - 1, w + 2, h + 2, "#7a8a7a", 23);
      rect(c, x + 6, y + 6, w - 12, h - 12, "#385d61", 18);
      c.strokeStyle = "#95b8ae50";
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(x + w / 2, y + h / 2, 29, 18, 0, 0, TAU);
      c.stroke();
      rect(c, x + w / 2 - 13, y + h / 2 - 14, 26, 27, "#98a38c", 7);
      ellipse(c, x + w / 2, y + h / 2 - 15, 21, 10, "#b5baa0");
      ellipse(c, x + w / 2, y + h / 2 - 18, 16, 6, "#4e7572");
    } else if (p.kind === "crates") {
      for (const [xx, yy, ww, hh] of [
        [x, y, 35, 29],
        [x + 32, y + 19, 34, 37],
        [x + 2, y + 32, 27, 24],
      ]) {
        rect(c, xx, yy, ww, hh, "#9c8864", 2);
        rect(c, xx + 4, yy + 4, ww - 8, hh - 8, "#6e6d51");
        c.strokeStyle = "#b7a174";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(xx + 5, yy + 5);
        c.lineTo(xx + ww - 5, yy + hh - 5);
        c.stroke();
      }
    } else if (p.kind === "stall") {
      rect(c, x + 6, y + 12, w - 12, h - 12, "#665d45", 3);
      rect(c, x + 4, y + h - 27, w - 8, 25, "#a28b5e", 3);
      for (let xx = x + 11; xx < x + w - 5; xx += 22)
        rect(c, xx, y + h - 25, 2, 21, "#cfba7a33");
      rect(c, x - 7, y - 4, w + 14, 66, "#446d63", 4);
      for (let xx = x - 4; xx < x + w + 5; xx += 40) {
        rect(c, xx, y - 2, 20, 63, "#aeb992", 2);
      }
      rect(c, x - 7, y + 57, w + 14, 7, "#d1c796", 2);
      rect(c, x + 49, y + 67, 78, 20, "#293c31", 3);
      text(c, "YOUR STALL", x + w / 2, y + 81, 10, "#e3d3a0");
      circle(c, x + 20, y + 78, 8, "#6d8e68");
      circle(c, x + w - 20, y + 78, 8, "#b99670");
      glow(c, x - 6, y + 63, 35, "#ffca7040");
      glow(c, x + w + 6, y + 63, 35, "#ffca7040");
      rect(c, x - 12, y + 49, 12, 18, "#e1b46c", 4);
      rect(c, x + w, y + 49, 12, 18, "#e1b46c", 4);
    }
  }
  lantern(l, t, selected) {
    const c = this.c;
    if (l.isLit) {
      glow(c, l.x, l.y - 25, 130, "#ffd87a21");
      glow(c, l.x, l.y - 37, 55, "#ffc55c35");
    }
    ellipse(c, l.x, l.y + 4, 19, 7, "#10282e88");
    rect(c, l.x - 7, l.y - 4, 14, 11, "#849080", 3);
    rect(c, l.x - 3, l.y - 49, 6, 48, "#a1a48b", 2);
    rect(c, l.x - 12, l.y - 48, 24, 28, l.isLit ? "#e6bf71" : "#445d60", 5);
    rect(c, l.x - 14, l.y - 51, 28, 5, "#a1a48b", 2);
    rect(c, l.x - 14, l.y - 22, 28, 4, "#a1a48b", 2);
    rect(c, l.x - 7, l.y - 44, 2, 19, l.isLit ? "#fff0ad" : "#6e8683");
    rect(c, l.x + 6, l.y - 44, 2, 19, "#8a8a65");
    if (!l.isLit) {
      text(
        c,
        "✧",
        l.x,
        l.y - 67 + Math.sin(t * 2) * 2,
        18,
        selected ? "#f0d48d" : "#aeb7a4",
      );
    }
    if (selected) this.selection(l.x, l.y, 28);
    if (l.isLit) text(c, "✦", l.x, l.y - 63, 10, "#e7cb7a");
  }
  selection(x, y, r) {
    const c = this.c;
    c.strokeStyle = "#e5d59b";
    c.lineWidth = 1.5;
    c.setLineDash([4, 5]);
    c.beginPath();
    c.ellipse(x, y + 4, r, r * 0.48, 0, 0, TAU);
    c.stroke();
    c.setLineDash([]);
  }
  item(item, t, selected) {
    const c = this.c,
      { x, y, type } = item,
      bob = this.reducedMotion ? 0 : Math.sin(t * 2.3 + x) * 2;
    glow(
      c,
      x,
      y,
      32,
      type === "glowshard"
        ? "#f6cc8030"
        : type === "moonberry"
          ? "#bf9de322"
          : "#9ed8b624",
    );
    ellipse(c, x, y + 5, 13, 5, "#0b292e66");
    c.save();
    c.translate(x, y - 4 + bob);
    if (type === "emberleaf") {
      polygon(
        c,
        [
          [0, 8],
          [-12, -1],
          [-7, -13],
          [2, -5],
          [8, -17],
          [13, -5],
          [6, 7],
        ],
        "#94cdaa",
      );
      c.strokeStyle = "#c8e1ae";
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(-1, 10);
      c.lineTo(3, -8);
      c.stroke();
    } else if (type === "moonberry") {
      polygon(
        c,
        [
          [-7, -9],
          [0, -17],
          [9, -11],
          [3, -6],
        ],
        "#85b5a1",
      );
      [
        [-6, 0],
        [6, -1],
        [0, 7],
      ].forEach(([xx, yy]) => {
        circle(c, xx, yy, 6, "#b191cd");
        circle(c, xx - 2, yy - 2, 1.6, "#e9d2eb");
      });
    } else {
      polygon(
        c,
        [
          [0, -17],
          [10, -3],
          [6, 11],
          [-7, 9],
          [-10, -4],
        ],
        "#e9c987",
      );
      polygon(
        c,
        [
          [0, -17],
          [2, 1],
          [10, -3],
        ],
        "#fff0b6",
      );
      polygon(
        c,
        [
          [2, 1],
          [6, 11],
          [-7, 9],
        ],
        "#bfa979",
      );
    }
    c.restore();
    if (selected) {
      this.selection(x, y, 22);
      text(c, ITEMS[type].name, x, y - 32, 11, "#f2e6bf");
    } else if (!this.reducedMotion)
      text(
        c,
        "·",
        x + 12,
        y - 17 + Math.sin(t * 1.8 + x) * 5,
        20,
        ITEMS[type].color,
      );
  }
  player(p) {
    const c = this.c,
      bob =
        p.moving && !this.reducedMotion ? Math.sin(p.walkTime * 15) * 1.7 : 0;
    ellipse(c, p.x, p.y + 5, 17, 7, "#0a252a99");
    c.save();
    c.translate(p.x, p.y + bob);
    const step = p.moving ? Math.sin(p.walkTime * 15) * 3 : 0;
    rect(c, -10, 0 + step, 7, 7, "#344840", 2);
    rect(c, 3, 0 - step, 7, 7, "#344840", 2);
    polygon(
      c,
      [
        [-10, -25],
        [9, -25],
        [16, -2],
        [-15, -2],
      ],
      p.bodyColor,
    );
    rect(c, -12, -22, 8, 18, "#6ca295", 3);
    rect(c, 7, -22, 7, 18, "#6ca295", 3);
    circle(c, 0, -33, 10, "#e3c9a6");
    ellipse(c, 0, -39, 15, 5, "#d6ba7b");
    rect(c, -9, -48, 18, 10, "#b49a65", 5);
    rect(c, -10, -26, 20, 5, p.scarfColor, 2);
    rect(c, 8, -24, 6, 14, "#d5a75b", 2);
    const look = p.facing.x * 3;
    circle(c, look - 3, -33, 1, "#34483e");
    circle(c, look + 3, -33, 1, "#34483e");
    c.restore();
    text(c, "KEEPER", p.x, p.y + 24, 8, "#c5dfcc");
  }
  draw(game) {
    const c = this.c,
      w = game.world,
      t = this.reducedMotion ? 0 : game.time;
    c.clearRect(0, 0, w.width, w.height);
    c.drawImage(this.ground, 0, 0);
    // Water and fireflies are decorative; all gameplay state stays outside rendering.
    for (let i = 0; i < 20; i++) {
      const yy = 217 + ((i * 73) % 450);
      if (yy > 481 && yy < 575) continue;
      rect(
        c,
        980 + ((i * 43) % 110) + Math.sin(t * 0.6 + i) * 5,
        yy,
        12 + (i % 4) * 5,
        1,
        "#a6c8c023",
      );
    }
    const actors = [
      ...w.buildings.map((b) => ({
        depth: b.y + b.height,
        draw: () => this.building(b),
      })),
      ...w.props.map((p) => ({
        depth: p.y + p.height,
        draw: () => this.prop(p),
      })),
      ...w.lanterns.map((l) => ({
        depth: l.y,
        draw: () => this.lantern(l, t, game.target === l),
      })),
      ...w.items
        .filter((i) => !i.collected)
        .map((i) => ({
          depth: i.y,
          draw: () => this.item(i, t, game.target === i),
        })),
      { depth: game.player.y, draw: () => this.player(game.player) },
    ];
    actors.push(...(this.extraActors?.(game) ?? []));
    actors.sort((a, b) => a.depth - b.depth).forEach((actor) => actor.draw());
    // More lights return as the player restores the memory lanterns.
    this.stringLights(75, 193, 906, 196, game.litCount);
    this.stringLights(353, 474, 909, 474, game.litCount);
    if (game.target === w.depot) this.selection(w.depot.x, w.depot.y, 35);
    text(c, "↓ STORE INGREDIENTS", w.depot.x, w.depot.y + 24, 9, "#c7ccaa");
    for (let i = 0; i < 18; i++) {
      const x = 80 + ((i * 137) % 820) + Math.sin(t * 0.25 + i) * 11,
        y = 220 + ((i * 73) % 410) + Math.cos(t * 0.4 + i) * 9;
      const alpha = 0.18 + (0.22 * (1 + Math.sin(t + i))) / 2;
      c.globalAlpha = alpha;
      circle(c, x, y, 1.5, "#f4db9c");
      c.globalAlpha = 1;
    }
    for (const e of game.effects) {
      const age = game.time - e.start;
      c.globalAlpha = Math.max(0, 1 - age / 1.5);
      if (!this.reducedMotion)
        for (let i = 0; i < 10; i++) {
          const a = (i * TAU) / 10;
          circle(
            c,
            e.x + Math.cos(a) * age * 32,
            e.y - 20 + Math.sin(a) * age * 27 - age * 20,
            2,
            "#f7d990",
          );
        }
      text(
        c,
        {
          light: "LIGHT RESTORED",
          collect: "+1 ingredient",
          deposit: "STORED",
          memory: "MEMORY FOUND",
          firefly: "+1 firefly",
          rune: "A NOTE REMEMBERED",
          gift: "A LITTLE KINDNESS",
          serve: "HAPPY VISITOR",
          craft: "FRESHLY MADE",
          unpack: "INGREDIENTS RETURNED",
          finale: "THE HEARTLIGHT WAKES",
        }[e.type] ?? "A LITTLE LIGHT",
        e.x,
        e.y - 50 - age * 14,
        11,
        "#f9e5ad",
      );
      c.globalAlpha = 1;
    }
    this.afterWorld?.(game);
    const vignette = c.createRadialGradient(560, 360, 220, 560, 360, 680);
    vignette.addColorStop(0, "#05182000");
    vignette.addColorStop(1, "#05182044");
    c.fillStyle = vignette;
    c.fillRect(0, 0, w.width, w.height);
    if (game.debug) this.debug(game);
    this.miniMap(game);
  }
  stringLights(x1, y1, x2, y2, lit) {
    const c = this.c;
    c.strokeStyle = "#c8ba8d55";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x1, y1);
    c.quadraticCurveTo((x1 + x2) / 2, y1 + 48, x2, y2);
    c.stroke();
    for (let i = 0; i <= 15; i++) {
      const u = i / 15,
        x = x1 + (x2 - x1) * u,
        y = y1 + (y2 - y1) * u + 96 * u * (1 - u),
        active = i % 4 <= lit;
      if (active) glow(c, x, y + 5, 17, "#f1c77320");
      rect(c, x - 3, y + 2, 6, 9, active ? "#e1c485" : "#71867b", 2);
    }
  }
  miniMap(game) {
    const c = this.m,
      w = game.world,
      sx = this.map.width / w.width,
      sy = this.map.height / w.height;
    c.clearRect(0, 0, this.map.width, this.map.height);
    c.save();
    c.scale(sx, sy);
    rect(c, 0, 0, w.width, w.height, "#152922", 12);
    game.world.obstacles.forEach((o) =>
      rect(c, o.x, o.y, o.width, o.height, "#3c5144", 4),
    );
    w.items
      .filter((i) => !i.collected)
      .forEach((i) => circle(c, i.x, i.y, 5, "#91a38b"));
    w.lanterns.forEach((l) =>
      circle(c, l.x, l.y, 13, l.isLit ? "#dfc67e" : "#716d53"),
    );
    rect(c, w.depot.x - 15, w.depot.y - 13, 30, 26, "#8eb5a0");
    circle(c, game.player.x, game.player.y, 14, "#e1f0c9");
    c.restore();
  }
  debug(game) {
    const c = this.c;
    c.save();
    c.strokeStyle = "#ff7f8399";
    c.fillStyle = "#ff7f8318";
    c.lineWidth = 1;
    game.world.obstacles.forEach((o) => {
      c.fillRect(o.x, o.y, o.width, o.height);
      c.strokeRect(o.x, o.y, o.width, o.height);
    });
    const f = footprint(game.player);
    c.strokeStyle = "#a7f3cc";
    c.strokeRect(f.x, f.y, f.width, f.height);
    c.setLineDash([4, 4]);
    for (const target of [
      ...game.world.lanterns,
      ...game.world.items.filter((i) => !i.collected),
      game.world.depot,
    ]) {
      c.strokeStyle = "#f4e59b55";
      c.beginPath();
      c.arc(target.x, target.y, target.interactionRadius, 0, TAU);
      c.stroke();
    }
    c.setLineDash([]);
    rect(c, 400, 10, 340, 24, "#102820ee", 4);
    text(
      c,
      `DEBUG · AABB + perception range · x ${Math.round(game.player.x)} / y ${Math.round(game.player.y)}`,
      570,
      26,
      10,
      "#d4eac5",
    );
    c.restore();
  }
}
