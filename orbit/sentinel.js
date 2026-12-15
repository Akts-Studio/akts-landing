import * as T from "three";
import { barrier, locationOf } from "./expedition.mjs";
const night = 0x19243f,
  brass = 0xffb735,
  ivory = 0xffe9b5,
  copper = 0xa85027;
const up = new T.Vector3(0, 1, 0);
export function sentinel(root, map, { put, group, bake, glow }) {
  const boss = !!map.foe.boss,
    ember = map.theme === "volcano";
  const enamel = ember
    ? 0x9f3036
    : boss
      ? 0x584393
      : map.theme === "sun"
        ? 0x13716e
        : 0x244f88;
  const gleam = ember ? 0xff8b36 : boss ? 0xff68b6 : 0x43f5ed;
  const body = group(root),
    shell = group(body),
    head = group(body, 0, 0.84, 0.03),
    mask = group(head);
  body.name = "clockwork-sentinel";
  const wings = [],
    eyes = [],
    shards = [];
  const halo = group(body, 0, 0.67, -0.53);
  if (!ember) {
    put(
      halo,
      "ring",
      brass,
      0,
      0,
      0,
      boss ? 1.52 : 1.06,
      boss ? 1.52 : 1.06,
      0.34,
    );
    for (let j = 0; j < 16; j++) {
      const a = (j * Math.PI) / 8,
        r = boss ? 1.52 : 1.06;
      put(
        halo,
        "gem",
        j % 2 ? ivory : brass,
        r * Math.sin(a),
        r * Math.cos(a),
        0,
        0.085,
        j % 2 ? 0.125 : 0.24,
        0.09,
        -a,
      );
    }
    bake(halo);
  } else {
    for (let j = 0; j < 10; j++) {
      const a = (j * Math.PI) / 5;
      put(
        halo,
        "gem",
        j % 2 ? 0xe94422 : 0xffb140,
        Math.sin(a) * 1.62,
        Math.cos(a) * 1.62,
        -0.45,
        0.11,
        0.27,
        0.16,
        -a,
      );
    }
    bake(halo);
  }
  put(shell, "round", night, 0, 0.02, 0, 0.79, 0.85, 0.61);
  for (let j = 0; j < 3; j++) {
    put(
      shell,
      "round",
      j === 1 ? brass : enamel,
      0,
      -0.38 + j * 0.14,
      -0.02,
      0.53 + j * 0.11,
      0.37,
      0.55,
    );
  }
  put(shell, "ring", copper, 0, 0, 0.56, 0.48, 0.48, 0.9);
  put(shell, "ring", brass, 0, 0, 0.62, 0.425, 0.425, 0.72);
  const core = glow(body, "gem", gleam, 0, 0, 0.65, 0.32, 0.41, 0.31);
  const shield = glow(body, "ring", 0x7bbdff, 0, 0, 0.76, 0.55, 0.55, 0.64);
  if (ember) {
    // Suspended basalt plates with luminous seams, a single furnace eye and paired articulated fists.
    const lava = 0xff6022,
      stone = 0x392e41;
    put(mask, "round", stone, 0, 0.12, 0, 0.94, 0.78, 0.69);
    put(mask, "round", 0x732f35, 0, 0.21, 0.29, 0.82, 0.54, 0.5);
    put(mask, "ring", brass, 0, 0.16, 0.76, 0.352, 0.32, 0.66);
    put(mask, "round", night, 0, 0.16, 0.745, 0.33, 0.29, 0.12);
    eyes.push(
      glow(head, "round", 0xffed65, 0, 0.16, 0.862, 0.255, 0.153, 0.055),
    );
    put(mask, "gem", 0x861a13, 0, 0.16, 0.934, 0.064, 0.15, 0.027);
    for (let j = -2; j <= 2; j++) {
      put(
        mask,
        "gem",
        j % 2 ? lava : 0xffcf44,
        j * 0.22,
        -0.29,
        0.66,
        0.113,
        0.17,
        0.064,
      );
      put(mask, "round", stone, j * 0.223, -0.414, 0.62, 0.139, 0.165, 0.13);
    }
    for (const side of [-1, 1]) {
      put(
        mask,
        "round",
        stone,
        0.42 * side,
        0.49,
        0.69,
        0.57,
        0.19,
        0.15,
        0.31 * side,
      );
      put(
        mask,
        "cone",
        lava,
        0.73 * side,
        0.74,
        0,
        0.36,
        1.18,
        0.32,
        -side * 0.58,
      );
      put(
        mask,
        "cone",
        brass,
        0.89 * side,
        1,
        0,
        0.184,
        0.59,
        0.158,
        -side * 0.58,
      );
      const shoulder = group(body, 0.75 * side, 0.3, 0),
        upper = group(shoulder),
        elbow = group(shoulder, 0.7 * side, -0.35, 0);
      wings.push({ side, shoulder, elbow });
      put(upper, "round", lava, 0.32 * side, 0, 0, 0.59, 0.46, 0.51);
      put(upper, "round", stone, 0.32 * side, 0.16, 0, 0.67, 0.47, 0.56);
      for (let j = 0; j < 3; j++)
        put(
          upper,
          "cone",
          0x803e40,
          side * (0.14 + 0.3 * j),
          0.62 - j * 0.09,
          0,
          0.19,
          0.62,
          0.2,
          -side * (0.25 + j * 0.33),
        );
      put(elbow, "round", stone, 0, -0.14, 0.04, 0.42, 0.51, 0.46);
      put(elbow, "pole", brass, 0, -0.42, 0.08, 0.52, 0.18, 0.52);
      put(elbow, "round", lava, 0, -0.68, 0.12, 0.49, 0.38, 0.43);
      for (let j = -1; j <= 1; j++)
        put(elbow, "round", stone, j * 0.31, -0.78, 0.28, 0.175, 0.39, 0.36);
      put(elbow, "round", copper, -0.44 * side, -0.67, 0.4, 0.2, 0.26, 0.23);
      bake(upper);
      bake(elbow);
    }
  } else {
    put(mask, "round", night, 0, 0.13, 0, 0.81, 0.63, 0.59);
    put(mask, "round", enamel, 0, 0.29, -0.05, 0.84, 0.59, 0.62);
    put(mask, "gem", brass, 0, 0.18, 0.56, 0.18, 0.48, 0.13);
    put(mask, "gem", ivory, 0, -0.18, 0.67, 0.16, 0.23, 0.17);
    if (boss) {
      for (let j = -2; j <= 2; j++) {
        const h = 0.87 - 0.135 * Math.abs(j);
        put(mask, "cone", brass, j * 0.245, 0.78, 0, 0.195, h, 0.17, -j * 0.16);
        put(mask, "gem", gleam, j * 0.29, 0.82 + h / 2, 0, 0.065, 0.13, 0.07);
      }
      put(mask, "pole", brass, 0, 0.63, 0, 0.7, 0.13, 0.5);
    }
    for (const side of [-1, 1]) {
      put(mask, "round", ivory, 0.35 * side, 0.06, 0.39, 0.405, 0.405, 0.235);
      put(mask, "ring", brass, 0.34 * side, 0.06, 0.597, 0.265, 0.265, 0.49);
      put(mask, "round", night, 0.34 * side, 0.06, 0.61, 0.24, 0.25, 0.08);
      const eye = glow(
        head,
        "round",
        gleam,
        0.34 * side,
        0.06,
        0.679,
        0.122,
        0.153,
        0.037,
      );
      eyes.push(eye);
      put(mask, "round", ivory, 0.34 * side - 0.032, 0.1, 0.716, 0.029);
      put(
        mask,
        "round",
        brass,
        0.44 * side,
        0.34,
        0.56,
        0.48,
        0.112,
        0.125,
        side * 0.35,
      );
      put(
        mask,
        "gem",
        enamel,
        0.7 * side,
        0.49,
        0.09,
        0.205,
        0.57,
        0.24,
        -side * 0.52,
      );
      put(
        mask,
        "gem",
        brass,
        0.88 * side,
        0.77,
        0.1,
        0.086,
        0.27,
        0.12,
        -side * 0.52,
      );
      const shoulder = group(body, 0.62 * side, 0.26, 0),
        upper = group(shoulder);
      const elbow = group(shoulder, 0.92 * side, 0.19, 0);
      wings.push({ side, shoulder, elbow });
      put(upper, "round", brass, 0, 0, 0, 0.315, 0.315, 0.36);
      put(
        upper,
        "round",
        enamel,
        0.48 * side,
        0.15,
        0,
        0.65,
        0.33,
        0.285,
        side * 0.27,
      );
      for (let k = 0; k < 4; k++) {
        put(
          upper,
          "gem",
          k % 2 ? brass : ivory,
          side * (0.2 + k * 0.21),
          -0.19,
          -0.03,
          0.21,
          0.57 - k * 0.04,
          0.14,
          side * 0.26,
        );
      }
      put(elbow, "round", copper, 0, 0, 0, 0.22);
      const feathers = boss ? 9 : 6;
      for (let j = 0; j < feathers; j++) {
        const a = 0.37 + j * 0.14,
          length = (boss ? 1.52 : 1.08) - 0.043 * j;
        const x = side * (0.18 + j * 0.108),
          y = -0.15 + j * 0.09;
        put(
          elbow,
          "gem",
          j % 2 ? night : enamel,
          x,
          y,
          -j * 0.032,
          0.235,
          length,
          0.14,
          side * a,
        );
        put(
          elbow,
          "gem",
          j % 2 ? brass : ivory,
          x + side * Math.sin(a) * length * 0.79,
          y - Math.cos(a) * length * 0.79,
          -j * 0.032,
          0.108,
          length * 0.22,
          0.092,
          side * a,
        );
      }
      for (let j = 0; j < 3; j++)
        put(
          shell,
          "gem",
          brass,
          side * (0.19 + 0.12 * j),
          -0.65,
          0.17,
          0.094,
          0.26,
          0.095,
          -side * 0.1,
        );
      bake(upper);
      bake(elbow);
    }
  }
  bake(shell);
  bake(mask);
  const rings = Array.from({ length: 3 }, () => {
    const g = group(root),
      ground = glow(g, "pole", 0xff4624, 0, 0.032, 0, 1, 0.028, 1);
    ground.material.transparent = true;
    ground.material.opacity = 0.32;
    ground.material.depthWrite = false;
    glow(g, "ring", 0xff4e32, 0, 0.095, 0, 1, 1, 0.33).rotation.x = Math.PI / 2;
    const band = glow(root, "box", 0xff443c, 0, 0.08, 0, 1, 0.055, 1);
    band.material.transparent = true;
    band.material.opacity = 0.54;
    band.material.depthWrite = false;
    const timer = glow(g, "ring", 0xfff0a5, 0, 0.105, 0, 1, 1, 0.24);
    timer.rotation.x = Math.PI / 2;
    return { g, timer, band };
  });
  for (let i = 0; i < 12; i++)
    shards.push(
      glow(root, "gem", i % 2 ? brass : gleam, 0, 0, 0, 0.1, 0.1, 0.1),
    );
  const shadow = glow(root, "pole", 0x201a37, 0, 0.038, 0, 1, 0.02, 0.68);
  shadow.material.transparent = true;
  shadow.material.opacity = 0.28;
  shadow.material.depthWrite = false;
  const eyePos = new T.Vector3();
  return (s, camera, now) => {
    const f = s.game.foe;
    if (!f) {
      body.visible = shadow.visible = false;
      for (const { g, band } of rings) g.visible = band.visible = false;
      for (const sh of shards) sh.visible = false;
      return;
    }
    const age = Math.max(0, (now - f.born) / 1000),
      after = (now - f.hit) / 1000;
    const [x, y, z] = locationOf(map, f, now);
    const charge = f.targets.length
      ? 1 - T.MathUtils.clamp((f.next - now) / 2400, 0, 1)
      : 0;
    const recoil = Math.max(0, 1 - after / 0.43);
    const death = !f.hp ? Math.min(1, after / 1.15) : 0;
    body.visible = shadow.visible = death < 1;
    body.position.set(x, y - death * death * 1.75, z);
    camera.getWorldPosition(eyePos);
    body.rotation.set(
      0.05 * Math.sin(age * 2) - 0.24 * recoil + death,
      Math.atan2(eyePos.x - x, eyePos.z - z) + death * 5,
      0.045 * Math.sin(age * 1.7),
    );
    body.scale.setScalar((boss ? 1.25 : 0.94) * (1 - death * 0.93));
    shadow.position.set(x, 0.038, z);
    shadow.scale.x = (boss ? 1.64 : 1.14) * (1 - death);
    head.rotation.set(
      0.07 * Math.sin(age * 2.7) + charge * 0.17,
      0.14 * Math.sin(age * 1.34),
      -0.22 * recoil,
    );
    for (const eye of eyes)
      eye.scale.y =
        0.153 * (1 - 0.9 * Math.pow(Math.max(0, Math.cos(age * 1.7)), 160));
    for (const { side, shoulder, elbow } of wings) {
      shoulder.rotation.x = ember ? charge * 1.85 - 0.31 + recoil : 0.04;
      shoulder.rotation.z =
        side *
        (0.04 + 0.21 * Math.sin(age * 3.4) + 0.72 * charge - 0.77 * death);
      elbow.rotation.z =
        side * (0.26 * Math.sin(age * 3.4 - 0.75) - 0.19 + charge * 0.6);
      elbow.rotation.x = ember ? 0.6 + 0.56 * Math.sin(age * 3 + side) : 0;
      elbow.rotation.y = side * (0.24 * Math.cos(age * 3.4) - 0.52 * recoil);
    }
    if (ember) halo.rotation.x = age * 0.38;
    halo.rotation.z = age * (boss ? 0.29 : 0.13) + charge;
    core.rotation.y = age * 2.4;
    shield.visible = f.hp <= barrier(map, s);
    core.material.color.set(
      recoil > 0.55
        ? 0xffffff
        : shield.visible
          ? 0x5683bb
          : charge > 0.5
            ? 0xff453a
            : gleam,
    );
    rings.forEach(({ g, timer, band }, j) => {
      const pt = f.targets[j];
      g.visible = !!pt && !!f.hp && !f.axis;
      band.visible = !!pt && !!f.hp && !!f.axis;
      if (band.visible) {
        const xAxis = f.axis === "x";
        band.position.set(xAxis ? pt[0] : 0, 0.09, xAxis ? 0 : pt[1]);
        band.scale.set(
          xAxis ? f.radius * 2 : 26,
          0.05,
          xAxis ? 26 : f.radius * 2,
        );
        band.material.opacity = 0.33 + charge * 0.53;
      }
      if (!pt) return;
      g.position.set(pt[0], 0, pt[1]);
      g.scale.set(f.radius, 1, f.radius);
      timer.scale.x = timer.scale.y = Math.max(0.025, 1 - charge);
    });
    shards.forEach((sh, j) => {
      const u = after / (f.hp ? 0.47 : 1.4);
      sh.visible = u >= 0 && u < 1;
      if (!sh.visible) return;
      const a = j * 2.4,
        r = 0.35 + u * (f.hp ? 1.15 : 3);
      sh.position.set(
        x + Math.cos(a) * r,
        y + Math.sin(u * Math.PI) * (1 + (j % 3) * 0.43) - u,
        z + Math.sin(a) * r,
      );
      sh.scale.setScalar((1 - u) * 0.145);
      sh.rotation.z = a + u * 6;
    });
  };
}

export function lightSword(root, map, { put, group, bake, glow }) {
  const handle = group(root),
    hilt = group(handle);
  handle.name = "light-sword";
  put(hilt, "pole", night, 0, 0, 0, 0.019, 0.24, 0.019);
  for (let j = -2; j < 3; j++)
    put(hilt, "pole", brass, 0, j * 0.049, 0, 0.021, 0.009, 0.021);
  put(hilt, "gem", brass, 0, 0.14, 0, 0.21, 0.056, 0.065);
  put(hilt, "gem", 0x48d9ff, 0, -0.162, 0, 0.052, 0.07, 0.052);
  for (const k of [-1, 1])
    put(hilt, "gem", ivory, k * 0.15, 0.175, 0, 0.04, 0.111, 0.044, -k * 0.68);
  bake(hilt);
  glow(handle, "gem", 0x64edff, 0, 0.66, 0, 0.098, 0.55, 0.047);
  glow(handle, "gem", 0xf3ffff, 0, 0.64, 0.038, 0.04, 0.53, 0.019);
  const previous = new T.Vector3(),
    tip = new T.Vector3(),
    base = new T.Vector3(),
    near = new T.Vector3(),
    centre = new T.Vector3();
  const segment = new T.Line3();
  const shield = group(root),
    bowMesh = group(root),
    arrow = group(root);
  shield.name = "sun-ward";
  bowMesh.name = "moon-bow";
  arrow.name = "star-arrow";
  put(shield, "cloud", night, 0, 0, -0.071, 0.206, 0.226, 0.053);
  put(shield, "ring", brass, 0, 0, -0.036, 0.19, 0.21, 0.084);
  put(shield, "ring", copper, 0, 0, -0.016, 0.132, 0.144, 0.05);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    put(
      shield,
      "gem",
      ivory,
      0.139 * Math.sin(a),
      0.152 * Math.cos(a),
      -0.006,
      0.018,
      0.062,
      0.018,
      -a,
    );
  }
  bake(shield);
  const jewel = glow(shield, "gem", 0x52dfff, 0, 0, 0, 0.067, 0.083, 0.036);
  const strings = [];
  put(bowMesh, "pole", night, 0, 0, 0, 0.025, 0.26, 0.025);
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const a = ((i + 0.5) * Math.PI) / 12;
      const piece = put(
        bowMesh,
        "box",
        i % 3 === 0 ? brass : 0x327798,
        0,
        sign * (0.095 + 0.36 * Math.sin(a)),
        0.18 * (1 - Math.cos(a)),
        0.039,
        0.104 - 0.047 * Math.sin(a),
        0.037,
      );
      piece.rotation.x = sign * Math.atan(0.5 * Math.tan(a));
    }
    put(bowMesh, "gem", brass, 0, sign * 0.45, 0.18, 0.043, 0.067, 0.044);
    strings.push(glow(root, "pole", 0x9dfcff, 0, 0, 0, 0.003, 1, 0.003));
  }
  bake(bowMesh);
  glow(arrow, "pole", 0x7ffbff, 0, 0.28, 0, 0.009, 0.56, 0.009);
  glow(arrow, "gem", ivory, 0, 0.58, 0, 0.04, 0.088, 0.04);
  const axis = new T.Vector3(),
    nock = new T.Vector3(),
    head = new T.Vector3(),
    eye = new T.Vector3(),
    forward = new T.Vector3();
  function attach(m, paw, x) {
    m.position.set(x, 0, -0.034);
    paw.localToWorld(m.position);
    paw.getWorldQuaternion(m.quaternion);
  }
  const others = new Map();
  function showOthers(s, avatars, modes, now) {
    if (!avatars) return;
    for (const [i, a] of avatars.entries()) {
      if (i === s.me) continue;
      let kit = others.get(i);
      if (
        !a.g.visible ||
        !s.game.foe?.hp ||
        s.game.lost ||
        s.game.carried[i] != null
      ) {
        if (kit) kit.root.visible = false;
        continue;
      }
      if (!kit) {
        const node = group(root);
        kit = {
          root: node,
          sword: handle.clone(),
          shield: shield.clone(),
          bow: bowMesh.clone(),
        };
        node.add(kit.sword, kit.shield, kit.bow);
        others.set(i, kit);
      }
      kit.root.visible = true;
      kit.bow.visible = !!modes.get(i);
      kit.sword.visible = kit.shield.visible = !kit.bow.visible;
      const [l, r] = a.limbs;
      const off = kit.bow.visible ? kit.bow : kit.shield;
      if (l.vrHand.root.visible) attach(off, l.vrHand.root, 0.035);
      else {
        l.glove.getWorldPosition(off.position);
        a.g.getWorldQuaternion(off.quaternion);
        off.position.addScaledVector(
          axis.set(0, 0, 1).applyQuaternion(off.quaternion),
          0.09,
        );
        off.rotateY(Math.PI);
      }
      if (r.vrHand.root.visible) {
        attach(kit.sword, r.vrHand.root, -0.031);
        kit.sword.rotateX(-0.62);
      } else {
        r.glove.getWorldPosition(kit.sword.position);
        a.g.getWorldQuaternion(kit.sword.quaternion);
        const hit =
          s.game.foe.actor === i
            ? Math.sin(
                Math.PI * Math.min(1, Math.max(0, now - s.game.foe.hit) / 450),
              )
            : 0;
        kit.sword.rotateZ(-0.52 + hit * 1.2);
        kit.sword.rotateX(0.81 + 0.5 * hit);
      }
    }
  }
  let tracked = false,
    last = 0;
  return (
    s,
    camera,
    paws,
    now,
    ms,
    { xr, bow, held, release, valid, protect, fire, avatars, modes },
  ) => {
    showOthers(s, avatars, modes, now);
    const f = s.game.foe,
      [left, right] = paws || [];
    const active = !!(valid && left?.visible && right?.visible);
    handle.visible = shield.visible = active && !bow;
    bowMesh.visible = active && bow;
    const flight = f?.shot && (now - f.shot.at) / 345;
    const flying = flight != null && flight >= 0 && flight < 1;
    arrow.visible = !!(flying || bowMesh.visible);
    for (const line of strings) line.visible = bowMesh.visible;
    if (flying) {
      head.fromArray(f.shot.to);
      arrow.position.fromArray(f.shot.from);
      arrow.quaternion.setFromUnitVectors(
        up,
        axis.subVectors(head, arrow.position).normalize(),
      );
      arrow.position.lerp(head, flight).addScaledVector(axis, -0.58);
    }
    if (!active) {
      tracked = false;
      return;
    }
    centre.fromArray(locationOf(map, f, now));
    camera.getWorldPosition(eye);
    camera.getWorldDirection(forward);
    if (bow) {
      tracked = false;
      attach(bowMesh, left, 0.031);
      if (!xr) {
        camera.getWorldQuaternion(bowMesh.quaternion);
        bowMesh.rotateZ(0.21);
      }
      right.getWorldPosition(nock);
      if (!xr) {
        nock.copy(bowMesh.position).addScaledVector(forward, -0.26);
        nock.addScaledVector(
          axis.set(1, 0, 0).applyQuaternion(bowMesh.quaternion),
          0.095,
        );
        right.position.copy(camera.worldToLocal(head.copy(nock)));
        right.rotation.set(0.28, 1.13, 0.28);
        right.position.x += 0.056;
        right.position.z += 0.016;
      } else if (!held && !release)
        nock.copy(bowMesh.position).addScaledVector(forward, -0.18);
      for (let i = 0; i < 2; i++) {
        bowMesh.localToWorld(head.set(0, i ? 0.45 : -0.45, 0.18));
        const line = strings[i];
        line.position.lerpVectors(head, nock, 0.5);
        line.scale.y = axis.subVectors(nock, head).length();
        line.quaternion.setFromUnitVectors(up, axis.normalize());
      }
      axis.subVectors(bowMesh.position, nock);
      const drawn = axis.length() > 0.275;
      axis.normalize();
      if (!flying) {
        arrow.position.copy(nock);
        arrow.quaternion.setFromUnitVectors(up, axis);
      }
      if (
        release &&
        drawn &&
        axis.dot(head.subVectors(centre, nock).normalize()) > 0.86
      )
        fire(centre);
      return;
    }
    attach(shield, left, 0.035);
    attach(handle, right, -0.031);
    shield.scale.setScalar(xr ? 1 : camera.aspect < 0.8 ? 0.54 : 0.82);
    if (!xr) camera.getWorldQuaternion(shield.quaternion);
    else if (
      f.targets.length &&
      shield.position.y > eye.y - 0.38 &&
      axis.subVectors(shield.position, eye).dot(forward) > 0.24
    )
      protect();
    jewel.scale.setScalar(
      f.targets.length && f.wards?.[s.me] === f.round ? 0.118 : 0.064,
    );
    if (!xr) {
      handle.rotateX(-0.48);
      tracked = false;
      return;
    }
    handle.rotateX(-0.62);
    tip
      .copy(up)
      .multiplyScalar(1.2)
      .applyQuaternion(handle.quaternion)
      .add(handle.position);
    base
      .copy(up)
      .multiplyScalar(0.16)
      .applyQuaternion(handle.quaternion)
      .add(handle.position);
    const dt = ms - last;
    last = ms;
    if (
      tracked &&
      dt > 0 &&
      dt < 140 &&
      (tip.distanceTo(previous) * 1000) / dt > 0.36
    ) {
      segment.set(base, tip).closestPointToPoint(centre, true, near);
      if (near.distanceTo(centre) < 0.97) fire(near);
    }
    previous.copy(tip);
    tracked = true;
  };
}
