import * as T from "../vendor/three.js";
import { group, TAU, texture, randomSeed } from "./Kit.js";
const wood = "#714449",
  trim = "#482f40",
  brass = "#efac5c",
  pearl = "!#ffdf95";
const skyColors = [
  ["#172759", "#b47ca2", "#ffb181"],
  ["#102d50", "#528899", "#fec78b"],
  ["#323061", "#d7858c", "#ffc98d"],
  ["#1b2b50", "#64789e", "#c5b9bb"],
  ["#131945", "#79538a", "#f7a878"],
  ["#221d57", "#99518e", "#ffad8b"],
  ["#19334d", "#849789", "#ffce83"],
  ["#251e58", "#b0608c", "#ffbe82"],
];
function sky(scene, k, w, rand) {
  const [zen, mid, horizon] = skyColors[w.level];
  scene.fog = new T.FogExp2(
    new T.Color(mid).lerp(new T.Color("#6670a0"), 0.46),
    w.rain ? 0.00165 : 0.00108,
  );
  const dome = new T.Mesh(
    new T.SphereGeometry(2900, 40, 28),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        zen: { value: new T.Color(zen) },
        mid: { value: new T.Color(mid) },
        horizon: { value: new T.Color(horizon) },
      },
      vertexShader:
        "varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 dir;uniform vec3 zen,mid,horizon;
   void main(){vec3 v=normalize(dir);float h=max(0.,v.y);
   vec3 col=mix(horizon,mid,smoothstep(0.,.26,h));col=mix(col,zen,smoothstep(.15,.64,h));
   float r=distance(v,normalize(vec3(-.60,.346,-1.)));
   col+=vec3(1.,.57,.29)*(.25*exp(-r*9.)+.8*exp(-r*42.));
   col=mix(col,vec3(1.,.9,.63),1.-smoothstep(.047,.048,r));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
   }`,
    }),
  );
  scene.add(dome);
  const stars = [];
  for (let i = 0; i < 1050; i++) {
    const a = rand() * TAU,
      h = 0.21 + rand() * 1.35;
    stars.push(Math.sin(a) * 1900, h * 1900, Math.cos(a) * 1900);
  }
  const dust = new T.Points(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.Float32BufferAttribute(stars, 3),
    ),
    new T.PointsMaterial({
      color: "#fff4ce",
      size: 1.55,
      sizeAttenuation: false,
      fog: false,
      transparent: true,
      opacity: 0.8,
    }),
  );
  scene.add(dust);
  return (cam) => {
    dome.position.copy(cam.position);
    dust.position.copy(cam.position);
  };
}
function floor(scene, k, w, r) {
  const garden = [1, 6].includes(w.level);
  const paving = texture(2240, 1440, (c) => {
    c.scale(2, 2);
    c.fillStyle = garden ? "#4b7560" : "#526866";
    c.fillRect(0, 0, 1120, 720);
    for (let i = 0; i < 22500; i++) {
      c.fillStyle = r() < 0.5 ? "#c5de9018" : "#1a263321";
      c.fillRect(r() * 1120, r() * 720, r() * 5 + 1, r() * 2 + 1);
    }
    for (let row = 0; row < 53; row++)
      for (let col = -1; col < 49; col++) {
        const x = col * 24 + (row % 2) * 12,
          z = row * 14,
          d = Math.hypot(x - 550, z - 330);
        const onStreet =
          (z > 182 && z < 294) ||
          (z > 381 && z < 452) ||
          (x > 450 && x < 679) ||
          (x > 225 && x < 331) ||
          (x > 860 && x < 954) ||
          (z > 590 && z < 678) ||
          d < 132;
        if (!onStreet && r() > (garden ? 0.04 : 0.28)) continue;
        c.fillStyle = [
          "#7b818d",
          "#7a7f89",
          "#727d8a",
          "#787e86",
          "#6f7988",
          "#858996",
        ][Math.floor(r() * 6)];
        if (garden)
          c.fillStyle = ["#8c8a83", "#7a8382", "#7d8981"][Math.floor(r() * 3)];
        c.beginPath();
        c.roundRect(x, z, 23, 13, 2 + r() * 2);
        c.fill();
        c.fillStyle = "#efe0c122";
        c.fillRect(x + 4, z, 15, 0.8);
      }
    for (const o of w.obstacles) {
      c.shadowColor = "#182239be";
      c.shadowBlur = 32;
      c.shadowOffsetX = 4;
      c.shadowOffsetY = 9;
      c.fillStyle = "#24253b";
      if (o.kind === "fountain") {
        c.beginPath();
        c.ellipse(o.x + 45, o.y + 35, 42, 33, 0, 0, TAU);
        c.fill();
      } else c.fillRect(o.x, o.y, o.width, o.height);
    }
    c.shadowBlur = 0;
    c.shadowColor = "transparent";
    for (let i = 0; i < 480; i++) {
      c.fillStyle = r() < 0.5 ? "#c8a27385" : "#e9b76590";
      c.fillRect(50 + r() * 1000, 45 + r() * 620, 1 + r() * 3, 1.2);
    }
  });
  paving.anisotropy = 4;
  const ground = k.shape(
    scene,
    new T.PlaneGeometry(1120, 720),
    new T.MeshLambertMaterial({ map: paving }),
    560,
    0,
    360,
    1,
    1,
    1,
  );
  ground.rotation.x = -Math.PI / 2;
  k.box(scene, 560, -7, 360, 4400, 10, 4400, "#466363");
}
function pine(p, k, x, z, s, shade) {
  k.cyl(p, x, 23 * s, z, 4 * s, 6 * s, 46 * s, wood, 7);
  for (let i = 0; i < 3; i++)
    k.cyl(
      p,
      x,
      (42 + i * 25) * s,
      z,
      0,
      (34 - i * 6) * s,
      58 * s,
      shade[i],
      7,
    ).rotation.y = i * 0.4;
}
function tree(p, k, x, z, s, r, pink = false) {
  const t = group(p, x, 0, z);
  t.scale.setScalar(s);
  k.cyl(t, 0, 33, 0, 4, 8, 66, wood, 7);
  const colors = pink
    ? ["#c86d81", "#d78b8b", "#e89d87", "#ae5a77"]
    : ["#367267", "#589379", "#75a275", "#478069"];
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4,
      u = Math.cos(a) * 23,
      v = Math.sin(a) * 23,
      y = 62 + r() * 30;
    k.beam(t, [0, 30, 0], [u, y, v], 3, wood);
    k.round(t, u, y, v, 27 + r() * 9, 23 + r() * 10, 29, colors[i % 4], 0);
  }
}
function windowPane(p, k, x, y, z, width, height, lit) {
  k.box(p, x, y, z, width + 4, height + 4, 3, trim);
  k.box(p, x, y, z + 1.6, width, height, 1, lit ? "!#ffce87" : "#43566b");
  k.box(p, x, y, z + 2.5, 1.6, height, 1.5, wood);
  k.box(p, x, y + 2, z + 2.5, width, 1.8, 1.5, wood);
  k.box(p, x, y - height / 2 - 2, z + 2, width + 8, 3, 6, wood);
}
function house(p, k, b, r, distant = false) {
  const { width: w, height: d } = b,
    h = distant ? 54 + r() * 58 : 85;
  const t = group(p, b.x + w / 2, 0, b.y + d / 2);
  t.rotation.y = b.turn || 0;
  const plaster = ["#c58a68", "#c89779", "#cfaa80", "#b18881"][
    Math.floor(r() * 4)
  ];
  k.box(t, 0, h / 2, 0, w, h, d, plaster);
  if (distant) {
    for (const a of [-1, 1])
      for (let i = 0; i < 5; i++) {
        k.box(
          t,
          ((i - 2) * w) / 6,
          h * 0.55,
          a * d * 0.5,
          12,
          16,
          2,
          i % 2 ? pearl : "#484962",
        );
      }
    for (const a of [-1, 1])
      k.box(
        t,
        0,
        h + 11,
        a * d * 0.25,
        w + 12,
        6,
        d * 0.63,
        b.roof,
      ).rotation.x = 0.48 * a;
    return;
  }
  for (const side of [-1, 1]) {
    const f = group(t, 0, 0, (d / 2) * side);
    if (side < 0) f.rotation.y = Math.PI;
    for (const y of [6, h * 0.55, h - 2]) k.box(f, 0, y, 0, w + 3, 5, 4, wood);
    for (const a of [-0.49, -0.28, -0.105, 0.105, 0.28, 0.49])
      k.box(f, w * a, h / 2, 0, 4, h, 4, wood);
    for (const a of [-0.38, -0.195, 0.195, 0.38])
      for (const y of [26, h * 0.76]) {
        if (!distant && side > 0 && y > 35 && Math.abs(a) < 0.26) continue;
        windowPane(f, k, w * a, y, 2, 20, 21, r() > 0.18);
      }
    k.box(f, 0, 20, 2, 33, 40, 4, trim);
    k.box(f, 0, 19, 4, 28, 38, 2, "#87524a");
    k.box(f, 0, 25, 6, 15, 12, 2, pearl);
    k.round(f, 9, 14, 7, 2, 2, 2, brass);
    if (side > 0) {
      k.label(f, b.name, 0, 56, 8, 103, "#ffe0a2", true);
      for (const a of [-1, 1]) {
        k.box(f, 35 * a, 36, 8, 31, 2, 17, b.roof).rotation.x = 0.17;
        k.light(f, 39 * a, 24, 7, 56, "#ffa33b", 0.26);
      }
    }
    const g = group(t, (side * w) / 2, 0, 0);
    g.rotation.y = (side * Math.PI) / 2;
    for (const a of [-0.35, 0, 0.35])
      windowPane(g, k, d * a, h * 0.67, 1, 16, 20, r() > 0.4);
    for (const y of [7, h * 0.46, h - 2]) k.box(g, 0, y, 0, d + 1, 4, 4, wood);
  }
  const rise = d * 0.39;

  // A pitched roof with solid gables, raised ridges and tiled eaves.
  const geo = new T.BufferGeometry();
  const pos = [];
  for (const a of [-1, 1])
    pos.push(
      (a * w) / 2,
      h - 1,
      -d / 2,
      (a * w) / 2,
      h - 1,
      d / 2,
      (a * w) / 2,
      h + rise,
      0,
    );
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  t.add(
    new T.Mesh(
      geo,
      new T.MeshLambertMaterial({ color: plaster, side: T.DoubleSide }),
    ),
  );
  for (const a of [-1, 1]) {
    const roof = group(t, 0, h + rise / 2, (a * d) / 4);
    roof.rotation.x = a * Math.atan2(rise, d / 2);
    const length = Math.hypot(rise, d / 2);
    k.box(roof, 0, 0, 0, w + 17, 6, length + 15, b.roof);
    k.box(roof, 0, -1, a * (length / 2 + 7), w + 20, 7, 3, trim);
    if (!distant) {
      for (let i = -3; i <= 3; i++)
        k.box(roof, 0, 3, (i * length) / 7, w + 17, 1.7, 1.8, "#48405b");
      for (let i = 0; i < 12; i++)
        k.box(
          roof,
          ((i - 5.5) * (w + 10)) / 12,
          3,
          0,
          1,
          1,
          length + 10,
          b.roof,
        );
    }
  }
  k.box(t, 0, h + rise + 3, 0, w + 23, 9, 9, trim);
  k.box(t, w * 0.32, h + rise, 1, 19, 48, 20, wood);
  k.box(t, w * 0.32, h + rise + 25, 1, 23, 6, 24, trim);
  if (b.name === "THE WATCHTOWER") {
    k.cyl(t, 0, 150, 0, 35, 46, 164, "#84757f", 8);
    k.cyl(t, 0, 229, 0, 49, 44, 10, trim, 8);
    k.cyl(t, 0, 249, 0, 31, 31, 32, pearl, 8);
    k.cyl(t, 0, 297, 0, 1, 58, 71, b.roof, 8);
    for (let j = 0; j < 8; j++)
      k.cyl(
        t,
        35 * Math.cos((j * TAU) / 8),
        248,
        35 * Math.sin((j * TAU) / 8),
        3,
        3,
        35,
        wood,
      );
  }
}
function stringLights(p, k, a, b, n, festival) {
  let start = a;
  for (let i = 1; i <= n; i++) {
    const t = i / n,
      x = a[0] + t * (b[0] - a[0]),
      z = a[2] + t * (b[2] - a[2]),
      y = a[1] + t * (b[1] - a[1]) - Math.sin(t * Math.PI) * 23;
    k.beam(p, start, [x, y, z], 0.55, trim);
    start = [x, y, z];
    const tint = festival
      ? ["!#ff8773", "!#ffe893", "!#8ae5d1"][i % 3]
      : i % 2
        ? "!#ffb25d"
        : "!#ffe398";
    k.round(p, x, y - 6, z, 4.7, 6, 4.7, tint);
    for (const yy of [y - 1, y - 11]) k.cyl(p, x, yy, z, 3.8, 3.8, 2, wood, 7);
    if (i % 2) k.light(p, x, y - 6, z, 35, tint.slice(1), 0.49);
  }
}
function street(p, k, w, r) {
  for (let i = 0; i < 30; i++) {
    const a = (TAU * i) / 30,
      dist = 1000 + r() * 650;
    k.cyl(
      p,
      560 + Math.cos(a) * dist,
      55,
      360 + Math.sin(a) * dist,
      0,
      210 + r() * 275,
      340 + r() * 440,
      "#454e79",
      7,
    );
  }
  for (let i = 0; i < 58; i++) {
    const a = (TAU * i) / 58;
    pine(
      p,
      k,
      560 + (790 + r() * 170) * Math.cos(a),
      360 + (580 + r() * 210) * Math.sin(a),
      1 + r() * 1.4,
      ["#224757", "#295463", "#386071"],
    );
  }
  for (let i = 0; i < 6; i++)
    for (const back of [0, 1]) {
      house(
        p,
        k,
        {
          x: i * 219 - 128,
          y: back ? 820 : -221,
          width: 170,
          height: 90,
          roof: ["#624960", "#375770", "#664151"][i % 3],
          turn: back ? Math.PI : 0,
        },
        r,
        true,
      );
    }
  for (const x of [-235, 1220])
    for (let i = 0; i < 4; i++)
      house(
        p,
        k,
        {
          x,
          y: i * 229 - 144,
          width: 167,
          height: 104,
          roof: "#515270",
          turn: x < 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        },
        r,
        true,
      );
  for (let i = 0; i < 24; i++) {
    const x = i % 2 ? -8 : 1132,
      z = 10 + r() * 714;
    tree(p, k, x, z, 0.64 + r() * 0.65, r, w.level === 6 || i % 5 === 0);
  }
  for (let i = 0; i < 26; i++)
    tree(
      p,
      k,
      r() * 1120,
      i % 2 ? -22 : 748,
      0.78 + r() * 0.64,
      r,
      w.level === 1 || i % 5 === 0,
    );
  for (const [x, z, len, angle] of [
    [560, 31, 1068, 0],
    [560, 697, 1068, 0],
    [27, 364, 670, 1.571],
    [1093, 364, 670, 1.571],
  ]) {
    const f = group(p, x, 0, z);
    f.rotation.y = angle;
    for (const y of [7, 17]) k.box(f, 0, y, 0, len, 3, 4, wood);
    for (let i = -len / 2; i < len / 2; i += 39)
      k.box(f, i, 11, 0, 5, 22, 6, wood);
  }
  for (const b of w.buildings) house(p, k, b, r);
  for (const x of [28, 1092]) {
    for (const z of [220, 466]) {
      k.cyl(p, x, 54, z, 2.1, 3.1, 108, trim);
      k.round(p, x, 109, z, 3, 5, 3, brass);
    }
  }
  for (const z of [220, 466])
    stringLights(p, k, [28, 106, z], [1092, 106, z], 27, w.level === 5);
  if (w.level === 4 || w.level === 5)
    for (const x of [28, 1092, 500])
      stringLights(p, k, [x, 109, 220], [x, 109, 466], 10, true);
  for (let i = 0; i < 235; i++) {
    const x = 40 + r() * 1040,
      z = 43 + r() * 640;
    if (
      x > 946 ||
      w.obstacles.some(
        (b) => x > b.x && x < b.x + b.width && z > b.y && z < b.y + b.height,
      )
    )
      continue;
    if (x > 68 && x < 862 && z > 176 && z < 664 && r() > 0.23) continue;
    for (let j = 0; j < 5; j++)
      k.cyl(
        p,
        x + r() * 8,
        2,
        z + r() * 7,
        0,
        1.5,
        3 + r() * 5,
        "#77a077",
        4,
      ).rotation.z = r() - 0.5;
    if (i % 3 === 0)
      k.round(p, x + 2, 5, z + 3, 1.8, 1.7, 1.8, i % 2 ? "#fad19d" : "#e6a2ac");
  }
}

function prop(p, k, b, r, level) {
  const { width: w, height: d } = b,
    t = group(p, b.x + w / 2, 0, b.y + d / 2);
  k.shade(t, 0, 0, w * 1.65, d * 1.8);
  if (b.kind === "planter") {
    k.box(t, 0, 6, 0, w, 12, d, "#725962");
    k.box(t, 0, 12, 0, w + 1, 3, d + 1, "#ae8b74");
    for (let i = 0; i < Math.max(w, d) / 8; i++) {
      const x = (r() - 0.5) * (w - 21),
        z = (r() - 0.5) * (d - 21);
      k.round(
        t,
        x,
        16,
        z,
        14,
        9 + r() * 12,
        13,
        ["#478569", "#377062", "#6b9963"][i % 3],
      );
      k.round(
        t,
        x,
        27 + r() * 4,
        z,
        3,
        2,
        3,
        ["#ff998c", "#eebeca", "#ffc367"][i % 3],
      );
    }
    if (level === 6 || level === 1) tree(t, k, 0, 0, 0.79, r, true);
  } else if (b.kind === "wall") {
    const n = Math.max(w, d),
      m = Math.min(w, d);
    if (d > w) t.rotation.y = Math.PI / 2;
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 5; i++)
        k.box(
          t,
          ((i - 2) * n) / 5,
          5 + j * 10,
          0,
          n / 5 - 0.65,
          9.7,
          m,
          ["#6d6977", "#817983", "#77727c"][(i + j) % 3],
        );
    k.box(t, 0, 41, 0, n + 2, 4, m + 2, "#aa8c80");
  } else if (b.kind === "fountain") {
    for (const [y, top, bot, h, c] of [
      [4, 42, 45, 8, "#777688"],
      [10, 43, 41, 7, "#ad9d97"],
      [14, 38, 38, 2, "#59abad"],
      [24, 7, 10, 19, "#9b909c"],
      [34, 23, 11, 7, "#b1acaf"],
      [39, 21, 21, 3, "#65b9c9"],
      [47, 4, 6, 16, "#a2a3ae"],
    ])
      k.cyl(t, 0, y, 0, top, bot, h, c, 16).scale.z *= 0.79;
    k.round(t, 0, 57, 0, 6, 9, 6, "!#8aefe4");
    k.light(t, 0, 58, 0, 47, "#5bfffa");
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      k.beam(
        t,
        [19 * Math.cos(a), 39, 15 * Math.sin(a)],
        [27 * Math.cos(a), 14, 21 * Math.sin(a)],
        0.83,
        "!#96d9d3",
      );
    }
  } else if (b.kind === "stall") {
    k.box(t, 0, 13, 0, w, 26, d, wood);
    for (const a of [-1, 1])
      for (const s of [-1, 1])
        k.box(t, a * (w / 2 - 5), 38, s * (d / 2 - 6), 6, 76, 6, trim);
    for (const a of [-1, 1]) {
      k.box(t, 0, 26, a * (d / 2 - 3), w + 3, 4, 16, "#cf9666");
      for (let i = 0; i < 13; i++) {
        const x = (i - 6) * 14.1,
          c = i % 2 ? "#b84f4d" : "#ffd699";
        k.box(t, x, 77, a * 27, 14.1, 4, 62, c).rotation.x = 0.24 * a;
        k.box(t, x, 65, a * 56, 14.1, 11, 3, c);
        k.round(
          t,
          x,
          31,
          a * 45,
          5,
          5,
          5,
          ["#fba248", "#aace65", "#d96350"][i % 3],
        );
      }
      const f = group(t, 0, 0, a * 57);
      f.rotation.y = a > 0 ? 0 : Math.PI;
      k.label(f, "KEEPER’S STALL", 0, 51, 2, 91, "#ffecbd", true);
      for (const x of [-66, 66]) {
        k.cyl(f, x, 51, 0, 6, 6, 15, pearl);
        k.light(f, x, 50, 0, 52, "#ffa13e");
      }
    }
  } else if (b.id === "worktable-base") {
    for (const a of [-1, 1])
      for (const s of [-1, 1]) k.box(t, a * 26, 11, s * 13, 5, 22, 5, trim);
    k.box(t, 0, 23, 0, 62, 5, 35, "#c28758");
    k.box(t, -9, 26, 4, 19, 1, 13, "#fff0bc");
    k.box(t, -9, 26.8, 4, 1, 1, 13, wood);
    for (let i = 0; i < 3; i++) {
      k.cyl(t, 8 + i * 7, 30, -5, 2, 4, 8, ["#69c2a8", "#d08ece", brass][i]);
      k.cyl(t, 8 + i * 7, 35, -5, 2, 2, 3, wood);
    }
    k.cyl(t, -24, 33, -7, 4, 4, 16, pearl);
    k.light(t, -24, 34, -7, 41, "#ffa843");
  } else {
    for (let i = 0; i < 4; i++) {
      const c = group(
        t,
        ((i % 2) - 0.5) * 32,
        13,
        (Math.floor(i / 2) - 0.5) * 27,
      );
      k.box(c, 0, 0, 0, 30, 26, 26, "#a56749");
      for (const a of [-1, 1]) {
        k.box(c, 0, 10 * a, 0, 31, 3, 27, wood);
        k.box(c, 0, 0, 13 * a, 34, 3, 1, wood).rotation.z = 0.62;
      }
    }
  }
}
export function village(scene, k, w) {
  const r = randomSeed(388 + w.level),
    p = group(scene);
  const centerSky = sky(scene, k, w, r);
  floor(p, k, w, r);
  const hemi = new T.HemisphereLight("#ffe9db", "#acaccd", 1.64);
  const sun = new T.DirectionalLight("#ffdfbe", 1.85);
  sun.position.set(-340, 540, 200);
  scene.add(hemi, sun);
  street(p, k, w, r);
  for (const b of w.props) prop(p, k, b, r, w.level);
  k.box(p, 1025, 0.07, 445, 144, 0.12, 500, "#2d637b");
  for (let i = 0; i < 16; i++)
    k.box(p, 958 + i * 9, 0.55, 527, 8.5, 1, 82, "#a17459");
  for (const z of [485, 569])
    for (let x = 956; x < 1095; x += 27) k.box(p, x, 7, z, 4, 14, 4, wood);
  const ripples = group(p);
  for (let i = 0; i < 140; i++)
    k.box(
      ripples,
      r() * 116 + 958,
      0.24,
      198 + r() * 489,
      4 + r() * 13,
      0.05,
      0.9,
      i % 2 ? "#5197a4" : "#75b7bc",
    );
  k.batch(p);
  const particles = new Float32Array((w.rain ? 1000 : 275) * 3);
  for (let i = 0; i < particles.length; i += 3) {
    particles[i] = r() * 1100;
    particles[i + 1] = r() * (w.rain ? 200 : 92);
    particles[i + 2] = r() * 720;
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(particles, 3));
  const motes = new T.Points(
    geo,
    new T.PointsMaterial({
      color: w.rain ? "#c5efff" : "#ffdf95",
      size: w.rain ? 1.05 : 1.55,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    }),
  );
  scene.add(motes);
  return (cam, time) => {
    centerSky(cam);
    ripples.position.x = 3 * Math.sin(time * 0.85);
    if (w.rain) {
      for (let i = 1; i < particles.length; i += 3)
        particles[i] =
          (particles[i] + 200 - (time - (motes.userData.last ?? time)) * 126) %
          200;
      geo.attributes.position.needsUpdate = true;
      motes.userData.last = time;
    } else {
      motes.position.y = Math.sin(time * 0.74) * 3;
      motes.position.x = Math.cos(time * 0.5) * 7;
    }
  };
}
