export const OUTFIT_COLORS = [
  { id: "aqua", name: "Turkuaz", hex: "#6ef5ed", price: 0 },
  { id: "sunset", name: "Gün Batımı", hex: "#ffad69", price: 0 },
  { id: "lavender", name: "Lavanta", hex: "#c5a0ff", price: 0 },
  { id: "meadow", name: "Çayır Yeşili", hex: "#b7ed81", price: 0 },
  { id: "crimson", name: "Kızıl Kaptan", hex: "#ff5b5b", price: 100 },
  { id: "gold", name: "Altın Güneş", hex: "#ffd447", price: 150 },
  { id: "sapphire", name: "Gece Safiri", hex: "#4e8cff", price: 150 },
  { id: "rose", name: "Gül Kuvars", hex: "#ff7ac6", price: 200 },
  { id: "emerald", name: "Orman Zümrütü", hex: "#28d68b", price: 200 },
  { id: "glacier", name: "Buzul Mavisi", hex: "#74d8ff", price: 250 },
  { id: "amethyst", name: "Ametist", hex: "#a85cff", price: 250 },
  { id: "obsidian", name: "Gece Siyahı", hex: "#3c4b64", price: 300 },
];

export const HATS = [
  { id: "none", name: "Şapkasız", icon: "", price: 0 },
  { id: "goggles", name: "Kaşif Gözlüğü", icon: "", price: 0 },
  { id: "explorer", name: "Kaşif Kasketi", icon: "", price: 100 },
  { id: "crown", name: "Altın Taç", icon: "👑", price: 150 },
  { id: "flower", name: "Çiçek Tacı", icon: "🌸", price: 150 },
  { id: "wizard", name: "Büyücü Şapkası", icon: "🧙", price: 200 },
  { id: "pirate", name: "Korsan Şapkası", icon: "🏴‍☠️", price: 200 },
  { id: "viking", name: "Viking Miğferi", icon: "🪖", price: 250 },
  { id: "halo", name: "Yıldız Halesi", icon: "😇", price: 300 },
  { id: "crystal", name: "Kristal Taç", icon: "💎", price: 350 },
  { id: "astro", name: "Gök Kaskı", icon: "🪐", price: 400 },
];

export const BACKS = [
  { id: "none", name: "Sırt Boş", icon: "🎒", price: 0 },
  { id: "pack", name: "Kaşif Çantası", icon: "🧭", price: 150 },
  { id: "lantern", name: "Gök Feneri", icon: "🏮", price: 200 },
  { id: "star", name: "Yıldız Arması", icon: "⭐", price: 250 },
  { id: "wings", name: "Altın Kanat", icon: "🪽", price: 300 },
  { id: "jetpack", name: "Gök Jetpak", icon: "🚀", price: 350 },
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
  const hat = HATS.some((h) => h.id === style?.hat) ? style.hat : "goggles";
  const back = BACKS.some((b) => b.id === style?.back) ? style.back : "none";
  return { color, hat, back };
}
