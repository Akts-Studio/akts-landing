// The crane follows the explorer on the upper deck. Each released lantern
// uses the server launch time so late joiners see it at the same height.
export function shipyard(root, map, { put, group, bake, glow }) {
  const brass = 0xffbc38,
    navy = 0x21365a,
    cream = 0xffefbe,
    coral = 0xcf493c;
  const pier = group(root),
    boom = group(root),
    trolley = group(boom, 4, 0, 0);
  boom.name = "lantern-crane";
  for (const x of [-7.6, 11.5]) {
    put(pier, "box", navy, x, 7.8, -3, 0.33, 0.32, 19);
    for (const z of [-12, 6]) {
      put(pier, "box", coral, x, 3.9, z, 0.38, 7.8, 0.38);
      for (let j = 0; j < 5; j++)
        put(pier, "box", brass, x, 0.65 + j * 1.6, z, 0.48, 0.45, 0.48);
    }
  }
  for (const y of [8.1, 8.98])
    put(boom, "box", brass, 1.95, y, 0, 19.6, 0.15, 0.32);
  for (let j = 0; j < 19; j++)
    put(
      boom,
      "box",
      coral,
      -7 + j,
      8.54,
      0,
      0.16,
      1.33,
      0.18,
      j % 2 ? 0.85 : -0.85,
    );
  for (const x of [-7.6, 11.5])
    put(boom, "box", navy, x, 8.4, 0, 0.9, 1.2, 0.89);
  put(trolley, "box", navy, 0, 7.83, 0, 1.35, 0.54, 1.14);
  for (const x of [-0.48, 0.48])
    put(trolley, "pole", navy, x, 6.43, 0, 0.035, 2.5, 0.035);
  put(trolley, "pole", brass, 0, 5.16, 0, 0.72, 0.24, 0.72);
  bake(boom);
  const lamp = glow(boom, "ring", brass, 4, 5, 0, 0.67, 0.67, 0.37);
  lamp.rotation.x = Math.PI / 2;
  const lanterns = map.items.slice(0, -1).map(({ z, color, value }) => {
    const upper = glow(root, "ring", color, -10.4, 6.08, z, 1.06, 1.06, 0.36);
    upper.rotation.x = Math.PI / 2;
    for (let i = 0; i < value; i++)
      put(
        pier,
        "pole",
        cream,
        -10.4 + (i - (value - 1) / 2) * 0.33,
        6.1,
        z,
        0.105,
        0.04,
        0.105,
      );
    for (let i = 0; i < 14; i++)
      put(pier, "box", color, -6.7 + i * 1.26, 0.027, z, 0.6, 0.04, 0.1);
    const lantern = group(root, 4, 3.4, z);
    put(lantern, "cloud", color, 0, 0, 0, 0.7, 0.88, 0.7);
    for (const y of [-0.65, 0.65])
      put(lantern, "pole", navy, 0, y, 0, 0.49, 0.12, 0.49);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      put(
        lantern,
        "pole",
        brass,
        0.55 * Math.sin(a),
        0,
        0.55 * Math.cos(a),
        0.033,
        1.29,
        0.033,
      );
    }
    put(lantern, "gem", brass, 0, -0.95, 0, 0.14, 0.34, 0.14);
    bake(lantern);
    glow(lantern, "ring", cream, 0, 0, 0, 0.68, 0.68, 0.52).rotation.x =
      Math.PI / 2;
    return { upper, lantern, z, color };
  });
  bake(pier);
  return (s, poses, eye, now) => {
    const d = s.game,
      goal = map.route[d.done.length];
    let x = 0,
      z = 6,
      closest = Infinity;
    for (const p of s.players) {
      if (!p.on || s.ghosts?.includes(p.id)) continue;
      const pos = poses.get(p.id);
      const px = p.id === s.me ? eye.x : pos?.[0],
        pz = p.id === s.me ? eye.z : pos?.[2];
      if (!(px < -8 && pz <= 5)) continue;
      const dist = Math.hypot(px + 10.4, pz - (map.items[goal]?.z ?? 6));
      if (dist < closest) {
        x = px;
        z = pz;
        closest = dist;
      }
    }
    boom.position.z = Math.max(-12, z);
    lamp.material.color.set(closest <= 1.12 ? 0x58ffb1 : brass);
    for (const [i, { upper, lantern, z: lane, color }] of lanterns.entries()) {
      const elapsed = Math.max(0, (now - (d.launched?.[i] ?? now)) / 1000);
      const ready = goal === i && Math.hypot(x + 10.4, z - lane) <= 1.12;
      upper.visible = !d.done.includes(i);
      upper.material.color.set(ready ? 0x58ffb1 : goal === i ? brass : color);
      upper.scale.setScalar(
        goal === i ? 1 + 0.08 * Math.sin(now * 0.005) : 0.76,
      );
      lantern.position.x = 4 + Math.min(8, elapsed * 3);
      lantern.position.y =
        3.37 + 0.09 * Math.sin(now * 0.003 + i) + Math.min(14, elapsed * 1.85);
      lantern.rotation.y = now * 0.0006 + i;
      lantern.visible = elapsed < 8;
    }
  };
}
