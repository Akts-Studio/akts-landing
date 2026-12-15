export const islands = [
  ["İlk Işık", "Fenerler sönmüş. İlk sinyali yakala.", 0x40e3d8],
  ["Ayna Koyu", "Suyun altındaki şehir tersine döndü.", 0x75bdff],
  ["Kızıl Maden", "Madenin enerji hatlarını bağla.", 0xff9258],
  ["Sis Ormanı", "Yol işaretlerini sis yutmuş.", 0x92eda4],
  ["Saat Kulesi", "Akrep ile yelkovan birbirini kaybetti.", 0xffcb62],
  ["Mor Yarık", "Fırtına gözlemevini ikiye böldü.", 0xcb99ff],
  ["Buz Limanı", "Donmuş gemilerin rotasını çöz.", 0x79efff],
  ["Güneş Kapısı", "Son yörüngeyi kur. Güneşi geri getir.", 0xffb971],
];
export const stages = 32;
export const names = [
  "Sinyal",
  "Yansıma",
  "Akım",
  "Pusula",
  "Saat",
  "Şifre",
  "Hafıza",
  "Kavşak",
];
const mod = (x) => ((x % 6) + 6) % 6;
export function createPuzzle(level, rand) {
  const island = Math.floor(level / 4),
    phase = level % 4;
  const type = (island + [0, 2, 5, 7][phase]) % 8;
  const steps = 3 + phase + Math.floor(island / 3);
  const key = Array.from({ length: 6 }, (_, i) => i + 1);
  for (let i = 5; i; i--) {
    let j = rand(i + 1);
    [key[i], key[j]] = [key[j], key[i]];
  }
  const data = Array.from({ length: steps }, () => 1 + rand(6));
  const d = 1 + rand(4),
    sign = rand(2) ? 1 : -1;
  const turns = data.map((x, i) => {
    let clue = String(x),
      rule = "Gelen sayıyı seç",
      target = x;
    switch (type) {
      case 1:
        rule = "Ayna eşini bul · toplam 7";
        target = 7 - x;
        break;
      case 2:
        rule = "Eksik akımı bul · toplam " + (6 + d);
        clue = String(6 + d - x);
        break;
      case 3:
        rule = "1–6 halkasında " + d + (sign > 0 ? " ileri" : " geri");
        target = 1 + mod(x - 1 + d * sign);
        break;
      case 4:
        rule = "Saatleri küçükten büyüğe sırala";
        clue = data.join(" ");
        target = [...data].sort((a, b) => a - b)[i];
        break;
      case 5:
        rule = "1–6 anahtarı · " + key.join(" ");
        target = key[x - 1];
        break;
      case 6:
        rule = "Diziyi sondan başa çal";
        clue = data.join(" ");
        target = data[steps - 1 - i];
        break;
      case 7:
        rule = "İki dizideki ortak sayıyı seç";
        {
          const rest = key.filter((n) => n !== x);
          const mix = (a) => {
            a.splice(rand(3), 0, x);
            return a.join(" ");
          };
          rule += " · " + mix(rest.slice(0, 2));
          clue = mix(rest.slice(2, 4));
        }
    }
    return { rule, clue, target };
  });
  return { turns, type };
}
