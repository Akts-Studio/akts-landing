// Server and renderer sample the same track. Guide stations are farther
// apart than twice their radius so one explorer can never fill two slots.
export function migration(map, size, exit) {
  const legs = size + 2;
  const points = [[0, 6.8]];
  for (let i = 1; i <= legs; i++) {
    const z = 6.8 - (15.8 * i) / legs;
    const x = i === legs ? 0 : (i % 2 ? -1 : 1) * (i === 1 ? 2.6 : 3.4);
    points.push([x, z]);
  }
  const items = points
    .slice(1)
    .map(([x, z]) => ({ kind: "arch", x, z, label: "Göç kemeri" }));
  return {
    ...map,
    points,
    slots: size,
    items: [...items, exit],
    route: items.map((_, i) => i),
  };
}
export const radius = 1.4;
export function formation(m, distance) {
  let x = 0,
    z = 0,
    leg = 0;
  for (; leg < m.points.length - 1; leg++) {
    const [a, b] = m.points[leg],
      [c, d] = m.points[leg + 1];
    const length = Math.hypot(c - a, d - b),
      u = Math.min(1, distance / length);
    x = a + (c - a) * u;
    z = b + (d - b) * u;
    if (distance < length) break;
    distance -= length;
  }
  const spacing = 3.25 + 0.32 * Math.cos(z * 0.75);
  const spots = Array.from({ length: m.slots }, (_, j) => [
    x + (j - (m.slots - 1) / 2) * spacing,
    z,
  ]);
  return { x, z, spots, leg };
}
export function tow(map, g, team, now) {
  if (g.lost || g.open) return;
  const f = (g.float ??= { distance: 0, at: now, mask: 0 });
  const dt = Math.min(0.12, Math.max(0, (now - f.at) * 0.001));
  f.at = now;
  const { spots } = formation(map, f.distance);
  const mask = spots.reduce(
    (bits, [x, z], i) =>
      team.some((p) => Math.hypot(p.pos[0] - x, p.pos[1] - z) <= radius)
        ? bits | (1 << i)
        : bits,
    0,
  );
  const changed = mask !== f.mask;
  f.mask = mask;
  if (mask !== (1 << map.slots) - 1) return changed ? "float" : null;
  f.distance += dt * 1.74;
  const { leg } = formation(map, f.distance);
  if (leg > g.done.length) {
    g.done.push(leg - 1);
    if (leg === map.points.length - 1) {
      g.open = true;
      return "open";
    }
    return "pass";
  }
  return "float";
}

// Left-to-right ordering keeps the advice useful even when players trade sides.
export function guidance(map, g, rank, x, z, yaw) {
  const distance = g.float?.distance ?? 0;
  const pos = formation(map, distance).spots[rank];
  if (!pos || g.open) return "";
  const dx = pos[0] - x,
    dz = pos[1] - z;
  const gap = Math.hypot(dx, dz);
  const moving = g.float?.mask === (1 << map.slots) - 1;
  if (!moving && gap <= radius)
    return "Halkanda bekle. Arkadaşların boş halkalara geçsin.";
  const [u, v] = formation(map, distance + (moving ? 0.85 : 0)).spots[rank];
  const a = Math.atan2(u - x, z - v) + yaw;
  const arrow = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
    (Math.round((a * 4) / Math.PI) + 8) % 8
  ];
  return moving
    ? arrow + "  Balinayla yürü"
    : arrow + "  " + Math.round(gap) + " m · Ayrı halkalara girin.";
}
