import { formation, radius } from "./migration.mjs";

// The tracked body is separate from the animated fins and spout. Only the
// server advances the route. Local easing fills the gaps between snapshots.
export function nursery(root, map, { put, group, bake, glow }) {
  const navy = 0x163563,
    blue = 0x2777ce,
    sky = 0x6ceaff,
    ivory = 0xfff4cc,
    gold = 0xffae28;
  const pod = group(root, 0, 1.15, 6.8),
    body = group(pod);
  pod.name = "sky-calf";
  put(body, "cloud", blue, 0, 0, 0.04, 0.78, 0.64, 1.1);
  put(body, "cloud", ivory, 0, -0.236, 0.15, 0.731, 0.433, 0.98);
  put(body, "cloud", blue, 0, 0.016, -0.91, 0.35, 0.327, 0.72);
  put(body, "ring", gold, 0, 0, -0.799, 0.389, 0.398, 0.4);
  for (const s of [-1, 1]) {
    put(body, "cloud", navy, s * 0.505, 0.016, 0.781, 0.105, 0.132, 0.106);
    put(body, "round", 0xffffff, s * 0.511, 0.064, 0.863, 0.037);
    put(body, "cloud", 0xff907a, s * 0.587, -0.112, 0.674, 0.103, 0.042, 0.076);
    for (let i = 0; i < 3; i++)
      put(
        body,
        "cloud",
        sky,
        s * (0.54 - i * 0.076),
        0.391 + i * 0.061,
        -0.122 - i * 0.16,
        0.075,
        0.041,
        0.102,
        -s * 0.44,
      );
  }
  for (let i = -3; i <= 3; i++)
    put(
      body,
      "box",
      navy,
      i * 0.071,
      -0.186 + i * i * 0.007,
      1.107 - i * i * 0.004,
      0.078,
      0.024,
      0.026,
      i * 0.19,
    );
  bake(body);
  const tail = group(pod, 0, 0, -1.38),
    fins = [];
  for (const s of [-1, 1]) {
    const lobe = put(
      tail,
      "cloud",
      blue,
      0.284 * s,
      0,
      -0.129,
      0.44,
      0.118,
      0.192,
    );
    lobe.rotation.y = s * 0.49;
    const fin = group(pod, 0.583 * s, -0.134, 0.036);
    put(
      fin,
      "cloud",
      blue,
      s * 0.308,
      0,
      -0.136,
      0.452,
      0.134,
      0.235,
      -s * 0.34,
    ).rotation.y = 0.42 * s;
    bake(fin);
    fins.push(fin);
  }
  bake(tail);
  const drops = Array.from({ length: 7 }, () =>
    glow(pod, "cloud", sky, 0, 0, 0, 0.06, 0.06, 0.06),
  );
  const guides = Array.from({ length: map.slots }, (_, i) => {
    const ring = glow(root, "ring", gold, 0, 0.09, 0, radius, radius, 0.37);
    ring.rotation.x = Math.PI / 2;
    const arrow = group(root);
    for (const s of [-1, 1])
      put(
        arrow,
        "box",
        ivory,
        s * 0.181,
        0.118,
        0,
        0.131,
        0.064,
        0.53,
      ).rotation.y = s * 0.82;
    bake(arrow);
    const line = glow(root, "pole", sky, 0, 0, 0, 0.019, 1, 0.019);
    const bead = glow(root, "gem", gold, 0, 0, 0, 0.104, 0.168, 0.104);
    return { ring, arrow, line, bead, i };
  });
  const reef = group(root);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 13; j++) {
      const x = s * (10.8 + Math.sin(j * 2.7) * 0.57),
        z = 9 - j * 1.5;
      put(reef, "round", 0x24637b, x, 0.2, z, 0.83, 0.53, 0.77);
      const c = [0xfe8170, 0xffcd57, 0xb27bf9][j % 3];
      for (let l = -1; l <= 1; l++)
        put(
          reef,
          "cloud",
          c,
          x + l * 0.29,
          0.65 + 0.25 * Math.cos(j + l),
          z,
          0.16,
          0.88 + 0.36 * Math.sin(j),
          0.17,
          -l * 0.38,
        );
    }
  }
  for (let i = 1; i < map.points.length; i++) {
    const [x, z] = map.points[i],
      [a, b] = map.points[i - 1];
    const steps = Math.ceil(Math.hypot(x - a, z - b) / 0.59);
    for (let j = 0; j < steps; j++)
      put(
        reef,
        "pole",
        ivory,
        a + ((x - a) * j) / steps,
        0.038,
        b + ((z - b) * j) / steps,
        0.073,
        0.036,
        0.073,
      );
  }
  bake(reef);
  let distance = 0,
    last;
  return (s, t, now) => {
    const d = s.game,
      f = d.float;
    const goal = f?.distance ?? 0;
    const dt = Math.max(0, Math.min(0.15, (now - (last ?? now)) / 1000));
    last = now;
    distance =
      goal < distance || goal - distance > 1
        ? goal
        : distance + (goal - distance) * (1 - Math.exp(-18 * dt));
    const { x, z, spots, leg } = formation(map, distance);
    const [nx, nz] = map.points[Math.min(leg + 1, map.points.length - 1)];
    const swim = f?.mask === (1 << map.slots) - 1;
    const lift = d.open ? Math.min(6, (now - (f?.at ?? now)) * 0.002) : 0;
    pod.position.set(x, 1.13 + 0.08 * Math.sin(t * 2.6) + lift, z);
    pod.rotation.z = 0.045 * Math.cos(t * 2.1);
    pod.rotation.y = 0.22 * Math.sin(t * 1.7);
    tail.rotation.x = 0.39 * Math.sin(t * (swim ? 6 : 3));
    fins.forEach(
      (fin, i) => (fin.rotation.z = (i ? 1 : -1) * 0.27 * Math.sin(t * 3)),
    );
    drops.forEach((drop, i) => {
      const a = (t * 0.77 + i * 0.137) % 1;
      drop.position.set(
        (i % 2 ? 1 : -1) * a * 0.47,
        0.55 + 2.9 * a * (1 - a),
        a * 0.09,
      );
      drop.scale.setScalar((1 - a) * 0.093);
    });
    for (const { i, ring, line, arrow, bead } of guides) {
      ring.visible = line.visible = bead.visible = arrow.visible = !d.open;
      if (d.open) continue;
      const [u, v] = spots[i],
        on = f?.mask & (1 << i);
      ring.position.set(u, 0.085, v);
      ring.material.color.set(on ? 0x59ffc1 : gold);
      bead.material.color.copy(ring.material.color);
      bead.position.set(u, 0.56 + 0.08 * Math.sin(t * 4 + i), v);
      arrow.position.set(u, 0, v);
      arrow.rotation.y = Math.atan2(x - nx, z - nz);
      line.position.lerpVectors(bead.position, pod.position, 0.5);
      line.scale.y = bead.position.distanceTo(pod.position);
      line.rotation.z = Math.atan2(u - x, pod.position.y - bead.position.y);
      line.material.color.set(on ? sky : ivory);
    }
  };
}
