// Port and starboard tracks drive separate axes. The two optional
// trim tracks cancel crosswind and downdraft independently.
export const rails = [
  [-4, 6, 0xffa936],
  [4, 6, 0x4addff],
  [-4, 2, 0xff86b7],
  [4, 2, 0xb6eb51],
];
export function flight(base, size, exit) {
  const course = [
    [-2, 1, 1, -1],
    [2, -1, -1, 1],
    [1, 2, 2, 1],
    [-2, -2, -1, -2],
    [0, 1, 2, -1],
    [2, 0, -2, 2],
  ].slice(0, size + 2);
  return {
    ...base,
    course,
    rails: rails.slice(0, size),
    route: course.map((_, i) => i),
    items: [
      ...course.map(([x], i) => ({
        kind: "sky",
        x: x * 2,
        z: -7,
        label: "Hava kapısı",
        color: rails[i % size][2],
      })),
      exit,
    ],
  };
}
export function controls(m, points, leg) {
  const target = m.course[leg],
    values = m.rails.map(([x, z]) => {
      const p = points.find(
        ([u, v]) => Math.abs(v - z) <= 1.25 && Math.abs(u - x) <= 3.1,
      );
      return p ? Math.max(-2, Math.min(2, p[0] - x)) : null;
    });
  const error = values.map((v, i) => (v === null ? 0 : v - target[i]));
  return {
    values,
    x: 2 * ((values[0] ?? 0) + (error[2] ?? 0) * 0.65),
    y: 5 + (values[1] ?? 0) + (error[3] ?? 0) * 0.65,
    ready: values.every((v, i) => v !== null && Math.abs(error[i]) <= 0.62),
  };
}
export function navigate(m, g, team, now) {
  if (g.open || g.lost) return;
  if (
    team.length !== g.size ||
    !controls(
      m,
      team.map((p) => p.pos),
      g.done.length,
    ).ready
  ) {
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
  if (now - g.alignAt < 1100) return;
  delete g.alignAt;
  g.done.push(g.done.length);
  if (g.done.length === m.course.length) {
    g.open = true;
    return "open";
  }
  return "pass";
}

// Keep the current station when possible. Reserve occupied tracks before
// assigning a destination to an approaching player, even if seats swapped.
export function flightGuide(m, g, points, me, yaw, hints) {
  const target = m.course[g.done.length];
  if (!target) return "";
  if (g.alignAt != null) return "Rotayı koruyun!";
  const occupied = m.rails.map(([x, z]) =>
    points.findIndex(
      (p) => p && Math.abs(p[0] - x) <= 3.1 && Math.abs(p[1] - z) <= 1.25,
    ),
  );
  const free = occupied.flatMap((v, i) => (v === -1 ? [i] : []));
  const waiting = points.map((_, i) => i).filter((i) => !occupied.includes(i));
  const rail = occupied.includes(me)
    ? occupied.indexOf(me)
    : free[waiting.indexOf(me)];
  if (rail == null) return m.task;
  const role = ["Dümen", "İrtifa", "Yan rüzgâr", "Dikey akım"][rail];
  const [x, z] = points[me],
    [u, v] = m.rails[rail];
  const seated = occupied[rail] === me;
  if (seated && !hints && rail < 2)
    return role + (rail ? " · Sağa çık, sola in" : " · Gemiyi hizala");
  const dx = u + target[rail] - x,
    dz = v - z;
  if (
    seated &&
    Math.abs(Math.max(-2, Math.min(2, x - u)) - target[rail]) <= 0.62
  )
    return role + " · Konumunu koru";
  const angle = Math.atan2(dx, seated ? 0 : -dz) + yaw;
  const arrow = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
    (Math.round((angle * 4) / Math.PI) + 8) % 8
  ];
  return arrow + " " + role + (seated ? " · Ayarla" : " rayına geç");
}
