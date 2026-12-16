import { flight } from "./flight.mjs";
import { loom } from "./loom.mjs";
import { migration } from "./migration.mjs";
// Puzzle definitions are shared by the relay and all rendering clients.
const chapters = [
  [
    "İkiz Koruluk",
    "woods",
    "pairs",
    "Kapalı taşları sırayla açıp aynı simgeleri eşleştirin.",
    [
      [-4, 0, 1, 8],
      [4, 0, 1, 8],
    ],
  ],
  [
    "Sarkaç Bahçesi",
    "garden",
    "pendulum",
    "En küçük ve en büyük sayılar arasında gidip gelin. Her turda içe doğru ilerleyin.",
    [[0, 0, 10, 1]],
  ],
  [
    "Gece Nöbeti",
    "moon",
    "escort",
    "Işık sahibini değiştirir. Parlayan işaretteki emaneti bir sonraki işarete götürün.",
    [],
  ],
  [
    "Kutup Pusulası",
    "glacier",
    "compass",
    "Buz üzerinde kayarak bütün okları geçide doğru çevirin.",
    [[0, 0, 2, 6]],
  ],
  [
    "Gümüş Terazi",
    "tower",
    "sum",
    "İki farklı oyuncu, toplamı hedefe eşit iki taş seçsin.",
    [
      [-3, 3, 5, 1],
      [3, -3, 5, 1],
    ],
  ],
  [
    "Gelgit Bahçesi",
    "coral",
    "tide",
    "Yalnız halka yükselip turkuaz olduğunda dokunun. Erken dokunursanız son ışık söner.",
    [],
    [[0, 0, 3.5]],
  ],
  [
    "Kül Tacı",
    "volcano",
    "crown",
    "Taç parçalarını en yüksekten en düşüğe sırayla etkinleştirin.",
    [],
    [
      [-5, 1, 1.65],
      [5, 1, 1.65],
    ],
  ],
  [
    "Kurmalı Liman",
    "port",
    "gears",
    "Bir çarkı çevirince sonraki de döner. Soldan sağa bütün okları geçide çevirin.",
    [[0, -4, 7, 1]],
  ],
  [
    "Fırtına Kuryesi",
    "storm",
    "delivery",
    "Biriniz feneri alsın. Rüzgârda ışığı aynı simgeli iskeleye o kişi götürsün.",
    [[0, 0, 1, 9]],
  ],
  [
    "Kör Haritacı",
    "echo",
    "secret",
    "Yalnız okuyucu sıradaki simgeyi görür. Diğerleri onun tarif ettiği taşı seçsin.",
    [
      [-3, 0, 1, 8],
      [3, 0, 1, 8],
    ],
  ],
  [
    "Gök Saati",
    "summit",
    "clock",
    "Herkes bir yıldızın yanında beklesin. Ayrı yıldızları birlikte yakın. Sonra kalanları tamamlayın.",
    [],
    [[0, 0, 2.6]],
  ],
  [
    "Tutulma Tahtı",
    "observatory",
    "eclipse",
    "Güneş ve ay taraflarını dönüşümlü çağırın. Her mührün ardından tacın çekirdeğini söndürün.",
    [],
  ],
  [
    "Fener Tersanesi",
    "port",
    "crane",
    "Soldaki rampada yürüyerek vinci hizalayın. Aşağıdaki arkadaşınız ışıklı feneri serbest bıraksın.",
    [[-8, -1.5, 0.65, 23]],
  ],
  [
    "Balina Göçü",
    "coral",
    "migration",
    "Herkes bir halkaya girsin. Yavru balinayla birlikte yürüyün. Boş halka kalırsa balina bekler.",
    [],
  ],
  [
    "Yıldız Örgüsü",
    "observatory",
    "loom",
    "Aranızdaki ışığı aynı renkteki yıldızdan geçirin. Bütün çizgiler yeşil olunca bir saniye durun.",
    [],
  ],
  [
    "Poyraz Postası",
    "wind",
    "flight",
    "Birer raya geçin. Turuncu dümen, mavi irtifa. Hava gemisini halkadan geçirin.",
    [],
  ],
];
const palette = [0xff7459, 0x61c9ff, 0xffda45, 0x5adc92, 0xbc8bff, 0xff78b5];
export const newIslands = chapters.map(
  ([name, theme, trial, task, walls, pits]) => ({
    name,
    theme,
    trial,
    task,
    walls,
    pits,
    items: [],
  }),
);
export function expedition(base, size, exit) {
  const m = { ...base, items: [] },
    k = m.trial;
  if (k === "flight") return flight(base, size, exit);
  if (k === "loom") return loom(base, size, exit);
  if (k === "migration") return migration(base, size, exit);
  if (k === "crane") {
    const count = size + 1;
    m.route = Array.from({ length: count }, (_, i) =>
      i % 2 ? count - 1 - (i - 1) / 2 : i / 2,
    );
    m.rings = [];
    for (let j = 0; j < count; j++) {
      const z = 3 - (12 * j) / (count - 1);
      m.items.push({
        kind: "rune",
        x: 4,
        z,
        value: j + 1,
        color: palette[j],
        label: "Feneri uçur",
      });
      m.rings[j] = [
        [-2, z],
        [9, z],
      ].slice(0, size - 2);
    }
    m.support = m.rings[0];
    m.items.push(exit);
    return m;
  }
  const pairs = ["pairs", "sum", "delivery"].includes(k);
  const n = pairs ? size * 2 : size + 2;
  m.slip = k === "compass";
  m.wind = k === "delivery" ? 1.7 + size * 0.25 : 0;
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * (i + 0.5)) / n;
    let x = 9 * Math.sin(a),
      z = 9 * Math.cos(a);
    if (k === "gears") {
      x = ((i - (n - 1) / 2) * 20) / (n - 1);
      z = 2 + Math.abs(x) * 0.38;
    }
    if (k === "delivery") {
      x = i < size ? -9 : 9;
      z = 8 - (16 * (i % size)) / (size - 1);
    }
    const value =
      k === "pairs" || k === "delivery"
        ? (i < size ? i : n - 1 - i) + 1
        : i + 1;
    m.items.push({
      x,
      z,
      kind: "rune",
      value,
      color: palette[(value - 1) % 6],
      label: ["compass", "gears"].includes(k) ? "Çevir" : "Mühre dokun",
    });
  }
  m.route = order;
  if (k === "secret" || k === "escort")
    m.route = [
      ...order.filter((i) => i % 2 === 0),
      ...order.filter((i) => i % 2).reverse(),
    ];
  if (k === "crown") m.route = order.reverse();
  if (k === "pendulum" || k === "eclipse")
    m.route = order.map((i) => (i % 2 ? n - 1 - Math.floor(i / 2) : i / 2));
  if (k === "sum") m.task = "Hedef " + (n + 1) + ". " + m.task;
  m.items.push(exit);
  return m;
}
export const dial = (s, i) => s.angles[i] ?? 1 + (i % 3);
export const highTide = (i, t) => (Math.floor(t / 1600) + i) % 3 === 0;
export function trialHint(m, s, id) {
  const k = m.trial,
    idx = m.route[s.done.length];
  if (needsDuel(m, s))
    return "Kalkan çözüldü. Sonraki mühür için çekirdeğe yaklaş.";
  if (k === "flight")
    return s.alignAt != null
      ? "Rotayı koruyun!"
      : s.size > 2
        ? "Turuncu yön, mavi yükseklik. Ön raylarda rüzgârı dengeleyin."
        : m.task;
  if (k === "loom" && s.alignAt != null)
    return "Çizgiler hizalandı. Kıpırdamayın!";
  if (k === "crane")
    return `Üst katta ${idx + 1} noktalı halkaya girin. ${s.size > 2 ? "Beyaz halkaları doldurun. " : ""}Altta aynı feneri uçurun.`;
  if (k === "secret")
    return id === s.reader
      ? "Arkadaşına söyle · " + (idx + 1) + " noktalı taşı bulsun."
      : "Okuyucunun tarif ettiği taşı bul.";
  if (k === "escort")
    return s.last === id
      ? "Sıradaki işareti arkadaşın devralsın."
      : "Işığı izleyip emaneti devral.";
  if (k === "delivery" && s.choice != null)
    return id === s.last
      ? "Karşıdaki " + m.items[s.choice].value + " noktalı iskeleye git."
      : "Arkadaşının teslimatını bekle.";
  if (k === "clock") return "Farklı yıldızları 5 saniye içinde birlikte yakın.";
  return m.task;
}
export function needsDuel(m, s) {
  return (
    m.foe?.boss &&
    s.foe?.hp > 0 &&
    s.done.length > 0 &&
    s.foe.hp > barrier(m, s)
  );
}
export function rune(m, s, id, i, now) {
  if (needsDuel(m, s)) return "duel";
  const k = m.trial,
    n = m.items.length - 1;
  const mark = (j) => {
    if (!s.done.includes(j)) s.done.push(j);
  };
  if (k === "crane") {
    if (m.route[s.done.length] !== i) return "miss";
    mark(i);
    s.launched ??= {};
    s.launched[i] = now;
  } else if (k === "compass" || k === "gears") {
    s.angles[i] = (dial(s, i) + 1) % 4;
    if (k === "gears" && i + 1 < n) s.angles[i + 1] = (dial(s, i + 1) + 1) % 4;
    if (m.route.every((j) => !dial(s, j))) m.route.forEach(mark);
  } else if (k === "tide") {
    if (!highTide(i, now)) {
      s.done.pop();
      return "miss";
    }
    mark(i);
  } else if (k === "clock") {
    for (const key of Object.keys(s.fires))
      if (s.fires[key].until < now || s.fires[key].id === id)
        delete s.fires[key];
    s.fires[i] = { id, until: now + 5000 };
    if (Object.keys(s.fires).length >= Math.min(s.size, n - s.done.length)) {
      Object.keys(s.fires).forEach((j) => mark(+j));
      s.fires = {};
    }
  } else if (["pairs", "sum", "delivery"].includes(k)) {
    if (s.choice == null) {
      if (k === "delivery" && i >= s.size) return "source";
      s.choice = i;
      s.last = id;
    } else {
      if (i === s.choice) return null;
      if (k === "delivery" ? s.last !== id : s.last === id) return "alternate";
      const j = s.choice;
      s.choice = null;
      s.last = null;
      if (i + j !== n - 1) {
        s.reveal = [i, j];
        s.hideAt = now + 1400;
        return "miss";
      }
      mark(i);
      mark(j);
    }
  } else {
    if (k === "secret" ? id === s.reader : s.last === id) return "alternate";
    if (i !== m.route[s.done.length]) return "miss";
    mark(i);
    s.last = id;
  }
  return "hit";
}

// A floating clockwork guardian. Its position and pulse telegraph use the same clock everywhere.
export const foes = {
  7: { name: "Gün Bekçisi", x: 4, z: 0 },
  18: { name: "Yıldız Kuzgunu", x: 0, z: 0 },
  22: { name: "Ay Gözcüsü", x: 0, z: 0 },
  26: { name: "Köz Hükümdarı", boss: true, x: 0, z: 0 },
  31: { name: "Tutulma Hanı", boss: true, x: 0, z: 0 },
};
export function startFoe(map, s, now) {
  if (!map?.foe) return;
  const max = (map.foe.boss ? 4 : 2) + s.size;
  s.foe = {
    max,
    hp: max,
    born: now,
    next: now + 6800,
    round: 0,
    targets: [],
    hit: 0,
  };
}
export function locationOf(map, f, now) {
  const t = (now - f.born) * 0.001;
  return [
    map.foe.x + Math.sin(t * 0.65) * (map.foe.boss ? 1.35 : 0.95),
    1.36 + Math.sin(t * 2.4) * 0.11,
    map.foe.z + 0.75 * Math.sin(t * 1.1),
  ];
}
export function barrier(m, s) {
  if (!s.foe) return 0;
  const progress =
    s.done.length === m.items.length - 1
      ? 1
      : m.song
        ? s.song / m.song.length
        : s.done.length / (m.items.length - 1);
  return Math.ceil(s.foe.max * (1 - progress) * (m.foe.boss ? 0.72 : 0.48));
}
export function ward(s, p, now) {
  const f = s.foe;
  if (!f?.hp || s.lost || !f.targets.length || now >= f.next) return null;
  f.wards ??= {};
  if (f.wards[p.id] === f.round) return null;
  f.wards[p.id] = f.round;
  return "ward";
}
export function strike(m, s, p, point, now, star = false) {
  const f = s.foe;
  if (
    !f?.hp ||
    s.lost ||
    s.open ||
    !Array.isArray(point) ||
    point.length !== 3 ||
    !point.every(Number.isFinite)
  )
    return null;
  const [x, y, z] = locationOf(m, f, now);
  if (
    Math.hypot(point[0] - p.pos[0], point[2] - p.pos[1]) > (star ? 12 : 2.55) ||
    Math.hypot(point[0] - x, point[1] - y, point[2] - z) > 1.05 ||
    now - f.hit < 360 ||
    now - (f.cool?.[p.id] || 0) < 700 ||
    now - (f.stars?.[p.id] || 0) < 1450
  )
    return null;
  if (f.hp <= barrier(m, s)) return "shield";
  if (star) {
    f.stars ??= {};
    f.stars[p.id] = now;
    f.shot = {
      from: [p.pos[0], 1.35, p.pos[1]],
      to: [x, y, z],
      at: now,
      actor: p.id,
    };
  }
  f.cool ??= {};
  f.cool[p.id] = now;
  f.hit = now;
  f.actor = p.id;
  f.hp--;
  if (!f.hp && s.done.length === m.items.length - 1) {
    s.open = true;
    f.targets = [];
    return "open";
  }
  return "impact";
}
export function pulse(m, s, team, now) {
  const f = s.foe;
  if (!f?.hp || s.lost || team.length < 2 || now < f.next) return;
  const fierce = m.foe.boss && f.hp <= Math.ceil(f.max / 2);
  if (!f.targets.length) {
    const count = m.foe.boss ? Math.min(team.length, fierce ? 3 : 2) : 1;
    f.targets = Array.from({ length: count }, (_, k) => [
      ...team[(f.round + k) % team.length].pos,
    ]);
    const stripes = m.trial === "eclipse" || m.theme === "sun";
    f.axis = stripes && f.round % 2 ? (f.round % 4 === 1 ? "x" : "z") : null;
    f.round++;
    f.radius = f.axis ? 1.5 : fierce ? 2.45 : 1.95;
    f.next = now + (fierce ? 1800 : 2400);
    return [];
  }
  const hit = team.filter(
    (p) =>
      f.wards?.[p.id] !== f.round &&
      f.targets.some(
        ([x, z]) =>
          Math.hypot(
            f.axis === "z" ? 0 : p.pos[0] - x,
            f.axis === "x" ? 0 : p.pos[1] - z,
          ) < f.radius,
      ),
  );
  f.targets = [];
  f.burst = now;
  f.next = now + (fierce ? 2700 : m.foe.boss ? 3700 : 5100);
  return hit;
}
