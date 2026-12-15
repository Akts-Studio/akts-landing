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
const mirror = (x, z) => thing("mirror", x, z, "Aynayı 45° çevir");
const keyPalette = [
  { color: 0xffd038, name: "Altın" },
  { color: 0xff4d4d, name: "Yakut" },
  { color: 0x3da8ff, name: "Safir" },
  { color: 0x34e87e, name: "Zümrüt" },
];
let keySeq = 0;
const key = (x, z, ci) => {
  const k = keyPalette[(ci ?? keySeq++) % keyPalette.length];
  return thing("key", x, z, `${k.name} anahtarı al`, {
    color: k.color,
    keyName: k.name,
  });
};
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
const colors = [0xff5045, 0x429dff, 0xffcf30, 0x34e87e, 0xc472ff];
const bells = (...coords) => coords.map(([x, z], i) => bell(x, z, colors[i]));
const fire = (x, z) => thing("fire", x, z, "Meşaleyi yak");
const circuit = (...coords) =>
  coords.map(([x, z], i) =>
    thing("node", x, z, "Devreyi değiştir", { color: colors[i] }),
  );
const relay = (...coords) =>
  coords.map(([x, z], i) =>
    thing("relay", x, z, "Bayrağı devral", { color: colors[i % 5] }),
  );
function lookout(name, theme, gaps, final = false) {
  const walls = [[-8, -1.5, 0.65, 23]],
    items = [],
    gates = [];
  gaps.forEach((x, i) => {
    const z = 6 - i * 4;
    walls.push(
      [(-8 + x - 1.6) / 2, z, x + 6.4, 0.7],
      [(13 + x + 1.6) / 2, z, 11.4 - x, 0.7],
    );
    // Fork between the current and next gates. The short return wall
    // alternates sides, leaving a blind alley and one continuous lane.
    if (i) {
      const prev = gaps[i - 1],
        mid = (prev + x) / 2,
        span = Math.abs(prev - x) - 5;
      const end = mid + ((i % 2 ? 1 : -1) * span) / 2;
      walls.push([mid, z + 2, span, 0.45], [end, z + (i % 2 ? 1 : 3), 0.55, 2]);
    }
    gates.push([x, z, 3.2, 0.7]);
    const color = colors[i];
    items.push(
      thing("switch", -10.4, [0, 4, -4, -9][i], "Kapıyı aç", { color }),
      thing("seal", x, z - 1.65, "Mührü etkinleştir", { color }),
    );
  });
  if (final) items.push(fire(-6, -9), fire(10, -9));
  return {
    name,
    theme,
    gates,
    walls,
    items: [...items, exit],
    task:
      "Biri kapı önündeki halkada dursun. Diğeri soldaki rampaya çıkıp aynı renkteki düğmeye bassın." +
      (final ? " Sonra iki meşaleyi birlikte yakın." : ""),
  };
}
export function elevation(map, x, z) {
  return map?.gates && x < -8 ? Math.max(0, Math.min(6, (10 - z) * 1.2)) : 0;
}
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
    task: "Çitlerin arkasında saklanan üç renkli anahtarı kapıya götürün.",
    theme: "woods",
    walls: maze,
    pits: [
      [-6, 9, 1.5],
      [6, 1, 1.5],
    ],
    items: [key(-10, 2), key(10, 8), key(-10, -10), exit],
  },
  {
    name: "Korsan Rıhtımı",
    task: "İki sandığı bakır baskı plakalarına taşıyın.",
    theme: "port",
    walls: [...split, [-6, 7, 1, 5], [6, -6, 1, 5]],
    pits: [
      [0, 6, 1.6],
      [0, -5, 1.6],
    ],
    items: [crate(-10, 8), crate(9, 4), pad(-9, -7), pad(10, -9), exit],
  },
  {
    name: "Ay Tapınağı",
    task: "Fenerden gelen ışığı iki aynadan sektirip sarı kristale ulaştırın.",
    theme: "moon",
    walls: [pillar(-9, 0), pillar(9, 0)],
    light: [-11, 5],
    goal: [9, -6],
    items: [mirror(-3, 5), mirror(-3, -6), exit],
  },
  {
    name: "Çan Kulesi",
    task: "Kapının üzerindeki renk dizisini soldan sağa çalın. Her vuruşta başka biri çanı çalsın.",
    theme: "tower",
    walls: [[-5, 0, 1, 6], [5, 0, 1, 6], pillar(-8, -8), pillar(8, -8)],
    pits: [
      [0, 4, 1.6],
      [-8, -2, 1.5],
      [8, -2, 1.5],
    ],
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
    slip: true,
    task: "Buzda kayarken dönüşleri erken alın. Sandığı buz göllerinin arasından kıyıya taşıyın.",
    walls: [
      [-6, 3, 14, 1],
      [6, -4, 14, 1],
    ],
    pits: [
      [6, 1, 2],
      [-5, -6, 2],
    ],
    items: [crate(-8, 8), pad(9, -9), exit],
  },
  lookout("Kızıl Labirent", "red", [8, -4, 6]),
  {
    name: "Güneş Kalesi",
    theme: "sun",
    task: "Avlunun iki ucuna dağılın. 10 saniye içinde iki farklı kişi ateşleri yaksın.",
    walls: [
      [0, 0, 1, 15],
      [-7, 3, 7, 1],
      [7, -3, 7, 1],
    ],
    items: [fire(-10, -8), fire(10, 8), exit],
  },
  {
    name: "Mercan Koşusu",
    theme: "coral",
    task: "Parlayan mercanı sırayla devralın. Her devir için 12 saniyeniz var.",
    walls: split,
    pits: [
      [0, 5, 1.5],
      [0, -5, 1.5],
    ],
    limit: 12000,
    items: [...relay([-9, 7], [9, -7], [9, 7], [-9, -7]), exit],
  },
  {
    name: "Zümrüt Bahçe",
    theme: "garden",
    task: "Bütün çiçekleri yakın. Her dokunuş iki komşunun ışığını da tersine çevirir.",
    walls: [pillar(0, 0)],
    items: [...circuit([-7, 5], [7, 5], [7, -5], [-7, -5]), exit],
  },
  {
    name: "Fırtına İskelesi",
    theme: "storm",
    wind: 2.2,
    task: "Rüzgâra karşı yürüyün. Biriniz vinci tutarken diğeri karşı kıyıdaki kilide ulaşsın.",
    water: true,
    walls: [
      [-5, -6, 6, 1],
      [5, 6, 6, 1],
    ],
    items: [lever(-7, 6), thing("lock", 9, -7, "Köprüyü sabitle"), exit],
  },
  {
    name: "Kristal Gözlemevi",
    theme: "observatory",
    task: "Işığı sütunların çevresinden dolaştırıp dört aynayla sarı kristale geri yöneltin.",
    walls: [[-1, 0, 5, 3]],
    light: [-12, 7],
    goal: [11, 3],
    items: [mirror(-7, 7), mirror(-7, -7), mirror(6, -7), mirror(6, 3), exit],
  },
  {
    name: "Yankı Vadisi",
    theme: "echo",
    reverse: true,
    task: "Yankıyı tersten çalın. Kapıdaki renkleri sağdan sola, sırayla okuyun.",
    walls: [
      [-5, 0, 1, 9],
      [5, 0, 1, 9],
    ],
    items: [...bells([-9, 1], [0, -6], [9, 1], [0, 6]), exit],
    song: [0, 1, 3, 2, 0, 2],
  },
  {
    name: "Volkan Ağzı",
    theme: "volcano",
    task: "Lav adacıklarını dolaşıp iki ocağı 5 saniye içinde birlikte ateşleyin.",
    walls: [pillar(0, -6)],
    pits: [
      [-6, 3, 3],
      [6, 3, 3],
      [0, -1, 2],
      [-6, -6, 2],
      [6, -6, 2],
    ],
    window: 5000,
    items: [fire(-10, -9), fire(10, -9), exit],
  },
  {
    name: "Buzul Kalesi",
    theme: "glacier",
    slip: true,
    limit: 9500,
    task: "Buz pistinde karşılıklı kayın. Işığı başka birine 9,5 saniyede aktarın.",
    walls: [[0, 0, 12, 2]],
    pits: [
      [-9, 0, 1.4],
      [9, 0, 1.4],
    ],
    items: [...relay([-8, 7], [8, -7], [-8, -7], [8, 7], [0, -4]), exit],
  },
  {
    name: "Gökyüzü Zirvesi",
    theme: "summit",
    wind: 1.7,
    task: "Rüzgârın yönünü izleyin. Sırtın iki ucundaki anahtarları kapıya götürün.",
    walls: [[0, 0, 1, 14]],
    pits: [
      [-7, 3, 3],
      [7, -3, 3],
    ],
    items: [key(-10, -9), key(10, 8), exit],
  },
  {
    name: "Sisli Liman",
    theme: "port",
    task: "Feneri rıhtımdan geri döndürün. Sarı kristal son aynanın solunda.",
    walls: [[0, 0, 3, 5]],
    light: [-11, -8],
    goal: [-9, 6],
    items: [mirror(7, -8), mirror(7, 6), exit],
  },
  {
    name: "Kehribar Avlu",
    theme: "sun",
    line: true,
    task: "Beş taşı da yakın. Taşlar yalnız yanındakileri ve kendilerini değiştirir. Uçlar bağlı değil.",
    walls: [],
    items: [...circuit([-10, 4], [-5, 1], [0, -2], [5, 1], [10, 4]), exit],
  },
  {
    name: "Yıldız Kulesi",
    theme: "moon",
    memory: true,
    task: "Kapıdaki melodiyi ezberleyin. İlk çanda ipuçları söner. Sırayla çalın.",
    walls: [pillar(-5, 0), pillar(5, 0)],
    items: [...bells([-9, 6], [-9, -6], [9, -6], [9, 6]), exit],
    song: [0, 2, 1, 3, 1, 2, 0],
  },
  lookout("Bulut Hisarı", "summit", [-4, 9, -3, 7], true),
];
export const stages = maps.length;
export const spawn = (id) => [(id - 1.5) * 1.25, 11];
export const distance = (pos, obj) =>
  Math.hypot(pos[0] - obj.x, pos[1] - obj.z);
export function initial() {
  return {
    done: [],
    falls: {},
    lit: [],
    gate: -1,
    pickedKeys: [],
    carried: {},
    cratePos: {},
    inv: {},
    angles: {},
    bridge: false,
    locked: false,
    song: 0,
    last: null,
    fires: {},
    escaped: [],
    open: false,
    lost: null,
  };
}
export function inVoid(x, z) {
  return Math.abs(x) > 13.05 || Math.abs(z) > 13.05;
}
export function inWater(level, state, x, z) {
  const map = maps[level];
  if (!map) return false;
  if (inVoid(x, z)) return true;
  // Exact match with walkable() edges so there is ZERO invisible barrier before water/pits!
  if (map.water && Math.abs(z) < 2 && (!state.bridge || Math.abs(x) > 1.85))
    return true;
  if (map.pits?.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r - 0.04))
    return true;
  return false;
}
export function walkable(level, state, x, z) {
  if (Math.abs(x) > 12.6 || Math.abs(z) > 12.6) return false;
  const map = maps[level];
  if (inWater(level, state, x, z)) return false;
  if (
    map.gates?.some(
      ([cx, cz, w, d], i) =>
        state.gate !== i &&
        !state.done.includes(i * 2 + 1) &&
        Math.abs(x - cx) < w / 2 + 0.31 &&
        Math.abs(z - cz) < d / 2 + 0.31,
    )
  )
    return false;
  return !map.walls.some(
    ([cx, cz, w, d]) =>
      Math.abs(x - cx) < w / 2 + 0.31 && Math.abs(z - cz) < d / 2 + 0.31,
  );
}
export function itemPos(s, o, i) {
  if (o.kind === "crate" && s?.cratePos?.[i]) {
    return { x: s.cratePos[i][0], z: s.cratePos[i][1] };
  }
  return o;
}
export function canReach(level, state, pos, o, i = -1) {
  const target = i >= 0 ? itemPos(state, o, i) : o;
  if (
    Math.hypot(
      distance(pos, target),
      elevation(maps[level], ...pos) -
        elevation(maps[level], target.x, target.z),
    ) > 2.65
  )
    return false;
  for (let k = 1; k < 9; k++)
    if (
      !walkable(
        level,
        state,
        pos[0] + ((target.x - pos[0]) * k) / 9,
        pos[1] + ((target.z - pos[1]) * k) / 9,
      )
    )
      return false;
  return true;
}
export function usable(s, o, i, id) {
  if (o.kind === "exit") {
    if (s.inv?.[id]?.length) return true; // Bring keys to unlock colored padlocks on the gate!
    return s.open && !s.escaped.includes(id);
  }
  if (s.done.includes(i)) return false;
  if (o.kind === "key" && s.pickedKeys?.includes(i)) return false;
  if (o.kind === "crate")
    return (
      !s.falls[i] &&
      s.carried[id] == null &&
      !Object.values(s.carried).includes(i)
    );
  if (o.kind === "pad") return false;
  if (o.kind === "switch") return s.gate === -1 && i === s.done.length;
  if (o.kind === "seal") return s.gate === (i - 1) / 2 && id !== s.operator;
  if (o.kind === "relay") return i === s.song;
  if (o.kind === "lever") return !s.locked;
  if (o.kind === "lock") return s.bridge;
  return true;
}
export function updateBridge(level, s, players) {
  if (!maps[level]?.water || s.locked || !s.bridge) return false;
  const leverObj = maps[level].items.find((x) => x.kind === "lever");
  if (!leverObj) return false;
  const keeper = players.find((p) => p.id === s.keeper);
  if (keeper && distance(keeper.pos, leverObj) < 2.7) return false;
  s.bridge = false;
  return true;
}
export function returnPlayerItems(s, playerId) {
  // Return any carried crate back to its original spawn
  const ci = s.carried[playerId];
  if (ci != null) {
    delete s.carried[playerId];
    delete s.cratePos[ci];
  }
  // Return any undelivered keys in this player's inventory back to the map!
  const inv = s.inv?.[playerId];
  if (inv?.length) {
    for (const entry of inv) {
      if (entry.startsWith("key:")) {
        const ki = Number(entry.slice(4));
        s.pickedKeys = (s.pickedKeys || []).filter((x) => x !== ki);
      }
    }
    s.inv[playerId] = [];
  }
}
export function deliverKeys(level, s, playerId) {
  const inv = s.inv?.[playerId];
  if (!inv?.length) return null;
  const map = maps[level];
  let unlocked = false;
  for (const entry of inv) {
    if (entry.startsWith("key:")) {
      const ki = Number(entry.slice(4));
      if (!s.done.includes(ki)) {
        s.done.push(ki);
        unlocked = true;
      }
    }
  }
  s.inv[playerId] = [];
  if (!unlocked) return null;
  if (!s.open && s.done.length === map.items.length - 1) {
    s.open = true;
    return "open";
  }
  return "unlock";
}
// All optics are horizontal at the lamp centre. Each mirror is a finite segment.
export function mirrorAngle(map, angles, i) {
  return (
    ((angles[i] ?? (i === 0 ? (map.theme === "port" ? 1 : 3) : 0)) * Math.PI) /
    4
  );
}
export function trace(map, angles) {
  let [x, z] = map.light,
    dx = 1,
    dz = 0;
  const path = [[x, z]],
    hits = [];
  for (let bounce = 0; bounce < 12; bounce++) {
    let dist = 30,
      hit = -1,
      normal;
    function plane(cx, cz, nx, nz, r, i) {
      const dot = dx * nx + dz * nz;
      if (Math.abs(dot) < 1e-6) return;
      const t = ((cx - x) * nx + (cz - z) * nz) / dot;
      if (
        t <= 0.001 ||
        t >= dist ||
        Math.abs((x + dx * t - cx) * nz - (z + dz * t - cz) * nx) > r
      )
        return;
      dist = t;
      hit = i;
      normal = [nx, nz];
    }
    for (const [cx, cz, w, d] of [...map.walls, [0, 0, 26, 26]]) {
      for (const sign of [-1, 1]) {
        plane(cx + (w / 2) * sign, cz, 1, 0, d / 2, -1);
        plane(cx, cz + (d / 2) * sign, 0, 1, w / 2, -1);
      }
    }
    map.items.forEach((o, i) => {
      if (o.kind !== "mirror") return;
      const a = mirrorAngle(map, angles, i);
      plane(o.x, o.z, Math.sin(a), Math.cos(a), 0.85, i);
    });
    const [gx, gz] = map.goal;
    plane(gx, gz, dx, dz, 0.45, -2);
    x += dx * dist;
    z += dz * dist;
    path.push([x, z]);
    if (hit < 0)
      return {
        path,
        hits,
        solved: hit === -2 && hits.length === map.items.length - 1,
      };
    if (!hits.includes(hit)) hits.push(hit);
    const [nx, nz] = normal,
      k = 2 * (dx * nx + dz * nz);
    dx -= k * nx;
    dz -= k * nz;
  }
  return { path, hits, solved: false };
}
export function dropCrate(level, s, p, dest, height = 0.8, now = Date.now()) {
  const i = s.carried[p.id];
  if (i == null) return null;
  const [x, z] = dest || p.pos;
  if (!canReach(level, s, p.pos, { x, z }) || !walkable(level, s, x, z))
    return null;
  const y = Number.isFinite(height) ? Math.max(0, Math.min(3, height)) : 0.8;
  delete s.carried[p.id];
  s.cratePos[i] = [x, z];
  s.falls[i] = { y, at: now, end: now + 1000 * Math.sqrt((2 * y) / 9.81) };
  return "drop";
}
export function settle(level, s, now = Date.now()) {
  const map = maps[level];
  let changed = false;
  for (const [idx, f] of Object.entries(s.falls)) {
    if (now < f.end) continue;
    changed = true;
    delete s.falls[idx];
    const [x, z] = s.cratePos[idx];
    const j = map.items.findIndex(
      (o, k) =>
        o.kind === "pad" && !s.done.includes(k) && distance([x, z], o) <= 1.05,
    );
    if (j >= 0) s.done.push(Number(idx), j);
  }
  if (!changed) return null;
  if (s.done.length === map.items.length - 1) {
    s.open = true;
    return "open";
  }
  return "land";
}
export function interact(level, s, p, i, now = Date.now()) {
  const map = maps[level],
    o = map.items[i];
  if (!o || !usable(s, o, i, p.id) || !canReach(level, s, p.pos, o, i))
    return null;
  const addDone = (idx) => {
    if (idx >= 0 && !s.done.includes(idx)) s.done.push(idx);
  };
  let event = "hit";
  switch (o.kind) {
    case "lever":
      s.bridge = true;
      s.keeper = p.id;
      break;
    case "lock":
      s.locked = true;
      addDone(map.items.findIndex((x) => x.kind === "lever"));
      addDone(i);
      break;
    case "key":
      if (!s.pickedKeys) s.pickedKeys = [];
      if (!s.pickedKeys.includes(i)) s.pickedKeys.push(i);
      if (!s.inv[p.id]) s.inv[p.id] = [];
      if (!s.inv[p.id].includes("key:" + i)) s.inv[p.id].push("key:" + i);
      break;
    case "crate":
      s.carried[p.id] = i;
      break;
    case "pad":
      return null; // Only contact after a fall activates a pad.
    case "switch":
      if (s.gate !== -1 || i !== s.done.length) return null;
      s.gate = i / 2;
      s.operator = p.id;
      break;
    case "seal":
      if (
        s.gate !== (i - 1) / 2 ||
        p.id === s.operator ||
        p.pos[1] >= map.gates[s.gate][1] - 0.65
      )
        return null;
      addDone(i - 1);
      addDone(i);
      s.gate = -1;
      break;
    case "relay":
      if (s.until && now > s.until) {
        s.song = 0;
        s.last = null;
      }
      if (s.song !== i) {
        if (!s.song) {
          s.until = 0;
          return "wrong";
        }
        return null;
      }
      if (s.last === p.id) return "alternate";
      s.last = p.id;
      s.song++;
      s.until = now + map.limit;
      if (s.song === map.items.length - 1)
        for (let k = 0; k < s.song; k++) addDone(k);
      break;
    case "node": {
      const n = map.items.length - 1;
      for (let k = i - 1; k <= i + 1; k++) {
        if (map.line && (k < 0 || k >= n)) continue;
        const j = (k + n) % n;
        s.lit[j] = !s.lit[j];
      }
      if (s.lit.filter(Boolean).length === n)
        for (let k = 0; k < n; k++) addDone(k);
      break;
    }
    case "mirror":
      s.angles[i] =
        (Math.round((mirrorAngle(map, s.angles, i) * 4) / Math.PI) + 1) % 4;
      if (trace(map, s.angles).solved)
        map.items.forEach((m, j) => {
          if (m.kind === "mirror") addDone(j);
        });
      break;
    case "bell":
      if (s.last === p.id) return "alternate";
      if (map.song[map.reverse ? map.song.length - 1 - s.song : s.song] !== i) {
        s.song = 0;
        s.last = null;
        event = "wrong";
      } else {
        s.last = p.id;
        s.song++;
        if (s.song === map.song.length)
          map.items.forEach((x, idx) => {
            if (x.kind === "bell") addDone(idx);
          });
      }
      break;
    case "fire": {
      const prereqMissing = map.items.some(
        (x, idx) =>
          x.kind !== "fire" &&
          x.kind !== "exit" &&
          !s.done.includes(idx) &&
          !(x.kind === "key" && s.pickedKeys?.includes(idx)),
      );
      if (prereqMissing) return "prepare";
      const fires = map.items
        .map((x, idx) => (x.kind === "fire" ? idx : -1))
        .filter((idx) => idx >= 0);
      const other = fires.find((idx) => idx !== i);
      s.fires[i] = { id: p.id, until: now + (map.window || 10000) };
      if (
        other != null &&
        s.fires[other]?.until > now &&
        s.fires[other].id !== p.id
      )
        fires.forEach(addDone);
      break;
    }
    case "exit": {
      const uEv = deliverKeys(level, s, p.id);
      if (uEv) return uEv;
      if (!s.open) return null;
      if (!s.escaped.includes(p.id)) s.escaped.push(p.id);
      return "escaped";
    }
  }
  if (!s.open && s.done.length === map.items.length - 1) {
    s.open = true;
    event = "open";
  }
  return event;
}
