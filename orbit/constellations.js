import { threaded, threads, alignMs } from "./loom.mjs";
import { spawn } from "./logic.mjs";
export function constellations(root, m, { put, group, bake, glow }) {
  const gold = 0xffaf35,
    night = 0x192450,
    white = 0xfff0cf;
  const deck = group(root);
  put(deck, "pole", night, 0, 0.019, 0, 11.87, 0.052, 11.87);
  for (const r of [4, 8, 11.7])
    put(deck, "ring", 0x5561a7, 0, 0.058, 0, r, r, 0.16, 0, Math.PI / 2);
  for (let j = 0; j < 48; j++) {
    const a = (j * Math.PI) / 24;
    put(
      deck,
      "box",
      j % 4 ? white : gold,
      11.1 * Math.sin(a),
      0.067,
      11.1 * Math.cos(a),
      0.082,
      0.024,
      j % 4 ? 0.27 : 0.87,
    ).rotation.y = a;
    if (j % 4 === 2) {
      const x = Math.sin(a) * 12.1,
        z = Math.cos(a) * 12.1;
      put(deck, "pole", night, x, 1.32, z, 0.28, 2.64, 0.28);
      put(deck, "pole", gold, x, 2.64, z, 0.36, 0.13, 0.36);
      put(deck, "gem", white, x, 3.12, z, 0.26, 0.46, 0.26);
    }
  }
  bake(deck);
  const lines = threads.slice(0, m.span).map((color, i) => {
    const beam = glow(root, "box", color, 0, 0.94, 0, 0.055, 0.055, 1);
    const floor = glow(root, "box", color, 0, 0.085, 0, 0.07, 0.021, 1);
    const star = group(root),
      art = group(star);
    for (let j = 0; j < 5; j++) {
      const a = (j * 2 * Math.PI) / 5;
      put(
        art,
        "cone",
        color,
        0.32 * Math.sin(a),
        0.32 * Math.cos(a),
        0,
        0.243,
        0.625,
        0.14,
        -a,
      );
    }
    put(art, "round", white, 0, 0, 0, 0.273, 0.273, 0.191);
    for (let j = 0; j <= i; j++)
      put(art, "round", night, (j - i / 2) * 0.13, 0, 0.185, 0.042);
    bake(art);
    const ring = glow(root, "ring", color, 0, 0.081, 0, 0.87, 0.87, 0.19);
    ring.rotation.x = Math.PI / 2;
    const halo = glow(star, "ring", color, 0, 0, 0, 0.738, 0.738, 0.34);
    return { star, art, beam, floor, halo, ring, color };
  });
  const help = Array.from({ length: m.span + 1 }, () =>
    glow(root, "ring", 0xfff9ba, 0, 0.081, 0, 1, 1, 0.24),
  );
  let stage = -1,
    since = 0;
  return (s, poses, eye, now, t) => {
    const d = s.game,
      row = d.done.length / m.span;
    if (stage !== row) {
      stage = row;
      since = now;
    }
    const members = s.players.filter((p) => p.on && !s.ghosts?.includes(p.id));
    const points = members.map((p) => {
      if (p.id === s.me) return [eye.x, eye.z];
      const v = poses.get(p.id);
      return v ? [v[0], v[2]] : spawn(p.id);
    });
    for (const [i, h] of help.entries()) {
      h.visible = !d.open && s.room.hints && now - since > 18000;
      if (!h.visible) continue;
      const [x, z] = m.layouts[row][i];
      h.rotation.x = Math.PI / 2;
      h.position.set(x, 0.09, z);
      h.material.color.set(members[i]?.id === s.me ? 0xffed83 : 0x937bb5);
    }
    for (const [
      i,
      { star, art, beam, floor, halo, ring, color },
    ] of lines.entries()) {
      const a = points[i],
        b = points[i + 1];
      star.visible = ring.visible = !d.open;
      beam.visible = floor.visible = !!b && !d.open;
      if (d.open) continue;
      const o = m.items[d.done.length + i];
      const lit = threaded(a, b, o);
      star.position.set(o.x, 0.94, o.z);
      star.rotation.y = Math.atan2(eye.x - o.x, eye.z - o.z);
      art.rotation.z = Math.sin(t * 1.75 + i) * 0.13;
      ring.position.set(o.x, 0.08, o.z);
      const hue = lit ? 0x53ffa2 : color;
      halo.material.color.set(hue);
      ring.material.color.set(hue);
      const charge =
        d.alignAt == null
          ? 0
          : Math.min(1, Math.max(0, (now - d.alignAt) / alignMs));
      halo.scale.setScalar(0.76 - 0.52 * charge);
      if (!b) continue;
      for (const line of [beam, floor]) {
        line.position.x = (a[0] + b[0]) / 2;
        line.position.z = (a[1] + b[1]) / 2;
        line.rotation.y = Math.atan2(a[0] - b[0], a[1] - b[1]);
        line.scale.z = Math.hypot(a[0] - b[0], a[1] - b[1]);
        line.material.color.set(hue);
      }
    }
  };
}
