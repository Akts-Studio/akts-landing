// Each explorer is a joint between two light strands. Adjacent pairs
// must simultaneously thread the matching star before the pattern locks.
export const threads = [0xffc12e, 0x60edff, 0xff7ec1];
export const alignMs = 1050;
export function loom(map, size, exit) {
  const layouts = [
    [
      [-8, 5],
      [1, 5],
      [8, -2],
      [0, -8],
    ],
    [
      [7, 3],
      [3, -7],
      [-7, -4],
      [-3, 7],
    ],
    [
      [-8, -6],
      [5, 1],
      [-5, 7],
      [8, 8],
    ],
  ].map((row) => row.slice(0, size));
  const items = [];
  for (const row of layouts)
    for (let j = 0; j < size - 1; j++) {
      const [[x, z], [u, v]] = row.slice(j, j + 2);
      items.push({
        x: (x + u) / 2,
        z: (z + v) / 2,
        kind: "star",
        label: "Yıldız",
        color: threads[j],
      });
    }
  return {
    ...map,
    layouts,
    span: size - 1,
    route: items.map((_, j) => j),
    items: [...items, exit],
  };
}
export function threaded(a, b, star) {
  if (!a || !b || !star) return false;
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  if (length < 4) return false;
  const x = star.x - a[0],
    z = star.z - a[1];
  const along = (x * dx + z * dz) / length;
  return (
    along >= 1.45 &&
    along <= length - 1.45 &&
    Math.abs(x * dz - z * dx) <= length * 0.87
  );
}
export function weave(map, g, team, now) {
  if (g.open || g.lost) return;
  const ready =
    team.length === g.size &&
    threads
      .slice(0, map.span)
      .every((_, i) =>
        threaded(team[i].pos, team[i + 1].pos, map.items[g.done.length + i]),
      );
  if (!ready) {
    if (g.alignAt != null) {
      delete g.alignAt;
      return "slip";
    }
    return;
  }
  if (g.alignAt == null) {
    g.alignAt = now;
    return "align";
  }
  if (now - g.alignAt < alignMs) return;
  delete g.alignAt;
  for (let i = 0; i < map.span; i++) g.done.push(g.done.length);
  if (g.done.length === map.items.length - 1) {
    g.open = true;
    return "open";
  }
  return "pattern";
}
