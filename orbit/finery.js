import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// One shared vertex-coloured mesh per rigid part, including the thumbnails.
const paint = new T.MeshStandardMaterial({
  vertexColors: true,
  flatShading: true,
  roughness: 0.64,
});
const shapes = {
  egg: new T.SphereGeometry(1, 16, 10),
  gem: new T.OctahedronGeometry(),
  cone: new T.ConeGeometry(1, 2, 12),
  hoop: new T.TorusGeometry(1, 0.11, 6, 28),
  box: new T.BoxGeometry(2, 2, 2),
  dome: new T.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2),
};
const ink = 0x182342,
  cream = 0xfff0cb,
  gold = 0xffb728,
  red = 0xf05244,
  aqua = 0x39dadd,
  blue = 0x2263be,
  mint = 0x70ea86,
  purple = 0x7949ce;
function node(parent, name, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.name = name;
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
function draw(g, type, c, x, y, z, w, h = w, d = w, rz = 0, rx = 0, ry = 0) {
  let geo = shapes[type];
  geo = geo.index ? geo.toNonIndexed() : geo.clone();
  geo.deleteAttribute("uv");
  geo.scale(w, h, d).rotateZ(rz).rotateX(rx).rotateY(ry).translate(x, y, z);
  const rgb = new T.Color(c),
    arr = new Float32Array(geo.attributes.position.count * 3);
  for (let i = 0; i < arr.length; i += 3) rgb.toArray(arr, i);
  geo.setAttribute("color", new T.BufferAttribute(arr, 3));
  (g.userData.parts ??= []).push(geo);
}
function finish(g) {
  const parts = g.userData.parts;
  if (!parts) return;
  const geo = mergeGeometries(parts);
  delete g.userData.parts;
  g.add(new T.Mesh(geo, paint));
  parts.forEach((p) => p.dispose());
}
function face(g, x, y, z, r) {
  for (const s of [-1, 1]) {
    draw(g, "egg", ink, x * s, y, z, r, r * 1.22, r * 0.62);
    draw(
      g,
      "egg",
      0xffffff,
      x * s - r * 0.2,
      y + r * 0.34,
      z + r * 0.54,
      r * 0.31,
    );
  }
}
function build() {
  const root = new T.Group(),
    hat = {},
    back = {},
    pet = {};
  const add = (slot, key) => (slot[key] = node(root, key));
  const sprout = add(hat, "sprout");
  draw(sprout, "egg", 0x23835b, 0, 0, 0, 0.018, 0.11, 0.018, -0.16);
  for (const s of [-1, 1]) {
    draw(
      sprout,
      "egg",
      s < 0 ? mint : 0x4bbe59,
      0.075 * s,
      0.092,
      0,
      0.096,
      0.044,
      0.038,
      s * 0.52,
    );
    draw(
      sprout,
      "egg",
      0xfffa99,
      0.067 * s,
      0.088,
      0.031,
      0.064,
      0.006,
      0.009,
      s * 0.52,
    );
  }
  const cap = add(hat, "cap");
  draw(cap, "egg", cream, 0, -0.01, 0, 0.296, 0.061, 0.27);
  draw(cap, "dome", red, 0, 0, 0, 0.315, 0.215, 0.289);
  for (let j = 0; j < 9; j++) {
    const a = (2 * Math.PI * j) / 9;
    draw(
      cap,
      "egg",
      cream,
      0.268 * Math.sin(a),
      0.102,
      0.249 * Math.cos(a),
      j % 2 ? 0.052 : 0.038,
      0.014,
      j % 2 ? 0.053 : 0.04,
      0,
      1.02,
      a,
    );
  }
  draw(cap, "egg", cream, 0, 0.211, 0, 0.071, 0.012, 0.066);
  const captain = add(hat, "captain");
  draw(captain, "egg", ink, 0, 0, 0.155, 0.192, 0.024, 0.16);
  draw(captain, "egg", ink, 0, 0.012, 0, 0.228, 0.065, 0.207);
  draw(captain, "egg", cream, 0, 0.085, -0.01, 0.252, 0.097, 0.231);
  draw(captain, "hoop", gold, 0, 0.057, 0.211, 0.049, 0.049, 0.065);
  draw(captain, "gem", gold, 0, 0.057, 0.215, 0.022, 0.04, 0.013);
  const crown = add(hat, "stargazer");
  draw(crown, "hoop", gold, 0, 0, 0, 0.21, 0.18, 0.159, 0, Math.PI / 2);
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++)
      draw(
        crown,
        "gem",
        i % 2 ? gold : purple,
        s * (0.072 + 0.049 * i),
        0.042,
        0.17 - 0.046 * i,
        0.032,
        0.076 - i * 0.01,
        0.027,
        -s * 0.3,
      );
  for (let j = 0; j <= 12; j++) {
    const a = 1.04 + j * 0.35;
    draw(
      crown,
      "egg",
      gold,
      0.069 * Math.cos(a),
      0.116 + 0.069 * Math.sin(a),
      0.184,
      0.011 + 0.013 * Math.sin((j * Math.PI) / 12),
    );
  }
  draw(crown, "gem", aqua, 0.034, 0.118, 0.199, 0.024, 0.044, 0.018);
  const ember = add(hat, "ember");
  draw(ember, "hoop", ink, 0, 0, 0, 0.218, 0.179, 0.22, 0, Math.PI / 2);
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.42,
      x = 0.199 * Math.sin(a),
      z = 0.18 * Math.cos(a),
      h = i % 2 ? 0.085 : 0.137;
    draw(ember, "gem", ink, x, 0.056, z, 0.068, h, 0.047, -a * 0.38);
    draw(
      ember,
      "gem",
      i === 0 ? gold : red,
      x,
      0.072,
      z + 0.019,
      0.045,
      h * 0.83,
      0.038,
      -a * 0.38,
    );
  }
  const solar = add(back, "solar");
  draw(solar, "egg", ink, 0, 0, 0, 0.208, 0.208, 0.048);
  draw(solar, "hoop", gold, 0, 0, -0.027, 0.214, 0.214, 0.207);
  draw(solar, "gem", 0xff4087, 0, 0, -0.078, 0.072, 0.118, 0.036);
  const corona = node(solar, "corona");
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    draw(
      corona,
      "gem",
      i % 2 ? cream : gold,
      0.256 * Math.sin(a),
      0.256 * Math.cos(a),
      0,
      0.033,
      i % 2 ? 0.049 : 0.097,
      0.021,
      -a,
    );
  }
  const wheel = add(back, "pinwheel");
  draw(wheel, "egg", gold, 0, 0.038, 0, 0.024, 0.28, 0.024, -0.45);
  const rotor = node(wheel, "rotor", 0.124, 0.27, -0.04);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 0.4;
    draw(
      rotor,
      "cone",
      [red, gold, aqua, cream, blue][i],
      0.099 * Math.sin(a),
      0.099 * Math.cos(a),
      0,
      0.072,
      0.112,
      0.024,
      Math.PI - a + 0.31,
    );
  }
  draw(rotor, "egg", gold, 0, 0, -0.031, 0.051);
  const koi = add(back, "koi");
  draw(koi, "egg", cream, 0, 0, 0, 0.129, 0.285, 0.103);
  for (const [x, y, r] of [
    [0.03, 0.15, 0.078],
    [-0.04, -0.004, 0.086],
    [0.04, -0.13, 0.054],
  ])
    draw(koi, "egg", red, x, y, -0.074, r, r, 0.032);
  for (const s of [-1, 1]) {
    draw(koi, "egg", red, 0.063 * s, -0.302, 0, 0.065, 0.132, 0.027, 0.56 * s);
    draw(koi, "egg", gold, 0.148 * s, 0.033, 0, 0.051, 0.11, 0.027, 0.86 * s);
    draw(koi, "egg", ink, 0.08 * s, 0.145, -0.074, 0.025);
  }
  const butterfly = add(back, "butterfly"),
    orbit = add(back, "orbit");
  draw(butterfly, "egg", gold, 0, 0, 0, 0.047, 0.168, 0.043);
  draw(orbit, "egg", gold, 0, 0, -0.041, 0.095);
  for (const s of [-1, 1]) {
    const wing = node(butterfly, "wing" + s);
    for (const k of [-1, 1]) {
      const a = k * s * 0.78,
        y = k === 1 ? 0.167 : -0.12,
        w = k === 1 ? 0.301 : 0.214;
      draw(wing, "egg", ink, 0.217 * s, y, 0, w, 0.142, 0.043, a);
      draw(
        wing,
        "egg",
        k === 1 ? purple : blue,
        0.217 * s,
        y,
        -0.023,
        w * 0.86,
        0.118,
        0.033,
        a,
      );
      for (let j = 0; j < 3; j++)
        draw(
          wing,
          "egg",
          j === 0 ? cream : aqua,
          s * (0.155 + 0.072 * j),
          y + k * (j - 1) * 0.065,
          -0.056,
          0.044,
          0.018,
          0.011,
          a,
        );
    }
    const ring = node(orbit, "orbit" + s, 0, 0, -0.061);
    draw(ring, "hoop", cream, 0, 0, 0, 0.28, 0.18, 0.073);
    draw(ring, "egg", s === 1 ? blue : red, 0.28, 0, 0, 0.061);
  }
  const bee = add(pet, "bee");
  draw(bee, "egg", gold, 0, 0, 0, 0.119, 0.114, 0.148);
  for (const z of [-0.088, -0.02])
    draw(
      bee,
      "hoop",
      ink,
      0,
      0,
      z,
      z < -0.05 ? 0.095 : 0.113,
      z < -0.05 ? 0.092 : 0.111,
      0.168,
    );
  face(bee, 0.046, 0.012, 0.13, 0.017);
  const puff = add(pet, "puffin");
  draw(puff, "egg", ink, 0, 0, 0, 0.129, 0.152, 0.107);
  draw(puff, "egg", cream, 0, -0.027, 0.037, 0.106, 0.12, 0.091);
  draw(
    puff,
    "cone",
    0xff7823,
    0,
    0.014,
    0.14,
    0.039,
    0.054,
    0.036,
    0,
    Math.PI / 2,
  );
  const manta = add(pet, "manta");
  draw(manta, "egg", blue, 0, 0, 0, 0.137, 0.057, 0.17);
  draw(manta, "egg", cream, 0, -0.027, 0.009, 0.125, 0.04, 0.162);
  draw(manta, "egg", aqua, 0, 0, -0.189, 0.012, 0.014, 0.158);
  face(manta, 0.064, 0.012, 0.144, 0.016);
  const jelly = add(pet, "jelly");
  draw(jelly, "dome", 0xd38afa, 0, 0, 0, 0.153, 0.142, 0.153);
  draw(jelly, "egg", aqua, 0, -0.001, 0, 0.156, 0.029, 0.156);
  face(jelly, 0.047, 0.057, 0.131, 0.018);
  const wisp = add(pet, "wisp");
  draw(wisp, "egg", 0xffbb36, 0, 0, 0, 0.114, 0.139, 0.114);
  for (const s of [-1, 1]) {
    draw(
      wisp,
      "hoop",
      red,
      0,
      s * 0.092,
      0,
      0.091,
      0.091,
      0.142,
      0,
      Math.PI / 2,
    );
    draw(wisp, "egg", ink, 0, s * 0.119, 0, 0.079, 0.026, 0.079);
    draw(
      node(wisp, "wing" + s, 0.09, 0.018, 0),
      "egg",
      cream,
      0.06 * s,
      0.02,
      0,
      0.089,
      0.039,
      0.024,
      s * 0.56,
    );
  }
  draw(wisp, "hoop", gold, 0, 0.157, 0, 0.04, 0.04, 0.065);
  draw(wisp, "gem", red, 0, -0.177, 0, 0.025, 0.057, 0.025);
  face(wisp, 0.046, 0, 0.104, 0.019);
  const dragon = add(pet, "dragon");
  draw(dragon, "egg", 0x229886, 0, -0.031, 0, 0.097, 0.128, 0.092);
  draw(dragon, "egg", cream, 0, -0.061, 0.042, 0.077, 0.09, 0.066);
  draw(dragon, "egg", mint, 0, 0.071, 0.032, 0.128, 0.101, 0.116);
  draw(dragon, "egg", 0x43b986, 0, 0.044, 0.128, 0.077, 0.041, 0.06);
  face(dragon, 0.059, 0.088, 0.132, 0.019);
  for (let j = -2; j <= 2; j++)
    draw(
      node(jelly, "tentacle" + j, 0.052 * j, 0, 0),
      "egg",
      j % 2 ? 0xff95cd : purple,
      0,
      -0.075,
      0,
      0.019,
      0.09 - 0.014 * Math.abs(j),
      0.021,
    );
  for (const s of [-1, 1]) {
    draw(
      bee,
      "egg",
      ink,
      0.051 * s,
      0.102,
      0.05,
      0.007,
      0.062,
      0.007,
      -s * 0.32,
    );
    draw(bee, "egg", ink, 0.07 * s, 0.16, 0.05, 0.014);
    draw(
      node(bee, "wing" + s, 0.069 * s, 0.061, 0),
      "egg",
      0xaff7ff,
      0.07 * s,
      0.024,
      -0.025,
      0.102,
      0.032,
      0.068,
      0.49 * s,
    );
    draw(puff, "egg", cream, 0.05 * s, 0.046, 0.069, 0.061, 0.074, 0.044);
    draw(puff, "egg", gold, 0.052 * s, -0.14, 0.044, 0.04, 0.019, 0.054);
    draw(
      node(puff, "wing" + s, 0.089 * s, 0.01, 0),
      "egg",
      ink,
      0.059 * s,
      -0.01,
      0,
      0.092,
      0.031,
      0.06,
      -0.48 * s,
    );
    draw(
      node(manta, "wing" + s, 0.087 * s, 0, 0),
      "cone",
      0x498fff,
      0.094 * s,
      0,
      0,
      0.028,
      0.139,
      0.128,
      -s * 1.57,
    );
    draw(
      dragon,
      "cone",
      gold,
      0.075 * s,
      0.162,
      0,
      0.029,
      0.076,
      0.036,
      -0.34 * s,
    );
    const w = node(dragon, "wing" + s, 0.065 * s, 0, -0.021);
    draw(
      w,
      "cone",
      0x158375,
      0.078 * s,
      0.028,
      0,
      0.095,
      0.109,
      0.017,
      -s * 0.87,
    );
    draw(
      w,
      "gem",
      gold,
      0.097 * s,
      0.038,
      -0.013,
      0.06,
      0.07,
      0.016,
      -s * 0.87,
    );
  }
  face(puff, 0.052, 0.044, 0.112, 0.016);
  const pilot = add(hat, "aviator"),
    hide = 0x7e3926;
  draw(pilot, "dome", hide, 0, -0.03, 0, 0.268, 0.195, 0.248);
  draw(pilot, "egg", cream, 0, -0.033, 0, 0.279, 0.038, 0.26);
  draw(pilot, "box", gold, 0, 0.044, 0.229, 0.068, 0.016, 0.016);
  const kite = add(back, "kite"),
    sail = node(kite, "sail", 0, 0.14, 0);
  draw(sail, "gem", ink, 0, 0, 0, 0.44, 0.52, 0.078);
  draw(sail, "gem", purple, 0, 0, -0.025, 0.417, 0.49, 0.08);
  draw(sail, "gem", gold, 0, 0, -0.11, 0.08, 0.324, 0.03);
  draw(sail, "gem", cream, 0, 0, -0.11, 0.274, 0.085, 0.03);
  for (let j = 0; j < 3; j++) {
    draw(sail, "box", ink, 0, -0.55 - 0.11 * j, 0, 0.008, 0.07, 0.01);
    draw(
      sail,
      "gem",
      j % 2 ? red : aqua,
      0,
      -0.59 - 0.11 * j,
      0,
      0.091,
      0.042,
      0.025,
    );
  }
  const calf = add(pet, "calf"),
    owl = add(pet, "owl");
  draw(calf, "egg", blue, 0, 0, 0, 0.14, 0.124, 0.176);
  draw(calf, "egg", cream, 0, -0.042, 0.02, 0.135, 0.087, 0.161);
  face(calf, 0.069, 0.014, 0.147, 0.016);
  draw(calf, "cone", gold, 0, 0.119, 0.058, 0.03, 0.071, 0.03, 0, 0.29);
  draw(owl, "egg", hide, 0, 0, 0, 0.135, 0.15, 0.108);
  draw(owl, "egg", cream, 0, -0.052, 0.068, 0.088, 0.078, 0.043);
  for (const s of [-1, 1]) {
    draw(pilot, "egg", hide, 0.238 * s, -0.071, 0, 0.04, 0.107, 0.08);
    draw(pilot, "egg", gold, 0.094 * s, 0.047, 0.215, 0.092, 0.083, 0.037);
    draw(pilot, "egg", ink, 0.094 * s, 0.047, 0.237, 0.077, 0.068, 0.032);
    draw(pilot, "egg", aqua, 0.094 * s, 0.047, 0.247, 0.064, 0.055, 0.03);
    draw(
      pilot,
      "egg",
      cream,
      0.094 * s - 0.022,
      0.065,
      0.274,
      0.023,
      0.01,
      0.005,
      0.5,
    );
    draw(
      calf,
      "egg",
      blue,
      s * 0.05,
      0.043,
      -0.158,
      0.07,
      0.023,
      0.043,
      0,
      0,
      0.47 * s,
    );
    draw(
      node(calf, "wing" + s, 0.115 * s, -0.018, 0),
      "egg",
      aqua,
      0.044 * s,
      0,
      0,
      0.077,
      0.024,
      0.044,
      -0.34 * s,
    );
    draw(
      owl,
      "cone",
      hide,
      0.091 * s,
      0.117,
      0,
      0.046,
      0.066,
      0.052,
      -s * 0.42,
    );
    draw(owl, "egg", gold, 0.06 * s, 0.044, 0.084, 0.061, 0.061, 0.026);
    draw(owl, "egg", cream, 0.06 * s, 0.044, 0.094, 0.053, 0.052, 0.025);
    draw(
      node(owl, "wing" + s, 0.111 * s, 0, 0),
      "egg",
      0xab5a37,
      0.032 * s,
      -0.025,
      0,
      0.046,
      0.085,
      0.05,
      0.52 * s,
    );
  }
  face(owl, 0.056, 0.046, 0.119, 0.026);
  draw(owl, "gem", gold, 0, -0.001, 0.12, 0.022, 0.029, 0.025);
  root.traverse(finish);
  return { hat, back, pet };
}
let source;
export function finery(head, body, parent) {
  source ??= build();
  const slots = {};
  for (const [kind, models] of Object.entries(source)) {
    const slot = (slots[kind] = {});
    for (const [id, model] of Object.entries(models)) {
      const m = (slot[id] = model.clone());
      m.visible = false;
      if (kind === "hat") {
        head.add(m);
        m.position.set(
          0,
          id === "sprout"
            ? 0.247
            : id === "cap"
              ? 0.131
              : id === "captain"
                ? 0.143
                : 0.17,
          0,
        );
      }
      if (kind === "back") {
        body.add(m);
        m.position.set(0, 1.09, -0.389);
      }
      if (kind === "pet") {
        parent.add(m);
        m.position.set(0.56, 1.43, 0.08);
      }
    }
  }
  function animate(t, speed) {
    const { hat, back, pet } = slots;
    if (hat.sprout.visible) hat.sprout.rotation.z = 0.12 * Math.sin(t * 3);
    if (back.kite.visible)
      back.kite.getObjectByName("sail").rotation.z = 0.17 * Math.sin(t * 2);
    if (back.solar.visible)
      back.solar.getObjectByName("corona").rotation.z = t * 0.5;
    if (back.pinwheel.visible)
      back.pinwheel.getObjectByName("rotor").rotation.z = -t * 3;
    for (const s of [-1, 1]) {
      if (back.butterfly.visible)
        back.butterfly.getObjectByName("wing" + s).rotation.y =
          s * (0.26 + 0.23 * Math.sin(t * 3));
      if (back.orbit.visible)
        back.orbit.getObjectByName("orbit" + s).rotation.z = t * s * 1.6;
    }
    for (const m of Object.values(pet)) {
      if (!m.visible) continue;
      m.position.y = 1.43 + 0.055 * Math.sin(t * 2.9);
      m.position.z =
        0.085 + 0.044 * Math.cos(t * 2) - Math.min(0.28, speed * 0.04);
      m.rotation.set(
        0.075 * Math.cos(t * 2.9),
        -0.29 + 0.19 * Math.sin(t * 1.7),
        0.08 * Math.sin(t * 2),
      );
      if (m === pet.jelly) {
        m.scale.y = 1 + 0.096 * Math.cos(t * 3);
        for (let j = -2; j <= 2; j++)
          m.getObjectByName("tentacle" + j).rotation.z =
            0.245 * Math.cos(t * 3 + j);
      } else
        for (const s of [-1, 1])
          m.getObjectByName("wing" + s).rotation.z =
            s *
            0.39 *
            Math.sin(
              t *
                (m === pet.bee
                  ? 29
                  : m === pet.manta || m === pet.calf
                    ? 3
                    : 7),
            );
    }
  }
  return { ...slots, animate };
}
