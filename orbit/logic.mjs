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
    pits: [[-6, 9, 1.5], [6, 1, 1.5]],
    items: [key(-10, 2), key(10, 8), key(-10, -10), exit],
  },
  {
    name: "Korsan Rıhtımı",
    task: "İki sandığı bakır baskı plakalarına taşıyın.",
    theme: "port",
    walls: [...split, [-6, 7, 1, 5], [6, -6, 1, 5]],
    pits: [[0, 6, 1.6], [0, -5, 1.6]],
    items: [crate(-10, 8), crate(9, 4), pad(-9, -7), pad(10, -9), exit],
  },
  {
    name: "Ay Tapınağı",
    task: "Aynaları çevirin. Her ışın kendi altın kristaline değmeli.",
    theme: "moon",
    walls: [pillar(-8, 0), pillar(8, 0), pillar(-4, -8), pillar(4, -8)],
    pits: [[0, 4, 1.65], [-6, -2, 1.5], [6, -2, 1.5]],
    items: [mirror(-6, 6, 1), mirror(6, 6, 3), mirror(0, -4, 2), exit],
  },
  {
    name: "Çan Kulesi",
    task: "Kapının üzerindeki renk dizisini soldan sağa çalın. Her vuruşta başka biri çanı çalsın.",
    theme: "tower",
    walls: [[-5, 0, 1, 6], [5, 0, 1, 6], pillar(-8, -8), pillar(8, -8)],
    pits: [[0, 4, 1.6], [-8, -2, 1.5], [8, -2, 1.5]],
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
    pits: [[6, 9, 1.5], [-6, 1, 1.5]],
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
    pits: [[0, 5, 1.6], [0, -1, 1.5]],
    items: [
      key(-10, 9),
      crate(9, 7),
      pad(0, -5),
      thing("fire", -8, -8, "Meşaleyi yak"),
      thing("fire", 8, -8, "Meşaleyi yak"),
      exit,
    ],
  },
  {
    name: "Mercan Geçidi",
    theme: "coral",
    water: true,
    task: "Köprü kolunu çekip karşıyı sabitleyin ve iki mercan anahtarını toplayın.",
    walls: [[-8, 6, 4, 1], [8, 6, 4, 1], pillar(-5, -6), pillar(5, -6)],
    items: [
      lever(-5, 5),
      thing("lock", 5, -5, "Köprüyü sabitle"),
      key(-10, -9),
      key(10, -9),
      exit,
    ],
  },
  {
    name: "Zümrüt Bahçe",
    theme: "garden",
    task: "Çitlerin arasındaki dört anahtarı toplayın ve bahçe aynasını kristale çevirin.",
    walls: [
      [-6, 6, 1, 6],
      [6, 6, 1, 6],
      [-6, -5, 6, 1],
      [6, -5, 6, 1],
      pillar(0, 2),
    ],
    pits: [[-3, 6, 1.5], [3, 6, 1.5]],
    items: [
      key(-10, 8),
      key(10, 8),
      key(-10, -9),
      key(10, -9),
      mirror(0, -1, 2),
      exit,
    ],
  },
  {
    name: "Fırtına İskelesi",
    theme: "storm",
    water: true,
    task: "Köprüyü açıp sabitleyin, ardından iki fırtına sandığını karşı plakalara taşıyın.",
    walls: [[-8, -7, 1, 5], [8, -7, 1, 5], pillar(-7, 7), pillar(7, 7)],
    items: [
      lever(-4, 6),
      thing("lock", 4, -5, "Köprüyü sabitle"),
      crate(-10, 8),
      crate(10, 8),
      pad(-10, -9),
      pad(10, -9),
      exit,
    ],
  },
  {
    name: "Kristal Gözlemevi",
    theme: "observatory",
    task: "Dört gözlemevi aynasını hizalayarak altın kristalleri uyandırın.",
    walls: [
      [-5, 0, 1, 7],
      [5, 0, 1, 7],
      pillar(0, 5),
      pillar(0, -5),
    ],
    pits: [[0, 0, 1.7], [-9, 0, 1.5], [9, 0, 1.5]],
    items: [
      mirror(-9, 6, 1),
      mirror(9, 6, 3),
      mirror(-9, -6, 2),
      mirror(9, -6, 1),
      exit,
    ],
  },
  {
    name: "Yankı Vadisi",
    theme: "echo",
    task: "İki anahtarı bulun ve kapıdaki altı notalık çan dizisini sırayla çalın.",
    walls: [[-7, 2, 6, 1], [7, 2, 6, 1], pillar(-6, -7), pillar(6, -7)],
    pits: [[0, 5, 1.6], [-6, -2, 1.5], [6, -2, 1.5]],
    items: [
      bell(-9, 7, 0xff5858),
      bell(0, -4, 0xffce36),
      bell(9, 7, 0x429dff),
      key(-10, -9),
      key(10, -9),
      exit,
    ],
    song: [0, 1, 2, 0, 2, 1],
  },
  {
    name: "Volkan Köprüsü",
    theme: "volcano",
    water: true,
    task: "Köprüyü açıp sabitleyin ve karşıdaki iki volkan meşalesini aynı anda yakın.",
    walls: [
      [-7, 6, 1, 5],
      [7, 6, 1, 5],
      [-5, -6, 4, 1],
      [5, -6, 4, 1],
    ],
    items: [
      lever(4, 5),
      thing("lock", -4, -4, "Köprüyü sabitle"),
      thing("fire", -9, -9, "Meşaleyi yak"),
      thing("fire", 9, -9, "Meşaleyi yak"),
      exit,
    ],
  },
  {
    name: "Buzul Kalesi",
    theme: "glacier",
    task: "İki sandığı buz plakalara yerleştirin ve iki aynayı kristallere doğrultun.",
    walls: [...split, [-6, -7, 1, 5], [6, -7, 1, 5]],
    pits: [[0, 5, 1.6], [0, -5, 1.6]],
    items: [
      crate(-10, 8),
      crate(10, 8),
      pad(-9, -9),
      pad(9, -9),
      mirror(-4, 6, 1),
      mirror(4, -5, 3),
      exit,
    ],
  },
  {
    name: "Gökyüzü Zirvesi",
    theme: "summit",
    water: true,
    task: "Köprüyü sabitleyin, anahtarı alın, aynayı hizalayın ve zirve meşalelerini birlikte yakın.",
    walls: [
      [-8, 6, 4, 1],
      [8, 6, 4, 1],
      pillar(-6, -6),
      pillar(6, -6),
    ],
    items: [
      lever(-5, 5),
      thing("lock", 5, -4, "Köprüyü sabitle"),
      key(-10, 9),
      mirror(0, -6, 2),
      thing("fire", -9, -9, "Meşaleyi yak"),
      thing("fire", 9, -9, "Meşaleyi yak"),
      exit,
    ],
  },
  {
    name: "Sisli Liman",
    theme: "port",
    water: true,
    task: "Liman vincini çekip köprüyü sabitleyin, sandığı karşıya geçirin ve iki aynayı hizalayın.",
    walls: [[-9, 6, 4, 1], [9, 6, 4, 1], [-7, -6, 1, 5], [7, -6, 1, 5]],
    items: [
      lever(-4, 5),
      thing("lock", 4, -5, "Köprüyü sabitle"),
      crate(9, 9),
      pad(-10, -9),
      mirror(10, -8, 2),
      exit,
    ],
  },
  {
    name: "Kehribar Avlu",
    theme: "sun",
    task: "Üç sandığı bakır plakalara yerleştirin ve iki altın anahtarı toplayın.",
    walls: [
      [-6, 0, 1, 8],
      [6, 0, 1, 8],
      pillar(0, 4.5),
      pillar(0, -6),
    ],
    pits: [[-3, 1, 1.5], [3, 1, 1.5]],
    items: [
      crate(-10, 9),
      crate(0, 7.5),
      crate(10, 9),
      pad(-10, -9),
      pad(0, -9),
      pad(10, -9),
      key(-9, 0),
      key(9, 0),
      exit,
    ],
  },
  {
    name: "Yıldız Kulesi",
    theme: "moon",
    task: "Üç aynayı hizalayın ve kapıdaki beş notalık çan melodisini sırayla çalın.",
    walls: [[-5, 2, 1, 6], [5, 2, 1, 6], pillar(-8, -7), pillar(8, -7)],
    pits: [[0, 1, 1.6], [-9, 2, 1.5], [9, 2, 1.5]],
    items: [
      bell(-9, 6, 0xff5858),
      bell(0, -4, 0xffce36),
      bell(9, 6, 0x429dff),
      mirror(-9, -2, 1),
      mirror(9, -2, 3),
      mirror(0, 6, 2),
      exit,
    ],
    song: [2, 1, 0, 1, 2],
  },
  {
    name: "Bulut Hisarı",
    theme: "summit",
    water: true,
    task: "Büyük final: köprüyü sabitleyin, iki sandığı yerleştirin, anahtarı alın ve iki meşaleyi birlikte yakın.",
    walls: [
      [-7, 6, 5, 1],
      [7, 6, 5, 1],
      [-6, -5, 1, 5],
      [6, -5, 1, 5],
    ],
    items: [
      lever(-4, 5),
      thing("lock", 4, -4, "Köprüyü sabitle"),
      crate(-10, 9),
      crate(10, 9),
      pad(-9, -8),
      pad(9, -8),
      key(0, 6),
      thing("fire", -3, -9, "Meşaleyi yak"),
      thing("fire", 3, -9, "Meşaleyi yak"),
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
  if (map.water && Math.abs(z) < 2.28 && (!state.bridge || Math.abs(x) > 1.62))
    return true;
  if (map.pits?.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r + 0.16))
    return true;
  return false;
}
export function walkable(level, state, x, z) {
  if (Math.abs(x) > 12.6 || Math.abs(z) > 12.6) return false;
  const map = maps[level];
  if (map.water && Math.abs(z) < 2.25 && (!state.bridge || Math.abs(x) > 1.63))
    return false;
  if (map.pits?.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r + 0.15))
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
  if (distance(pos, target) > 2.65) return false;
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
    return s.carried[id] == null && !Object.values(s.carried).includes(i);
  if (o.kind === "pad") return s.carried[id] != null;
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
export function dropCrate(level, s, p, dest) {
  const ci = s.carried[p.id];
  if (ci == null) return null;
  const map = maps[level];
  const [dx, dz] = dest || p.pos;
  // Check if dropped onto/near an open copper pad -> snap onto pad!
  const padIdx = map.items.findIndex(
    (o, idx) =>
      o.kind === "pad" &&
      !s.done.includes(idx) &&
      Math.hypot(dx - o.x, dz - o.z) < 2.25,
  );
  delete s.carried[p.id];
  if (padIdx >= 0) {
    if (!s.done.includes(ci)) s.done.push(ci);
    if (!s.done.includes(padIdx)) s.done.push(padIdx);
    delete s.cratePos[ci];
    if (!s.open && s.done.length === map.items.length - 1) {
      s.open = true;
      return "open";
    }
    return "hit";
  }
  // Drop onto walkable ground (fallback to player pos if dest is blocked)
  const fx = walkable(level, s, dx, dz) ? dx : p.pos[0];
  const fz = walkable(level, s, dx, dz) ? dz : p.pos[1];
  s.cratePos[ci] = [+fx.toFixed(2), +fz.toFixed(2)];
  return "drop";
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
      delete s.cratePos[i];
      break;
    case "pad":
      addDone(s.carried[p.id]);
      addDone(i);
      delete s.cratePos[s.carried[p.id]];
      delete s.carried[p.id];
      break;
    case "mirror":
      s.angles[i] = ((s.angles[i] || 0) + 1) % 4;
      if (s.angles[i] === o.target) addDone(i);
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
      s.fires[i] = { id: p.id, until: now + 10000 };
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
