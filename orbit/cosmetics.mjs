export const OUTFIT_COLORS = [
  { id: "aqua", name: "Turkuaz", hex: "#6ef5ed", price: 0 },
  { id: "sunset", name: "Gün Batımı", hex: "#ffad69", price: 0 },
  { id: "lavender", name: "Lavanta", hex: "#c5a0ff", price: 0 },
  { id: "meadow", name: "Zümrüt", hex: "#b7ed81", price: 0 },
  { id: "crimson", name: "Kızıl Kaptan", hex: "#ff5b5b", price: 100 },
  { id: "gold", name: "Altın Güneş", hex: "#ffd447", price: 150 },
  { id: "sapphire", name: "Gece Safiri", hex: "#4e8cff", price: 150 },
  { id: "rose", name: "Gül Kuvars", hex: "#ff7ac6", price: 200 },
];

export const HATS = [
  { id: "none", name: "Şapkasız", icon: "🦊", price: 0 },
  { id: "crown", name: "Altın Taç", icon: "👑", price: 150 },
  { id: "wizard", name: "Büyücü Şapkası", icon: "🧙", price: 200 },
  { id: "pirate", name: "Korsan Şapkası", icon: "🏴‍☠️", price: 200 },
  { id: "halo", name: "Yıldız Halesi", icon: "😇", price: 300 },
  { id: "crystal", name: "Kristal Taç", icon: "💎", price: 350 },
];

export function colorHex(colorId, fallbackIndex = 0) {
  const found = OUTFIT_COLORS.find((c) => c.id === colorId);
  if (found) return found.hex;
  return OUTFIT_COLORS[fallbackIndex % 4].hex;
}

export function validStyle(style) {
  const color = OUTFIT_COLORS.some((c) => c.id === style?.color)
    ? style.color
    : null;
  const hat = HATS.some((h) => h.id === style?.hat) ? style.hat : "none";
  return { color, hat };
}
