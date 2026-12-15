import * as T from "three";
import { maps } from "./logic.mjs";
const wood = 0x89452d,
  cedar = 0xc5723c,
  cream = 0xffedbf,
  leaf = 0x46a668,
  teal = 0x18826e,
  gold = 0xffbb24,
  rock = 0x816459;
const shape = {
  box: new T.BoxGeometry(),
  cone: new T.ConeGeometry(1, 1, 9),
  round: new T.DodecahedronGeometry(1, 0),
  pole: new T.CylinderGeometry(1, 1, 1, 12),
  cloud: new T.IcosahedronGeometry(1, 1),
  ring: new T.TorusGeometry(1, 0.12, 8, 28),
  gem: new T.OctahedronGeometry(),
};
const flat = new T.MeshStandardMaterial({ flatShading: true, roughness: 0.92 });
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
function put(g, type, c, x, y, z, w, h = w, d = w, rz = 0, rx = 0) {
  const ob = new T.Mesh(shape[type], flat);
  ob.position.set(x, y, z);
  ob.scale.set(w, h, d);
  ob.rotation.set(rx, 0, rz);
  ob.userData.color = c;
  g.add(ob);
  return ob;
}
// Batch the static scenery by geometry, keeping moving parts separate.
function bake(root) {
  const groups = new Map();
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert();
  root.traverse((m) => {
    if (!m.isMesh || !m.userData.color) return;
    const a = groups.get(m.geometry) || [];
    a.push(m);
    groups.set(m.geometry, a);
  });
  for (const [geo, parts] of groups) {
    const batch = new T.InstancedMesh(geo, flat, parts.length);
    parts.forEach((m, i) => {
      batch.setColorAt(i, new T.Color(m.userData.color));
      batch.setMatrixAt(i, inv.clone().multiply(m.matrixWorld));
      m.removeFromParent();
    });
    root.add(batch);
  }
}
function tree(parent, x, z, k = 1, fall = false) {
  const g = group(parent, x, 0, z);
  g.scale.setScalar(k);
  put(g, "pole", wood, 0, 1.22, 0, 0.17, 2.44, 0.17);
  for (let j = 0; j < 3; j++)
    put(
      g,
      "cone",
      (fall ? [0xbb4631, 0xe77639, 0xffb336] : [teal, leaf, 0x86c94c])[j],
      0,
      1.35 + 0.67 * j,
      0,
      1.07 - j * 0.22,
      1.74,
      1.07 - j * 0.22,
    );
}
function island(g, x, y, z, r) {
  const p = group(g, x, y, z);
  put(p, "pole", 0x87c649, 0, -0.16, 0, r, 0.4, r);
  put(p, "cone", rock, 0, -r * 0.79, 0, r * 0.97, r * 1.49, r * 0.97, Math.PI);
  for (let i = 0; i < 10; i++) {
    const a = i * 0.628;
    put(
      p,
      "round",
      i % 2 ? 0x985a3a : rock,
      0.78 * r * Math.sin(a),
      -0.58 * r,
      0.78 * r * Math.cos(a),
      r * 0.25,
      r * (0.38 + 0.23 * (i % 3)),
      r * 0.25,
    );
  }
  return p;
}
function mill(p, rotors) {
  put(p, "pole", cream, 0, 1.62, 0, 1.15, 3.24, 1.15);
  put(p, "pole", wood, 0, 3.24, 0, 1.26, 0.19, 1.26);
  put(p, "cone", 0xe85630, 0, 4.1, 0, 1.51, 1.76, 1.51);
  put(p, "pole", wood, 0, 5, 0, 0.05, 1.25, 0.05);
  put(p, "box", 0xfb6242, 0.46, 5.3, 0, 0.9, 0.45, 0.065);
  put(p, "box", wood, 0, 0.68, 1.12, 0.68, 1.36, 0.13);
  const r = group(p, 0, 2.8, 1.44);
  for (let i = 0; i < 4; i++) {
    const a = group(r);
    a.rotation.z = (i * Math.PI) / 2;
    put(a, "box", wood, 0, 1.14, 0, 0.12, 2.64, 0.13);
    put(a, "box", cream, 0.24, 1.67, 0, 0.43, 1.43, 0.07);
    put(a, "box", 0xf2693a, 0.24, 2.22, 0.01, 0.44, 0.18, 0.08);
  }
  put(r, "round", gold, 0, 0, 0.13, 0.29);
  rotors.push(r);
}
function flower(p, x, z, h, c) {
  put(p, "pole", teal, x, h / 2, z, 0.023, h, 0.023);
  for (let j = 0; j < 5; j++) {
    const a = j * 1.2566;
    put(
      p,
      "round",
      c,
      x + 0.077 * Math.sin(a),
      h + 0.077 * Math.cos(a),
      z,
      0.066,
      0.066,
      0.039,
    );
  }
  put(p, "round", gold, x, h, z + 0.044, 0.06);
}
export function skyline(sky, lobby) {
  const clouds = group(sky),
    rotors = [];
  for (let i = 0; i < 38; i++) {
    const a = i * 2.4,
      d = 42 + (i % 6) * 4,
      p = group(clouds, d * Math.cos(a), -7 + ((i * 7) % 25), d * Math.sin(a));
    p.rotation.y = Math.PI / 2 - a;
    for (let j = -3; j <= 3; j++)
      put(
        p,
        "cloud",
        0xfffcf0,
        j * 2,
        0.18 * (9 - j * j),
        0,
        2.4,
        1.22 + (((j + 4) * 7 + i) % 3) * 0.71,
        2.42,
      );
  }
  bake(clouds);
  const outside = group(sky);
  for (let i = 0; i < 13; i++) {
    const a = (i * Math.PI * 2) / 13 + 0.04,
      d = 29 + (i % 3) * 4,
      p = island(
        outside,
        d * Math.sin(a),
        -0.6 + 2.6 * Math.sin(i * 9.6),
        -d * Math.cos(a),
        3.25 + (i % 3),
      );
    if (i === 0 || i === 4 || i === 8) mill(p, rotors);
    tree(p, -2, 0.3, 1.25);
    tree(p, 1.9, -1, 0.85, true);
  }
  // Bake rotors in their own local frame before the distant islands.
  for (const r of rotors) bake(r);
  bake(outside);
  const meadow = group(lobby);
  meadow.name = "meadow";
  put(meadow, "pole", 0x8bc94b, 0, -0.28, 1.58, 4.9, 0.55, 3.12);

  for (let i = 0; i < 58; i++) {
    const a = i * 2.4,
      r = 1.2 + (i % 11) * 0.16,
      x = Math.sin(a) * r,
      z = Math.cos(a) * r;
    if ((Math.abs(x) < 1.38 && z > 0) || z < -1.22) continue;
    if (i % 4 === 0)
      flower(meadow, x, z, 0.22 + (i % 5) * 0.058, i % 8 ? 0xff885e : 0xfff3cd);
    else
      put(
        meadow,
        "cone",
        i % 2 ? 0x559638 : 0xbde346,
        x,
        0.08,
        z,
        0.055,
        0.28,
        0.08,
        x * 0.21,
      );
  }
  for (const x of [-1.5, 1.54])
    put(meadow, "round", 0x57a240, x, 0.11, -0.44, 0.74, 0.47, 0.58);
  tree(meadow, 1.98, -1.28, 0.88);
  for (let i = 0; i < 42; i++) {
    const x = 4.35 * Math.sin(i * 3.4),
      z = 1.3 + (i % 8) * 0.31;
    if (Math.abs(x) < 0.62) continue;
    if (x * x + z * z < 22)
      put(
        meadow,
        "cone",
        i % 2 ? 0x649e38 : 0x9ed04a,
        x,
        0.035,
        z,
        0.07,
        0.23,
        0.07,
        -0.2,
      );
  }
  bake(meadow);
  return (t) => {
    clouds.rotation.y = t * 0.004;
    for (const m of rotors) m.rotation.z = t * 0.58;
  };
}
export function boardwalk(root, index, gate) {
  const data = maps[index],
    land = group(root),
    dynamic = [],
    rotors = [];
  const themeGround = {
    wind: 0x92c74e,
    woods: 0x669d48,
    port: 0xc1905e,
    moon: 0x8183a8,
    tower: 0xc6a77d,
    ice: 0xc5e8f3,
    red: 0xe38b54,
    sun: 0xecc669,
    coral: 0x7fd2b0,
    garden: 0x5fb865,
    storm: 0x7f8fa4,
    observatory: 0x6f7aa8,
    echo: 0xb7a078,
    volcano: 0x8e5648,
    glacier: 0xb8dff0,
    summit: 0xe6cb7a,
  };
  const ground = themeGround[data.theme] ?? 0x92c74e;
  const castle = ["moon", "tower", "red", "sun", "observatory", "volcano", "glacier", "summit"].includes(data.theme);
  const icy = data.theme === "ice" || data.theme === "glacier";
  const warmWall = data.theme === "red" || data.theme === "volcano";
  const bridge = group(root),
    foam = group(root);
  const floor = (w, d, z) => {
    put(land, "box", ground, 0, -0.38, z, w, 0.76, d);
    put(land, "box", rock, 0, -1.42, z, w - 0.28, 1.45, d - 0.28);
  };
  if (data.water) {
    floor(26, 11, -7.5);
    floor(26, 11, 7.5);
      put(
        land,
        "box",
        icy ? 0x458dd9 : data.theme === "volcano" ? 0xe05a2b : data.theme === "coral" ? 0x1dd6c0 : 0x17bdda,
        0,
        -0.48,
        0,
        26,
        0.28,
        4.2,
      );
    for (let i = 0; i < 45; i++)
      put(
        foam,
        "box",
        i % 2 ? 0x92edee : 0xddfcfe,
        11.6 * Math.sin(i * 4.91),
        -0.321,
        1.85 * Math.cos(i * 2.77),
        0.26 + (0.7 * (i % 4)) / 4,
        0.015,
        0.067,
      );
    bake(foam);
    for (const side of [-1, 1])
      for (const x of [-1.89, 1.89]) {
        put(land, "pole", wood, x, 0.53, side * 2.12, 0.15, 1.15, 0.15);
        put(land, "pole", gold, x, 1.07, side * 2.12, 0.185, 0.13, 0.185);
        put(land, "round", cream, x, 1.29, side * 2.12, 0.18);
        for (let j = 0; j < 11; j++)
          put(
            land,
            "round",
            rock,
            x + Math.sign(x) * (j + 0.6),
            -0.07,
            side * 2.15,
            0.56,
            0.27 + (j % 3) * 0.064,
            0.42,
          );
      }
    for (let j = 0; j < 14; j++) {
      const z = 2.82 + j * 0.72;
      for (const side of [-1, 1])
        put(
          land,
          "pole",
          icy ? 0xe3fbff : 0xe2b875,
          0.35 * Math.sin(j * 0.8),
          0.014,
          side * z,
          1.02,
          0.024,
          0.52,
        );
    }
    for (let j = -5; j <= 5; j++)
      put(
        bridge,
        "box",
        j % 2 ? wood : cedar,
        0,
        -0.055,
        j * 0.39,
        3.7,
        0.17,
        0.37,
      );
    for (const x of [-1.8, 1.8]) {
      put(bridge, "box", wood, x, 0.45, 0, 0.11, 0.1, 4.5);
      for (const z of [-2, 0, 2])
        put(bridge, "pole", wood, x, 0.24, z, 0.08, 0.68, 0.08);
    }
    bake(bridge);
  } else floor(26, 26, 0);
  if (data.pits) {
    const poolCol = icy
      ? 0x3b86d6
      : data.theme === "red" || data.theme === "volcano"
        ? 0xe05a2b
        : 0x15b4d6;
    for (const [px, pz, pr] of data.pits) {
      put(land, "ring", rock, px, 0.05, pz, pr + 0.08, pr + 0.08, 0.28, 0, Math.PI / 2);
      put(land, "pole", poolCol, px, 0.015, pz, pr - 0.04, 0.04, pr - 0.04);
      put(foam, "ring", icy ? 0xe5fbff : 0xa5f3f7, px, 0.042, pz, pr * 0.68, pr * 0.68, 0.06, 0, Math.PI / 2);
    }
    bake(foam);
  }
  for (let i = 0; i < 4; i++) {
    const side = group(land);
    side.rotation.y = (i * Math.PI) / 2;
    for (let j = -6; j <= 6; j++) {
      if (i === 0 && Math.abs(j) < 2) continue;
      const x = j * 2;
      if (castle) {
        put(
          side,
          "box",
          warmWall ? 0xb54f38 : 0x778298,
          x,
          1.37,
          -13.24,
          1.99,
          2.74,
          0.81,
        );
        put(
          side,
          "box",
          warmWall ? 0xe1905c : 0xacb8c3,
          x,
          2.96,
          -13.24,
          1.08,
          0.52,
          0.87,
        );
      } else {
        put(side, "pole", wood, x, 0.48, -13, 0.105, 1.16, 0.105);
        for (const y of [0.32, 0.8])
          put(side, "box", cedar, x, y, -13, 2, 0.14, 0.12);
        if ((i + j) % 2 === 0) {
          // Give each outer perimeter tree its own solid grass + rock islet so it never floats in mid-air
          put(side, "pole", ground, x, -0.24, -14.2, 1.38, 0.52, 1.38);
          put(side, "cone", rock, x, -1.08, -14.2, 1.32, 1.32, 1.32, Math.PI);
          tree(
            side,
            x,
            -14.2,
            1 + 0.35 * Math.cos(i * j),
            index === 1 && j % 3 === 0,
          );
        }
      }
    }
  }
  if (data.theme === "wind" || data.theme === "garden") mill(group(land, -8, 0, -10), rotors);
  if (data.theme === "port" || data.theme === "storm") {
    for (let j = -25; j <= 25; j++)
      put(
        land,
        "box",
        j % 3 ? 0xc18755 : 0xd49d6c,
        0,
        0.008,
        j * 0.508,
        25.9,
        0.015,
        0.485,
      );
    for (const x of [-10, 10]) {
      put(land, "pole", wood, x, 3, -12, 0.08, 6, 0.08);
      put(land, "box", cream, x + 1.22, 4.25, -12, 2.45, 2.7, 0.15);
    }
  }
  if (data.theme === "tower" || data.theme === "sun" || data.theme === "summit" || data.theme === "observatory")
    for (const x of [-10, 10]) {
      put(land, "pole", 0x718295, x, 3, -12.6, 1.72, 6, 1.72);
      put(
        land,
        "cone",
        data.theme === "sun" || data.theme === "summit" ? gold : 0xbc4558,
        x,
        7.55,
        -12.6,
        2.2,
        3.8,
        2.2,
      );
    }
  for (const [x, z, w, d] of data.walls) {
    put(land, "box", castle ? 0x676180 : teal, x, 1.11, z, w, 2.22, d);
    for (let j = 0; j < Math.max(w, d); j++)
      for (let k = 0; k < 3; k++) {
        const u = x + (w > d ? j - w / 2 + 0.5 : 0),
          v = z + (d > w ? j - d / 2 + 0.5 : 0);
        if (castle)
          put(
            land,
            "box",
            k % 2 ? 0x987e83 : 0x816c77,
            u,
            k * 0.68 + 0.38,
            v,
            w > d ? 0.969 : w + 0.08,
            0.65,
            d > w ? 0.969 : d + 0.08,
          );
        else
          put(
            land,
            "round",
            [0x1a7660, 0x27834d, 0x53a450][k],
            u,
            k * 0.68 + 0.39,
            v,
            0.81,
            0.72,
            0.81,
          );
      }
    put(
      land,
      "box",
      castle ? 0xc4af9b : leaf,
      x,
      2.23,
      z,
      w + 0.14,
      0.25,
      d + 0.14,
    );
    if (!castle)
      for (let j = 0; j < Math.max(w, d); j++)
        put(
          land,
          "round",
          icy ? cream : j % 2 ? leaf : teal,
          x + (w > d ? j - w / 2 + 0.5 : 0),
          1.94,
          z + (d > w ? j - d / 2 + 0.5 : 0),
          0.72,
          0.76,
          0.73,
        );
  }
  for (let i = 0; i < 125; i++) {
    const x = Math.sin(i * 7.43) * 12,
      z = Math.cos(i * 5.813) * 12;
    if ((data.water && Math.abs(z) < 2.4) || data.theme === "port" || data.theme === "storm") continue;
    if (i % 3 === 0 && !castle && !icy)
      flower(land, x, z, 0.23, i % 2 ? cream : 0xff9764);
    else
      put(
        land,
        "pole",
        new T.Color(ground).multiplyScalar(0.8 + (i % 6) * 0.077).getHex(),
        x,
        0.009,
        z,
        0.45,
        0.014,
        0.3,
      );
  }
  for (const r of rotors) bake(r);
  bake(land);
  function chest(p) {
    put(p, "box", cedar, 0, 0.54, 0, 1.01, 1.01, 1.01);
    for (const x of [-0.44, 0.44])
      for (const z of [-0.44, 0.44])
        put(p, "box", wood, x, 0.54, z, 0.18, 1.1, 0.18);
    for (const y of [0.12, 0.96]) put(p, "box", gold, 0, y, 0, 1.12, 0.1, 1.12);
    put(p, "box", wood, 0, 0.55, 0.52, 1.23, 0.12, 0.06, 0.72);
  }
  const crates = [];
  for (const o of data.items) {
    const g = group(root, o.x, 0, o.z),
      model = group(g),
      mobile = group(g);
    const marker = put(g, "gem", gold, 0, 2.4, 0, 0.15, 0.26, 0.15);
    let knob = null,
      ring = null,
      lamp = null,
      pullCue = null,
      exitRing = null;
    if (o.kind === "exit") {
      exitRing = new T.Mesh(
        shape.ring,
        new T.MeshBasicMaterial({
          color: 0x34e87e,
          transparent: true,
          opacity: 0.85,
        }),
      );
      exitRing.position.set(0, 0.08, 1.35);
      exitRing.scale.set(2.15, 2.15, 0.25);
      exitRing.rotation.x = Math.PI / 2;
      exitRing.visible = false;
      exitRing.userData.private = true;
      g.add(exitRing);
      const door = gate.clone();
      door.position.y = 1.88;
      model.add(door);
      put(
        mobile,
        "pole",
        0x642f2c,
        0,
        1.87,
        0,
        1.88,
        0.18,
        1.88,
        0,
        Math.PI / 2,
      );
      for (let j = -5; j <= 5; j++) {
        const height = Math.sqrt(1.88 ** 2 - (j * 0.326) ** 2);
        put(
          mobile,
          "box",
          j % 2 ? wood : cedar,
          j * 0.326,
          1.87,
          0.12,
          0.298,
          height * 1.92,
          0.12,
        );
      }
      for (const y of [0.98, 2.8]) {
        put(mobile, "box", 0x274658, 0, y, 0.25, 3.28, 0.22, 0.13);
        for (const x of [-1.38, -0.86, 0.86, 1.38])
          put(mobile, "round", gold, x, y, 0.34, 0.084);
      }
      put(mobile, "ring", gold, 0, 2, 0.36, 0.38, 0.43, 0.91);
      put(mobile, "box", gold, 0, 1.63, 0.38, 1.04, 0.73, 0.24);
      put(mobile, "round", wood, 0, 1.72, 0.516, 0.14, 0.14, 0.04);
      put(mobile, "box", wood, 0, 1.55, 0.52, 0.12, 0.24, 0.05);
      for (const side of [-1, 1]) {
        put(model, "pole", wood, side * 2.56, 2.05, 0, 0.09, 4.1, 0.09);
        put(
          model,
          "box",
          index % 2 ? 0x0a8273 : 0xc83e32,
          side * 2.56,
          3.02,
          0,
          0.79,
          1.86,
          0.13,
        );
        put(model, "gem", gold, side * 2.56, 3.12, 0.11, 0.24, 0.46, 0.11);
        put(
          model,
          "pole",
          gold,
          side * 2.56,
          4.01,
          0,
          0.13,
          0.97,
          0.13,
          Math.PI / 2,
        );
      }
      if (data.song)
        for (let j = 0; j < data.song.length; j++) {
          const gem = put(
            g,
            "gem",
            data.items[data.song[j]].color,
            (j - 2) * 0.86,
            4.8,
            0,
            0.38,
            0.55,
            0.38,
          );
          gem.name = "note" + j;
        }
      // Colored padlocks on the exit gate matching each key on the map!
      const keyItems = data.items
        .map((it, idx) => (it.kind === "key" ? { it, idx } : null))
        .filter(Boolean);
      keyItems.forEach(({ it, idx }, kIdx) => {
        const lx = (kIdx - (keyItems.length - 1) * 0.5) * 0.72;
        const lockMesh = new T.Mesh(
          shape.box,
          new T.MeshStandardMaterial({
            color: it.color || gold,
            emissive: it.color || gold,
            emissiveIntensity: 0.25,
            flatShading: true,
            roughness: 0.4,
          }),
        );
        lockMesh.position.set(lx, 2.35, 0.42);
        lockMesh.scale.set(0.36, 0.42, 0.16);
        lockMesh.name = "keylock" + idx;
        lockMesh.userData.private = true;
        g.add(lockMesh);
      });
    } else if (o.kind === "lever" || o.kind === "lock") {
      put(model, "box", cedar, 0, 0.61, 0, 0.76, 1.22, 0.76);
      for (const y of [0.12, 1.15])
        put(model, "box", wood, 0, y, 0, 0.98, 0.18, 0.98);
      for (const z of [-0.44, 0.44]) {
        put(model, "ring", gold, 0, 0.65, z, 0.34, 0.34, 0.55);
        put(model, "round", 0x145664, 0, 0.65, z, 0.18);
        for (let k = 0; k < 3; k++)
          put(
            model,
            "box",
            gold,
            0,
            0.65,
            z,
            0.07,
            0.81,
            0.06,
            (k * Math.PI) / 3,
          );
      }
      put(model, "box", 0x173849, 0, 1.26, 0, 0.72, 0.08, 0.31);
      put(mobile, "pole", 0x24364d, 0, 0.38, 0, 0.088, 0.84, 0.088);
      mobile.position.y = 1.25;
      mobile.rotation.z = -0.58;
      knob = new T.Mesh(
        shape.round,
        new T.MeshStandardMaterial({
          color: 0xf24a32,
          emissive: 0x551208,
          emissiveIntensity: 0.45,
          flatShading: true,
          roughness: 0.42,
        }),
      );
      knob.position.set(0, 0.84, 0);
      knob.scale.setScalar(0.26);
      knob.userData.private = true;
      mobile.add(knob);
      ring = new T.Mesh(
        shape.ring,
        new T.MeshBasicMaterial({ color: gold }),
      );
      ring.position.set(0, 0.06, 0);
      ring.scale.set(1.26, 1.26, 0.25);
      ring.rotation.x = Math.PI / 2;
      ring.userData.private = true;
      g.add(ring);
      lamp = new T.Mesh(
        shape.round,
        new T.MeshBasicMaterial({ color: 0xf24a32 }),
      );
      lamp.position.set(0, 1.02, 0.44);
      lamp.scale.setScalar(0.11);
      lamp.userData.private = true;
      g.add(lamp);
      pullCue = new T.Mesh(
        shape.cone,
        new T.MeshBasicMaterial({ color: 0xffe46b }),
      );
      pullCue.position.set(0.36, 2.24, 0);
      pullCue.scale.set(0.18, 0.32, 0.18);
      pullCue.rotation.z = Math.PI;
      pullCue.userData.private = true;
      g.add(pullCue);
    } else if (o.kind === "crate") chest(model);
    else if (o.kind === "pad") {
      put(model, "pole", cedar, 0, 0.053, 0, 1.05, 0.12, 1.05);
      put(model, "ring", gold, 0, 0.12, 0, 0.86, 0.86, 0.45, 0, Math.PI / 2);
      chest(mobile);
    } else if (o.kind === "key") {
      const kc = o.color || gold;
      put(mobile, "ring", kc, 0, 1.61, 0, 0.32, 0.32, 0.75);
      put(mobile, "box", kc, 0, 1.02, 0, 0.13, 0.79, 0.14);
      put(mobile, "box", kc, 0.13, 0.65, 0, 0.33, 0.14, 0.14);
      put(mobile, "box", kc, 0.1, 0.9, 0, 0.29, 0.1, 0.14);
    } else if (o.kind === "mirror") {
      put(model, "pole", rock, 0, 0.52, 0, 0.44, 1.04, 0.44);
      put(mobile, "box", 0x7dfaff, 0, 1.52, 0, 1.21, 1.01, 0.15);
      put(mobile, "box", 0x39efff, 0, 1.56, 1.43, 0.067, 0.067, 2.8);
      const a = (o.target * Math.PI) / 2;
      put(
        model,
        "gem",
        gold,
        Math.sin(a) * 2.87,
        1.56,
        Math.cos(a) * 2.87,
        0.33,
        0.58,
        0.33,
      );
    } else {
      put(model, "pole", wood, 0, 0.61, 0, 0.18, 1.22, 0.18);
      if (o.kind === "bell") {
        mobile.position.y = 2.05;
        put(mobile, "cone", o.color, 0, -0.44, 0, 0.73, 1.22, 0.73);
        put(mobile, "pole", o.color, 0, -0.95, 0, 0.76, 0.13, 0.76);
        put(mobile, "round", gold, 0, -1.05, 0, 0.22);
      } else {
        put(model, "pole", rock, 0, 1.1, 0, 0.48, 0.35, 0.48);
        put(mobile, "gem", 0xff932c, 0, 1.76, 0, 0.37, 0.72, 0.37);
      }
    }
    bake(model);
    bake(mobile);
    bakeMarker(g, marker);
    g.children
      .filter((n) => n.name.startsWith("note"))
      .forEach((n) => bakeMarker(g, n));
    dynamic.push({
      model,
      mobile,
      marker,
      g,
      knob,
      ring,
      lamp,
      pullCue,
      exitRing,
      wasCarried: false,
      dropAt: 0,
      dropStartY: 1.0,
    });
  }
  function bakeMarker(g, m) {
    m.material = new T.MeshBasicMaterial({ color: m.userData.color });
    m.userData.private = true;
  }
  const offset = new T.Vector3();
  const cRed = new T.Color(0xf24a32),
    cGold = new T.Color(0xffbb24),
    cGreen = new T.Color(0x34e87e),
    cCyan = new T.Color(0x63f5ff),
    cTmp = new T.Color();
  const carryTarget = new T.Vector3(),
    carryQuatTmp = new T.Quaternion();
  function frame(s, t, poses, camera, fx = {}) {
    foam.position.x = 0.48 * Math.sin(t * 1.35);
    bridge.visible = s.game.bridge;
    for (const r of rotors) r.rotation.z = t * 0.6;
    const d = s.game;
    const now = Date.now();
    dynamic.forEach((entry, i) => {
      const { model, mobile, marker, g, knob, ring, lamp, pullCue, exitRing } = entry;
      const o = data.items[i],
        done = d.done.includes(i);
      marker.visible = s.room.hints && !done && o.kind !== "exit";
      marker.position.y = 2.48 + 0.12 * Math.sin(t * 2 + i);
      marker.rotation.y = t;
      if (o.kind === "exit") {
        mobile.visible = !d.open;
        marker.visible = d.open;
        marker.position.y = 2;
        marker.material.color.set(0x4eff99);
        if (exitRing) {
          exitRing.visible = d.open || (d.inv?.[s.me]?.length > 0);
          const pulse = 2.15 + 0.1 * Math.sin(t * 4);
          exitRing.scale.set(pulse, pulse, 0.25);
          exitRing.material.color.set(d.open ? 0x34e87e : 0xffcf49);
        }
        if (data.song)
          for (let j = 0; j < data.song.length; j++)
            g.getObjectByName("note" + j).position.y = j < d.song ? 5.35 : 4.8;
        data.items.forEach((it, idx) => {
          if (it.kind !== "key") return;
          const lm = g.getObjectByName("keylock" + idx);
          if (lm) lm.visible = !d.done.includes(idx);
        });
      }
      if (o.kind === "crate") {
        const carrierEntry = Object.entries(d.carried).find(([, ci]) => ci === i);
        const carrierId = carrierEntry ? Number(carrierEntry[0]) : -1;
        const isHeld = carrierId >= 0;
        if (entry.wasCarried && !isHeld && !done) {
          entry.dropAt = now;
          entry.dropStartY = Math.max(0.25, g.position.y);
        }
        entry.wasCarried = isHeld;
        if (isHeld && !done) {
          // Move the ACTUAL 1:1 full-size crate with heavy inertial lag — no shrinking miniature!
          if (carrierId === s.me) {
            if (fx.carryPos) {
              carryTarget.copy(fx.carryPos);
              carryTarget.y = Math.max(0.05, carryTarget.y - 0.5);
              g.position.lerp(carryTarget, 0.18);
              if (fx.carryQuat) g.quaternion.slerp(fx.carryQuat, 0.16);
            } else {
              camera.getWorldQuaternion(carryQuatTmp);
              camera.getWorldPosition(carryTarget);
              carryTarget.add(offset.set(0, -0.78, -1.28).applyQuaternion(carryQuatTmp));
              carryTarget.y = Math.max(0.12, carryTarget.y);
              g.position.lerp(carryTarget, 0.22);
              g.rotation.set(0, 0, 0);
            }
          } else {
            const p = poses.get(carrierId);
            if (p) {
              carryTarget.set(
                p[0] - 0.72 * Math.sin(p[3]),
                Math.max(0.35, (p[1] || 1.58) - 1.05),
                p[2] - 0.72 * Math.cos(p[3]),
              );
              g.position.lerp(carryTarget, 0.2);
              g.rotation.set(0, p[3] + Math.PI, 0);
            }
          }
          model.visible = true;
          marker.visible = false;
        } else {
          const cp = d.cratePos?.[i];
          g.position.x = cp ? cp[0] : o.x;
          g.position.z = cp ? cp[1] : o.z;
          g.rotation.set(0, 0, 0);
          // Weighty gravity drop from exact release height + bounce!
          if (entry.dropAt && !done) {
            const age = (now - entry.dropAt) / 1000;
            const fallT = Math.sqrt((2 * entry.dropStartY) / 14);
            if (age < fallT) {
              g.position.y = Math.max(0, entry.dropStartY - 7 * age * age);
            } else if (age < fallT + 0.22) {
              const u = (age - fallT) / 0.22;
              g.position.y = Math.sin(u * Math.PI) * 0.18;
            } else {
              g.position.y = 0;
              entry.dropAt = 0;
            }
          } else {
            g.position.y = 0;
          }
          model.visible = !done;
          marker.visible = marker.visible && model.visible;
        }
      }
      if (o.kind === "key") {
        const gone = done || d.pickedKeys?.includes(i);
        mobile.visible = !gone;
        marker.visible = marker.visible && !gone;
        mobile.rotation.y = t;
      }
      if (o.kind === "pad") mobile.visible = done;
      if (o.kind === "fire")
        mobile.visible = done || d.fires[i]?.until > now;
      if (o.kind === "mirror") {
        const targetRot = ((d.angles[i] || 0) * Math.PI) / 2;
        mobile.rotation.y += (targetRot - mobile.rotation.y) * 0.22;
      }
      if (o.kind === "bell") {
        const hitAt = fx.bells?.get(i) || 0;
        const age = (now - hitAt) / 1000;
        mobile.rotation.z =
          age >= 0 && age < 1.2 ? Math.sin(age * 18) * 0.34 * Math.exp(-age * 3) : 0;
      }
      if (o.kind === "lever" || o.kind === "lock") {
        const engaged = done || (o.kind === "lever" && d.bridge);
        const livePull = fx.pulls?.get(i) ?? 0;
        const p = engaged ? 1 : T.MathUtils.clamp(livePull, 0, 1);
        const targetZ = T.MathUtils.lerp(-0.58, 0.62, p);
        mobile.rotation.z += (targetZ - mobile.rotation.z) * 0.3;
        const hovered = fx.hover === i && !engaged;
        if (knob) {
          cTmp.copy(p > 0.5 ? cGold : cRed).lerp(
            p > 0.5 ? cGreen : cGold,
            p > 0.5 ? (p - 0.5) * 2 : p * 2,
          );
          knob.material.color.copy(cTmp);
          knob.material.emissive.copy(cTmp);
          knob.material.emissiveIntensity = engaged ? 0.55 : hovered || livePull > 0 ? 0.72 : 0.25;
          knob.scale.setScalar(hovered || livePull > 0 ? 0.31 : 0.26);
        }
        if (ring) {
          ring.material.color.copy(
            engaged ? cGreen : livePull > 0.02 ? cCyan : hovered ? cCyan : cGold,
          );
          ring.scale.set(
            1.26 + (hovered ? 0.06 * Math.sin(t * 7) : 0),
            1.26 + (hovered ? 0.06 * Math.sin(t * 7) : 0),
            0.25,
          );
        }
        if (lamp) lamp.material.color.copy(engaged ? cGreen : cRed);
        if (pullCue) {
          pullCue.visible = !engaged && (s.room.hints || hovered);
          pullCue.position.y = 2.15 + 0.14 * Math.sin(t * 4.5);
          pullCue.material.color.copy(livePull > 0.02 ? cGreen : hovered ? cCyan : cGold);
        }
      }
    });
  }
  frame.handlePos = (i, out = new T.Vector3()) => {
    const entry = dynamic[i];
    const o = data.items[i];
    if (!entry || !o) return null;
    if (entry.knob) {
      entry.knob.updateWorldMatrix(true, false);
      return entry.knob.getWorldPosition(out);
    }
    return out.set(o.x, o.kind === "pad" ? 0.4 : 1.45, o.z);
  };
  // Exact 3D world-space pull direction along the lever's swing arc (from -0.58 rad to +0.62 rad around Z)
  frame.pullDir = (i, out = new T.Vector3()) => {
    const entry = dynamic[i];
    if (!entry || !entry.knob) return out.set(0, -1, 0);
    // In lever local space, knob swings from (+sin(0.58), +cos(0.58), 0) to (-sin(0.62), +cos(0.62), 0) => direction is (-X, slightly -Y)
    out.set(-0.92, -0.39, 0).normalize();
    return out;
  };
  return frame;
}
