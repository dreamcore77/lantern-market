import * as T from "../vendor/three.js";
export const TAU = Math.PI * 2;
export function randomSeed(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
export function texture(w, h, paint) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d", { willReadFrequently: true }), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
export class Kit {
  constructor() {
    this.geos = new Map();
    this.mats = new Map();
    this.glowMap = texture(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (const [x, a] of [
        [0, 1],
        [0.14, 0.68],
        [0.38, 0.26],
        [0.75, 0.06],
        [1, 0],
      ])
        g.addColorStop(x, "rgba(255,255,255," + a + ")");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    });
  }
  geo(key, make) {
    if (!this.geos.has(key)) this.geos.set(key, make());
    return this.geos.get(key);
  }
  mat(color) {
    if (typeof color !== "string") return color;
    if (!this.mats.has(color))
      this.mats.set(
        color,
        color[0] === "!"
          ? new T.MeshBasicMaterial({ color: color.slice(1) })
          : new T.MeshLambertMaterial({ color, flatShading: true }),
      );
    return this.mats.get(color);
  }
  shape(p, geo, color, x, y, z, w, h, d) {
    const m = new T.Mesh(geo, this.mat(color));
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    p.add(m);
    return m;
  }
  box(p, x, y, z, w, h, d, color) {
    return this.shape(
      p,
      this.geo("cube", () => new T.BoxGeometry()),
      color,
      x,
      y,
      z,
      w,
      h,
      d,
    );
  }
  round(p, x, y, z, w, h, d, color, detail = 0) {
    return this.shape(
      p,
      this.geo("orb" + detail, () => new T.IcosahedronGeometry(1, detail)),
      color,
      x,
      y,
      z,
      w,
      h,
      d,
    );
  }
  cyl(p, x, y, z, top, bottom, h, color, n = 10) {
    const ratio = top / bottom;
    return this.shape(
      p,
      this.geo(
        "c" + ratio + ":" + n,
        () => new T.CylinderGeometry(ratio, 1, 1, n),
      ),
      color,
      x,
      y,
      z,
      bottom,
      h,
      bottom,
    );
  }
  beam(p, a, b, r, color) {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b),
      mid = start.clone().lerp(end, 0.5);
    const m = this.cyl(
      p,
      ...mid.toArray(),
      r,
      r,
      start.distanceTo(end),
      color,
      6,
    );
    m.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      end.sub(start).normalize(),
    );
    return m;
  }
  light(p, x, y, z, size, color, alpha = 0.55) {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: this.glowMap,
        color,
        transparent: true,
        opacity: alpha,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    s.scale.setScalar(size);
    s.position.set(x, y, z);
    p.add(s);
    return s;
  }
  shade(p, x, z, w, d) {
    if (!this.shadow)
      this.shadow = new T.MeshBasicMaterial({
        color: 0x100f27,
        map: this.glowMap,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      });
    const m = this.shape(
      p,
      this.geo("plane", () => new T.PlaneGeometry()),
      this.shadow,
      x,
      0.36,
      z,
      w,
      d,
      1,
    );
    m.rotation.x = -Math.PI / 2;
    return m;
  }
  label(p, str, x, y, z, width, ink = "#ffe6a9", flat = false) {
    const w = 512,
      h = 106;
    const map = texture(w, h, (c) => {
      c.fillStyle = "#182331ec";
      c.beginPath();
      c.roundRect(2, 2, w - 4, h - 4, flat ? 4 : 32);
      c.fill();
      c.strokeStyle = "#e3ba747d";
      c.lineWidth = 4;
      c.stroke();
      c.font =
        "bold " +
        Math.min(54, Math.floor(773 / str.length)) +
        "px Georgia, serif";
      c.fillStyle = ink;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(str, w / 2, h / 2 + 2, 470);
    });
    let text;
    if (flat)
      text = new T.Mesh(
        new T.PlaneGeometry(),
        new T.MeshBasicMaterial({ map, transparent: true }),
      );
    else
      text = new T.Sprite(
        new T.SpriteMaterial({ map, transparent: true, depthWrite: false }),
      );
    text.position.set(x, y, z);
    text.scale.set(width, (width * h) / w, 1);
    p.add(text);
    return text;
  }
  // Combine fixed meshes by geometry and shader. Keep the animated actors separate.
  batch(root) {
    root.updateMatrixWorld(true);
    const batches = new Map();
    root.traverse((m) => {
      if (
        !m.isMesh ||
        m.material.map ||
        m.material.transparent ||
        m.material.isShaderMaterial
      )
        return;
      const key = m.geometry.uuid + m.material.type;
      if (!batches.has(key)) batches.set(key, []);
      batches.get(key).push(m);
    });
    for (const list of batches.values()) {
      if (list.length < 2) continue;
      const b = new T.InstancedMesh(
        list[0].geometry,
        this.mat(list[0].material.isMeshBasicMaterial ? "!#ffffff" : "#ffffff"),
        list.length,
      );
      list.forEach((m, i) => {
        b.setMatrixAt(i, m.matrixWorld);
        b.setColorAt(i, m.material.color);
        m.removeFromParent();
      });
      root.add(b);
    }
  }
  dispose(scene) {
    const resources = new Set([
      ...this.geos.values(),
      ...this.mats.values(),
      this.glowMap,
    ]);
    scene.traverse((m) => {
      if (m.isInstancedMesh) resources.add(m);
      if (m.geometry && !m.isSprite) resources.add(m.geometry);
      if (m.material) {
        resources.add(m.material);
        if (m.material.map) resources.add(m.material.map);
      }
    });
    resources.forEach((r) => r.dispose());
  }
}
