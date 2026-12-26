import * as T from "../vendor/three.js";
import { Kit } from "./Kit.js";
import { village } from "./Village.js";
import { actors } from "./Actors.js";
import { boomLength, bearing } from "./Camera.js";
import { inLamplight, LIGHT_RADIUS } from "../adventure/Shadows.js";
import { ITEMS } from "../data/items.js";
export class WorldRenderer {
  constructor(canvas, map) {
    this.canvas = canvas;
    this.map = map;
    this.ctx = map.getContext("2d", { willReadFrequently: true });
    const context = canvas.getContext("webgl2", {
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    });
    if (!context) throw new Error("WebGL 2 unavailable");
    const info = context.getExtension("WEBGL_debug_renderer_info");
    this.software =
      info &&
      /swiftshader|llvmpipe/i.test(
        context.getParameter(info.UNMASKED_RENDERER_WEBGL),
      );
    this.gpu = new T.WebGLRenderer({
      canvas,
      context,
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.cam = new T.PerspectiveCamera(61, 1, 0.6, 3700);
    this.guide = document.querySelector("#direction");
    this.warning = document.querySelector("#danger");
    this.dirty = true;
    new ResizeObserver(() => {
      this.dirty = true;
    }).observe(canvas);
    canvas.addEventListener("webglcontextrestored", () => (this.dirty = true));
  }
  build(g) {
    if (this.kit) this.kit.dispose(this.scene);
    this.kit = new Kit();
    this.world = g.world;
    this.scene = new T.Scene();
    this.weather = village(this.scene, this.kit, g.world);
    this.move = actors(this.scene, this.kit, g);
    this.distance = boomLength(g.world, g.player, g.view);
    this.previous = null;
    this.dirty = true;
  }
  draw(g) {
    if (g.world !== this.world) this.build(g);
    if (!this.dirty && g.paused && this.paused) return;
    this.paused = g.paused;
    const { cam, canvas } = this,
      p = g.player,
      v = g.view;
    if (this.dirty) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const pixel = Math.min(
        1.5,
        devicePixelRatio * 1.25,
        (this.software ? 672 : 1680) / w,
        (this.software ? 420 : 1050) / h,
      );
      this.gpu.setSize(Math.round(w * pixel), Math.round(h * pixel), false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      this.dirty = false;
    }
    const now = performance.now();
    const dt = g.paused
      ? 0
      : Math.min(0.1, (now - (this.previous ?? now)) / 1000);
    this.previous = now;
    const desired = boomLength(g.world, p, v);
    this.distance =
      this.first !== v.first
        ? desired
        : Math.min(desired, this.distance + dt * 145);
    this.first = v.first;
    const d = this.distance;
    const eye = 35 + d * 0.225;
    cam.position.set(p.x - Math.sin(v.yaw) * d, eye, p.y + Math.cos(v.yaw) * d);
    cam.rotation.set(-v.tilt, -v.yaw, 0, "YXZ");
    this.weather(cam, g.time);
    this.move(g, d, dt);
    this.gpu.render(this.scene, cam);
    this.navigation(g);
  }
  navigation(g) {
    const w = g.world,
      p = g.player,
      v = g.view,
      c = this.ctx;
    c.save();
    c.scale(this.map.width / w.width, this.map.height / w.height);
    c.fillStyle = "#13292c";
    c.fillRect(0, 0, w.width, w.height);
    for (const o of w.obstacles) {
      c.fillStyle = o.id.startsWith("river-") ? "#31546b" : "#47594f";
      c.fillRect(o.x, o.y, o.width, o.height);
    }
    const dot = (o, r, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.arc(o.x, o.y, r, 0, Math.PI * 2);
      c.fill();
    };
    for (const l of w.lanterns) {
      if (l.isLit) dot(l, LIGHT_RADIUS, "#ffe38134");
      dot(l, 15, l.isLit ? "#ffcd68" : "#80dff5");
    }
    for (const t of w.items) if (!t.collected) dot(t, 7, ITEMS[t.type].color);
    for (const t of w.interactables)
      if (!t.done)
        dot(
          t,
          t.kind === "memory" ? 5 : 10,
          t.kind === "craft" ? "#d7a7f5" : "#ffdba2",
        );
    dot(w.depot, 14, "#90dabc");
    for (const s of g.shadows) dot(s, 12, "#ff7789");
    c.translate(p.x, p.y);
    c.rotate(v.yaw);
    c.beginPath();
    c.moveTo(0, -29);
    c.lineTo(17, 17);
    c.lineTo(0, 10);
    c.lineTo(-17, 17);
    c.closePath();
    c.fillStyle = "#fffcde";
    c.fill();
    c.restore();
    const target = g.guidance.target;
    this.guide.hidden = !target || g.paused;
    if (target) {
      this.guide.firstElementChild.style.transform =
        "rotate(" + bearing(p, target, v.yaw) + "rad)";
      const label = target.name || ITEMS[target.type]?.name || "Explore";
      const hint =
        label +
        " · " +
        Math.round(Math.hypot(target.x - p.x, target.y - p.y) / 22) +
        " m";
      if (this.guide.lastElementChild.textContent !== hint)
        this.guide.lastElementChild.textContent = hint;
    }
    const dist = (s) => Math.hypot(p.x - s.x, p.y - s.y);
    const closest = g.shadows.slice().sort((a, b) => dist(a) - dist(b))[0];
    const safe = inLamplight(g, p);
    this.warning.hidden =
      g.paused || !closest || (!safe && dist(closest) > 215);
    if (!this.warning.hidden) {
      this.warning.classList.toggle("safe", safe);
      this.warning.firstElementChild.hidden = safe;
      this.warning.firstElementChild.style.transform =
        "rotate(" + bearing(p, closest, v.yaw) + "rad)";
      const text = safe
        ? "In lamplight"
        : dist(closest) < 92
          ? "Shadow close!"
          : "Shadow nearby";
      if (this.warning.lastElementChild.textContent !== text)
        this.warning.lastElementChild.textContent = text;
    }
  }
}
