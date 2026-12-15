// Ground coordinates are shared by rendering, collision and server-side interaction checks.
const thing = (kind, x, z, label, extra = {}) => ({
  kind,
  x,
  z,
  label,
  ...extra,
});
const exit = thing("exit", 0, -12, "Geçitten çık");
const pillar = (x, z) => [x, z, 1.3, 1.3];
const crate = (x, z) => thing("crate", x, z, "Sandığı taşı");
const pad = (x, z) => thing("pad", x, z, "Sandığı bırak");
const mirror = (x, z, target) =>
  thing("mirror", x, z, "Aynayı çevir", { target });
const key = (x, z) => thing("key", x, z, "Anahtarı al");
const lever = (x, z) => thing("lever", x, z, "Vinci çalıştır");
const bell = (x, z, color) => thing("bell", x, z, "Çanı çal", { color });
const split = [
  [-8, 0, 10, 1],
  [8, 0, 10, 1],
];
const maze = [
  [-8, 5, 10, 1],
  [5, 5, 5, 1],
  [-3, 0, 1, 10],
  [6, -4, 1, 9],
  [-7, -6, 9, 1],
];
export const maps = [
  {
    name: "Yel Değirmeni",
    task: "Biriniz vincin yanındaki halkada kalsın. Diğeriniz köprüyü geçip karşı kolu indirsin.",
    theme: "wind",
    water: true,
    walls: [[-7, 6, 1, 4], [7, 6, 1, 4], pillar(-4, -7), pillar(4, -7)],
    items: [lever(-4, 5), thing("lock", 4, -5, "Köprüyü sabitle"), exit],
  },
  {
    name: "Kayıp Koru",
    task: "Koruda saklanan üç altın anahtarı bulun. Çitlerin arkasını arayın.",
    theme: "woods",
    walls: maze,
    items: [key(-10, 2), key(10, 8), key(-10, -10), exit],
  },
  {
    name: "Korsan Rıhtımı",
    task: "İki sandığı bakır baskı plakalarına taşıyın.",
    theme: "port",
    walls: [...split, [-6, 7, 1, 5], [6, -6, 1, 5]],
    items: [crate(-10, 8), crate(9, 4), pad(-9, -7), pad(10, -9), exit],
  },
  {
    name: "Ay Tapınağı",
    task: "Aynaları çevirin. Her ışın kendi altın kristaline değmeli.",
    theme: "moon",
    walls: [pillar(-8, 0), pillar(8, 0), pillar(-4, -8), pillar(4, -8)],
    items: [mirror(-6, 6, 1), mirror(6, 6, 3), mirror(0, -4, 2), exit],
  },
  {
    name: "Çan Kulesi",
    task: "Kapının üzerindeki renk dizisini soldan sağa çalın. Her vuruşta başka biri çanı çalsın.",
    theme: "tower",
    walls: [[-5, 0, 1, 6], [5, 0, 1, 6], pillar(-8, -8), pillar(8, -8)],
    items: [
      bell(-9, 5, 0xff5858),
      bell(0, -5, 0xffce36),
      bell(9, 5, 0x429dff),
      exit,
    ],
    song: [0, 2, 1, 2, 0],
  },
  {
    name: "Donmuş Boğaz",
    theme: "ice",
    water: true,
    task: "Vinci çalıştırın, karşı kolu indirin ve sandığı buzun ötesine taşıyın.",
    walls: [
      [-9, 6, 5, 1],
      [8, -6, 6, 1],
    ],
    items: [
      lever(5, 6),
      thing("lock", -7, -6, "Köprüyü sabitle"),
      crate(-6, 9),
      pad(9, -10),
      exit,
    ],
  },
  {
    name: "Kızıl Labirent",
    theme: "red",
    task: "İki anahtarı toplayın ve iki aynayı altın kristallere doğrultun.",
    walls: maze.map(([x, z, w, d]) => [-x, z, w, d]),
    items: [
      key(10, -10),
      key(-10, 2),
      mirror(8, 8, 3),
      mirror(-7, -6, 1),
      exit,
    ],
  },
  {
    name: "Güneş Kalesi",
    theme: "sun",
    task: "Son anahtarı bulun, sandığı plakaya koyun ve iki meşaleyi birlikte yakın.",
    walls: [...split, [-5, 7, 1, 6], [5, 7, 1, 6]],
    items: [
      key(-10, 9),
      crate(9, 7),
      pad(0, -5),
      thing("fire", -8, -8, "Meşaleyi yak"),
      thing("fire", 8, -8, "Meşaleyi yak"),
      exit,
    ],
  },
];
export const stages = maps.length;
export const spawn = (id) => [(id - 1.5) * 1.25, 11];
export const distance = (pos, obj) =>
  Math.hypot(pos[0] - obj.x, pos[1] - obj.z);
export function initial() {
  return {
    done: [],
    carried: {},
    angles: {},
    bridge: false,
    locked: false,
    song: 0,
    last: null,
    fires: {},
    escaped: [],
    open: false,
  };
}
export function walkable(level, state, x, z) {
  if (Math.abs(x) > 12.6 || Math.abs(z) > 12.6) return false;
  const map = maps[level];
  if (map.water && Math.abs(z) < 2.25 && (!state.bridge || Math.abs(x) > 1.63))
    return false;
  return !map.walls.some(
    ([cx, cz, w, d]) =>
      Math.abs(x - cx) < w / 2 + 0.31 && Math.abs(z - cz) < d / 2 + 0.31,
  );
}
export function canReach(level, state, pos, o) {
  if (distance(pos, o) > 2.55) return false;
  for (let k = 1; k < 9; k++)
    if (
      !walkable(
        level,
        state,
        pos[0] + ((o.x - pos[0]) * k) / 9,
        pos[1] + ((o.z - pos[1]) * k) / 9,
      )
    )
      return false;
  return true;
}
export function usable(s, o, i, id) {
  if (o.kind === "exit") return s.open && !s.escaped.includes(id);
  if (s.done.includes(i)) return false;
  if (o.kind === "crate")
    return s.carried[id] == null && !Object.values(s.carried).includes(i);
  if (o.kind === "pad") return s.carried[id] != null;
  if (o.kind === "lever") return !s.locked;
  if (o.kind === "lock") return s.bridge;
  return true;
}
export function updateBridge(level, s, players) {
  if (!maps[level]?.water || s.locked || !s.bridge) return false;
  const keeper = players.find((p) => p.id === s.keeper);
  if (keeper && distance(keeper.pos, maps[level].items[0]) < 2.7) return false;
  s.bridge = false;
  return true;
}
export function interact(level, s, p, i, now = Date.now()) {
  const map = maps[level],
    o = map.items[i];
  if (!o || !usable(s, o, i, p.id) || !canReach(level, s, p.pos, o))
    return null;
  let event = "hit";
  switch (o.kind) {
    case "lever":
      s.bridge = true;
      s.keeper = p.id;
      break;
    case "lock":
      s.locked = true;
      s.done.push(0, i);
      break;
    case "key":
      s.done.push(i);
      break;
    case "crate":
      s.carried[p.id] = i;
      break;
    case "pad":
      s.done.push(s.carried[p.id], i);
      delete s.carried[p.id];
      break;
    case "mirror":
      s.angles[i] = ((s.angles[i] || 0) + 1) % 4;
      if (s.angles[i] === o.target) s.done.push(i);
      break;
    case "bell":
      if (s.last === p.id) return "alternate";
      if (map.song[s.song] !== i) {
        s.song = 0;
        s.last = null;
        event = "wrong";
      } else {
        s.last = p.id;
        s.song++;
        if (s.song === map.song.length) s.done.push(0, 1, 2);
      }
      break;
    case "fire": {
      if (!s.done.includes(0) || !s.done.includes(2)) return "prepare";
      const other = i === 3 ? 4 : 3;
      s.fires[i] = { id: p.id, until: now + 10000 };
      if (s.fires[other]?.until > now && s.fires[other].id !== p.id)
        s.done.push(3, 4);
      break;
    }
    case "exit":
      s.escaped.push(p.id);
      return "escaped";
  }
  if (!s.open && s.done.length === map.items.length - 1) {
    s.open = true;
    event = "open";
  }
  return event;
}
