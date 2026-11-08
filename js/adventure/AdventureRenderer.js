import { Renderer } from "../rendering/Renderer.js";
import { LIGHT_RADIUS } from "./Shadows.js";
import { RECIPES } from "./content.js";
const TAU = Math.PI * 2;
const dot = (c, x, y, r, color) => {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
};
const box = (c, x, y, w, h, color, r = 3) => {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};
const label = (c, s, x, y, size = 10, color = "#eddfb9") => {
  c.textAlign = "center";
  c.font = `${size}px sans-serif`;
  c.fillStyle = color;
  c.fillText(s, x, y);
};
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "#ffe29b00");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
export class AdventureRenderer extends Renderer {
  draw(game) {
    if (this.lastWorld !== game.world) {
      this.lastWorld = game.world;
      this.drawGround(this.ground.getContext("2d"), game.world);
    }
    super.draw(game);
  }
  extraActors(game) {
    return [
      ...game.world.lanterns
        .filter((l) => l.isLit)
        .map((l) => ({
          depth: -1,
          draw: () => {
            const c = this.c;
            glow(c, l.x, l.y, LIGHT_RADIUS, "#f8d88433");
            c.save();
            c.strokeStyle = "#e8cc8199";
            c.lineWidth = 1.5;
            c.setLineDash([5, 6]);
            c.beginPath();
            c.arc(l.x, l.y, LIGHT_RADIUS, 0, TAU);
            c.stroke();
            c.restore();
          },
        })),
      ...game.shadows.map((s, i) => ({
        depth: s.y,
        draw: () => this.shadow(s, game, i),
      })),
      ...game.shadowFades.map((s, i) => ({
        depth: s.y,
        draw: () => this.shadow(s, game, i, true),
      })),
      ...game.world.interactables
        .filter(
          (t) =>
            !t.done ||
            t.kind === "rune" ||
            t.kind === "npc" ||
            t.kind === "signal",
        )
        .map((t) => ({ depth: t.y, draw: () => this.object(t, game) })),
      ...game.world.customers.map((t) => ({
        depth: t.y,
        draw: () => this.visitor(t, game),
      })),
    ];
  }
  shadow(s, game, index, fading = false) {
    const c = this.c,
      age = fading ? (game.time - s.start) / 0.8 : 0;
    const bob = this.reducedMotion
      ? 0
      : Math.sin(game.time * 3 + index * 2) * 3;
    c.save();
    c.globalAlpha = 1 - age;
    c.translate(s.x, s.y);
    c.scale(1 + age * 0.7, 1 + age * 0.7);
    glow(c, 0, -16 + bob, 34, fading ? "#f8d88c77" : "#b09cdc33");
    dot(c, 0, 1, 14, "#0b142977");
    c.fillStyle = fading ? "#ddcea1" : "#302e4c";
    c.strokeStyle = "#a9a0cc";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(-14, 0);
    c.lineTo(-14, -20 + bob);
    c.bezierCurveTo(-14, -42 + bob, 14, -42 + bob, 14, -20 + bob);
    c.lineTo(14, 0);
    c.lineTo(7, -5);
    c.lineTo(0, 1);
    c.lineTo(-7, -5);
    c.closePath();
    c.fill();
    c.stroke();
    dot(c, -5, -22 + bob, 3, "#e4cbf8");
    dot(c, 5, -22 + bob, 3, "#e4cbf8");
    if (!fading) label(c, "SHADOW", 0, 16, 7, "#bdb0d7");
    c.restore();
  }
  object(t, game) {
    const c = this.c,
      selected = game.target === t,
      time = this.reducedMotion ? 0 : game.time;
    if (t.kind === "firefly") {
      glow(c, t.x, t.y - 12, 40, "#f5dc7644");
      const flap = Math.sin(time * 13 + t.phase) * 3;
      c.save();
      c.globalAlpha = 0.6;
      dot(c, t.x - 7, t.y - 13, 5 + flap * 0.5, "#e7eacb");
      dot(c, t.x + 7, t.y - 13, 5 - flap * 0.5, "#e7eacb");
      c.restore();
      dot(c, t.x, t.y - 12, 4, "#ffda70");
    } else if (t.kind === "memory") {
      glow(c, t.x, t.y - 9, 22, "#ecd69c20");
      c.save();
      c.translate(t.x, t.y - 8);
      c.rotate(-0.16);
      box(c, -7, -9, 14, 18, "#dacb9e");
      box(c, -4, -4, 8, 1, "#857b5b");
      box(c, -4, 0, 8, 1, "#857b5b");
      box(c, -4, 4, 5, 1, "#857b5b");
      c.restore();
    } else if (t.kind === "rune") {
      if (t.done) glow(c, t.x, t.y - 15, 55, "#89e2c244");
      box(c, t.x - 18, t.y - 33, 36, 38, t.done ? "#789c91" : "#647a80", 9);
      box(c, t.x - 21, t.y + 1, 42, 7, "#96a59a");
      label(c, t.symbol, t.x, t.y - 8, 25, t.done ? "#dcf6c9" : "#cbd5bf");
      label(c, t.name, t.x, t.y + 25, 9);
    } else if (t.kind === "signal") {
      glow(c, t.x, t.y - 18, 45, t.done ? "#efd78966" : "#a48fc522");
      box(c, t.x - 12, t.y - 30, 24, 34, t.done ? "#a68f62" : "#625e79", 4);
      label(
        c,
        t.done ? "✦" : "◇",
        t.x,
        t.y - 10,
        23,
        t.done ? "#fff1bb" : "#c2b5de",
      );
      label(c, t.name, t.x, t.y + 20, 9);
    } else if (t.kind === "craft") {
      glow(c, t.x, t.y - 13, 30, "#ebce8b22");
      label(c, "⚒", t.x, t.y - 10, 23, "#e4c684");
      label(c, "WORKTABLE", t.x, t.y + 15, 9);
    } else if (t.kind === "npc") this.visitor(t, game);
    else if (t.kind === "heartlight") {
      const ready = game.objectivesDone;
      glow(
        c,
        t.x,
        t.y - 62,
        ready ? 95 : 35,
        ready ? "#f4d68055" : "#9ac5bd22",
      );
      label(
        c,
        ready ? "✦" : "◇",
        t.x,
        t.y - 65,
        35,
        ready ? "#ffe6a4" : "#a4c3c3",
      );
      label(
        c,
        game.level.type === "beacon" ? "DAWN BEACON" : "HEARTLIGHT",
        t.x,
        t.y + 10,
        9,
      );
    }
    if (selected && !t.done) this.selection(t.x, t.y, 25);
  }
  visitor(v, game) {
    const c = this.c;
    dot(c, v.x, v.y + 2, 14, "#10282b77");
    box(c, v.x - 11, v.y - 23, 22, 25, v.color, 6);
    dot(c, v.x, v.y - 33, 9, "#e2c3a3");
    box(
      c,
      v.x - 10,
      v.y - 42,
      20,
      8,
      v.name === "Orlo" ? "#866d57" : "#4d6562",
      5,
    );
    label(c, v.name, v.x, v.y + 20, 10);
    if (v.state === "waiting") {
      const recipe = RECIPES[v.order];
      box(c, v.x - 33, v.y - 78, 66, 24, "#172c2cf2", 7);
      label(
        c,
        recipe.name.split(" ").slice(-1)[0],
        v.x,
        v.y - 62,
        11,
        recipe.color,
      );
      box(c, v.x - 23, v.y - 50, 46, 3, "#ffffff22", 1);
      box(c, v.x - 23, v.y - 50, (46 * v.patience) / 65, 3, "#c9d1a0", 1);
    } else if (v.state === "leaving")
      label(c, "♥", v.x, v.y - 54, 17, "#e4bf87");
    else if (v.kind === "npc")
      label(
        c,
        v.done ? "Thank you!" : "2 teas + 1 jam",
        v.x,
        v.y - 55,
        11,
        "#eed9b5",
      );
    if (game.target === v) this.selection(v.x, v.y, 23);
  }
  afterWorld(game) {
    const c = this.c,
      t = this.reducedMotion ? 0 : game.time;
    if (game.profile.stars[1] > 0 || game.levelIndex === 1) {
      const x = game.player.x - 33 + Math.sin(t * 1.3) * 7,
        y = game.player.y - 31 + Math.cos(t * 1.6) * 5;
      glow(c, x, y, 35, "#f0d78033");
      dot(c, x, y, 6, "#e8d28c");
      dot(c, x - 2, y - 1, 1, "#334945");
      dot(c, x + 2, y - 1, 1, "#334945");
      label(c, "PIKO", x, y + 18, 7, "#d9d5af");
    }
    if (game.world.rain && !this.reducedMotion) {
      c.strokeStyle = "#accada35";
      c.lineWidth = 1;
      for (let i = 0; i < 60; i++) {
        const x = (i * 173 + game.time * 28) % 1120,
          y = (i * 97 + game.time * 140) % 720;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x - 3, y + 12);
        c.stroke();
      }
    }
    if (game.heartlight) {
      glow(c, 556, 315, 230, "#f7d28944");
      for (let i = 0; i < 42; i++) {
        const angle = i * 2.4 + t * 0.15,
          r = 40 + ((i * 19 + t * 15) % 170);
        dot(
          c,
          556 + Math.cos(angle) * r,
          315 + Math.sin(angle) * r * 0.7,
          2,
          ["#d9dfa4", "#edbe8c", "#a7d9c5"][i % 3],
        );
      }
    }
  }
  miniMap(game) {
    super.miniMap(game);
    const c = this.m;
    c.save();
    c.scale(
      this.map.width / game.world.width,
      this.map.height / game.world.height,
    );
    for (const t of game.world.interactables.filter((t) => !t.done))
      dot(
        c,
        t.x,
        t.y,
        t.kind === "memory" ? 5 : 9,
        t.kind === "firefly"
          ? "#eedc8e"
          : t.kind === "craft"
            ? "#c9abd8"
            : "#a6c5c5",
      );
    c.restore();
  }
}
