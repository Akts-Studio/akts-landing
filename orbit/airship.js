import { controls } from "./flight.mjs";
export function airship(root, m, { put, group, bake, glow }) {
  const navy = 0x173353,
    ivory = 0xffefc4,
    red = 0xe84537,
    gold = 0xffb12a,
    green = 0x66ff91;
  const deck = group(root),
    ship = group(root),
    rotor = group(root),
    gate = group(root);
  ship.name = "mail-zeppelin";
  for (let i = -10; i <= 10; i++)
    put(
      deck,
      "box",
      i % 2 ? 0x91452e : 0xb76438,
      0,
      0.02,
      4 + i * 0.55,
      17,
      0.06,
      0.535,
    );
  for (const s of [-1, 1]) {
    put(deck, "box", navy, s * 8.45, 0.12, 4, 0.26, 0.2, 11.6);
    for (let i = 0; i < 5; i++) {
      put(deck, "pole", navy, 8.45 * s, 0.55, -1.4 + i * 2.7, 0.15, 1.1, 0.15);
      put(deck, "round", gold, 8.45 * s, 1.14, -1.4 + i * 2.7, 0.19);
    }
    put(deck, "box", gold, s * 8.45, 0.91, 4, 0.1, 0.1, 11);
  }
  const gauges = m.rails.map(([x, z, c]) => {
    put(deck, "box", navy, x, 0.06, z, 6.25, 0.08, 2.42);
    put(deck, "box", c, x, 0.11, z, 5.92, 0.03, 0.19);
    for (let j = -2; j <= 2; j++)
      put(deck, "box", ivory, x + j, 0.11, z, 0.08, 0.04, 0.74);
    const marker = glow(root, "ring", c, x, 0.17, z, 0.62, 0.62, 0.42);
    marker.rotation.x = Math.PI / 2;
    const arrow = glow(root, "cone", c, x, 0.65, z, 0.21, 0.42, 0.21);
    arrow.rotation.z = Math.PI;
    return { marker, arrow };
  });
  bake(deck);
  put(ship, "cloud", red, 0, 0.32, 0, 1.19, 0.76, 0.83);
  for (let j = -3; j <= 3; j++) {
    const x = j * 0.29,
      r = Math.sqrt(1 - (x / 1.19) ** 2);
    put(
      ship,
      "ring",
      j % 2 ? ivory : gold,
      x,
      0.32,
      0,
      0.83 * r,
      0.76 * r,
      0.63,
    ).rotation.y = Math.PI / 2;
  }
  put(ship, "box", navy, 0, -0.66, 0, 1.12, 0.42, 0.58);
  put(ship, "box", gold, 0, -0.46, 0, 1.28, 0.08, 0.7);
  for (const s of [-1, 1]) {
    put(ship, "pole", navy, s * 0.49, -0.33, 0, 0.034, 0.6, 0.034, -s * 0.32);
    put(
      ship,
      "cone",
      red,
      0,
      -0.51,
      s * 0.69,
      0.33,
      0.86,
      0.18,
      0,
      (s * Math.PI) / 2,
    );
  }
  for (let i = -1; i <= 1; i++)
    put(
      ship,
      "pole",
      ivory,
      i * 0.32,
      -0.66,
      0.305,
      0.095,
      0.04,
      0.095,
      0,
      Math.PI / 2,
    );
  bake(ship);
  put(rotor, "round", gold, 0, 0, 0, 0.15);
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3;
    put(
      rotor,
      "cloud",
      navy,
      0.28 * Math.sin(a),
      0.28 * Math.cos(a),
      0,
      0.1,
      0.34,
      0.048,
      -a,
    );
  }
  bake(rotor);
  put(gate, "ring", navy, 0, 0, 0, 1.94, 1.94, 1.94);
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6;
    put(
      gate,
      "gem",
      gold,
      2.18 * Math.sin(a),
      2.18 * Math.cos(a),
      0,
      0.16,
      j % 3 ? 0.29 : 0.56,
      0.18,
      -a,
    );
  }
  bake(gate);
  const rim = glow(gate, "ring", gold, 0, 0, 0.19, 1.88, 1.88, 0.95);
  return (s, poses, eye, now, t) => {
    const g = s.game,
      leg = g.done.length;
    gate.visible = !g.open;
    if (g.open) {
      for (const a of gauges) a.marker.visible = a.arrow.visible = false;
      ship.position.set(0, 8, -12);
      rotor.visible = false;
      return;
    }
    rotor.visible = true;
    const points = [];
    for (const p of s.players) {
      if (!p.on || s.ghosts?.includes(p.id)) continue;
      const v = poses.get(p.id);
      if (p.id === s.me) points.push([eye.x, eye.z]);
      else if (v) points.push([v[0], v[2]]);
    }
    const goal = m.course[leg],
      state = controls(m, points, leg);
    gate.position.set(goal[0] * 2, 5 + goal[1], -8);
    rim.material.color.set(state.ready ? green : gold);
    const pass =
      g.alignAt != null
        ? Math.min(1, Math.max(0, (now - g.alignAt) / 1100))
        : 0;
    ship.position.set(state.x, state.y + 0.07 * Math.sin(t * 2), -5 - 5 * pass);
    rotor.position.copy(ship.position);
    rotor.position.x -= 1.2;
    rotor.position.y += 0.32;
    rotor.rotation.z = t * 6;
    gauges.forEach(({ marker, arrow }, i) => {
      const [x, , color] = m.rails[i],
        v = state.values[i],
        ok = v != null && Math.abs(v - goal[i]) <= 0.62;
      marker.visible = arrow.visible = i >= 2 || s.room.hints || v == null;
      marker.material.color.set(ok ? green : color);
      arrow.material.color.set(ok ? green : color);
      marker.position.x = arrow.position.x =
        x + (i < 2 && !s.room.hints ? 0 : goal[i]);
      arrow.position.y = 0.62 + 0.07 * Math.sin(t * 3);
    });
  };
}
