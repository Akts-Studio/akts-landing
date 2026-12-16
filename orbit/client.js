import { chapter } from "./voyage.mjs";
import { trialHint, barrier } from "./expedition.mjs";
import {
  createIcons,
  createElement,
  CircleUserRound,
  BookOpen,
  Settings,
  MicOff,
  Mic,
  Glasses,
  LogOut,
  Flag,
  DoorOpen,
  Compass,
  Copy,
  Map as MapIcon,
  Hand,
  RotateCcw,
  X,
  RefreshCw,
  UserRound,
  Star,
  ArrowUp,
  ArrowDown,
  Zap,
  PackageMinus,
  Shuffle,
  Sparkles,
} from "lucide";
import { world } from "./world.js";
import { voice } from "./voice.js";
import { maps, stages, stageFor, trace } from "./logic.mjs";
import {
  OUTFIT_COLORS,
  HATS,
  BACKS,
  PETS,
  catalog,
  awardCosmetic,
} from "./cosmetics.mjs";
const $ = (id) => document.getElementById(id),
  dialog = $("dialog");
createIcons({
  icons: {
    CircleUserRound,
    BookOpen,
    Settings,
    MicOff,
    Glasses,
    LogOut,
    Flag,
    DoorOpen,
    Compass,
    Copy,
    Map: MapIcon,
    Hand,
    RotateCcw,
    X,
    RefreshCw,
    ArrowUp,
    ArrowDown,
    Zap,
    PackageMinus,
    Shuffle,
    Sparkles,
  },
});
let view,
  ws,
  s,
  auth,
  code,
  token,
  canVR = false,
  leaving = false,
  timer,
  joining = false,
  restoring = false;
const isQuest = /OculusBrowser|Quest/i.test(navigator.userAgent);
const isMobileTouch = () => matchMedia("(pointer:coarse)").matches && !isQuest;
function enterFullscreen() {
  if (!isMobileTouch()) return;
  if (document.fullscreenElement || document.webkitFullscreenElement) return;
  const el = document.documentElement;
  const fn = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!fn) return;
  try {
    const p = fn.call(el);
    if (p?.catch) {
      p.catch(() => {
        addEventListener(
          "pointerdown",
          () => {
            if (s && s.level >= 0 && s.level < stages && !dialog.open) {
              try {
                fn.call(el)?.catch?.(() => {});
              } catch {}
            }
          },
          { once: true },
        );
      });
    }
  } catch {}
}
function exitFullscreen() {
  try {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    else if (document.webkitFullscreenElement)
      document.webkitExitFullscreen?.();
  } catch {}
}
const defaults = {
  quality: matchMedia("(pointer:coarse)").matches ? 1 : 1.5,
  effects: 65,
  volume: 85,
  spatial: true,
  ptt: false,
  sense: 50,
  vrMode: isQuest,
  turnMode: "smooth",
  turn: 30,
  invert: false,
  reduced: matchMedia("(prefers-reduced-motion:reduce)").matches,
  tips: true,
};
const prefs = {
  ...defaults,
  ...JSON.parse(localStorage.getItem("orbit-settings") || "{}"),
};
const defaultWardrobe = {
  points: 0,
  ownedColors: OUTFIT_COLORS.filter((c) => c.price === 0).map((c) => c.id),
  ownedHats: HATS.filter((h) => h.price === 0).map((h) => h.id),
  ownedPets: PETS.filter((p) => p.price === 0).map((p) => p.id),
  pet: "none",
  ownedBacks: BACKS.filter((b) => b.price === 0).map((b) => b.id),
  color: "aqua",
  hat: "goggles",
  back: "none",
};
const wardrobe = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem("orbit-wardrobe") || "{}");
    return {
      points: Number.isFinite(saved.points) ? Math.max(0, saved.points) : 0,
      ownedColors: Array.isArray(saved.ownedColors)
        ? [...new Set([...defaultWardrobe.ownedColors, ...saved.ownedColors])]
        : [...defaultWardrobe.ownedColors],
      ownedHats: Array.isArray(saved.ownedHats)
        ? [...new Set([...defaultWardrobe.ownedHats, ...saved.ownedHats])]
        : [...defaultWardrobe.ownedHats],
      ownedBacks: Array.isArray(saved.ownedBacks)
        ? [...new Set([...defaultWardrobe.ownedBacks, ...saved.ownedBacks])]
        : [...defaultWardrobe.ownedBacks],
      ownedPets: [
        ...new Set([
          ...defaultWardrobe.ownedPets,
          ...(Array.isArray(saved.ownedPets) ? saved.ownedPets : []),
        ]),
      ],
      pet: saved.pet || "none",
      color: saved.color || defaultWardrobe.color,
      hat: saved.hat || defaultWardrobe.hat,
      back: saved.back || defaultWardrobe.back,
    };
  } catch {
    return { ...defaultWardrobe };
  }
})();
let wardrobeActive = false,
  wardrobeTab = "color",
  previewStyle = {
    color: wardrobe.color,
    hat: wardrobe.hat,
    back: wardrobe.back,
    pet: wardrobe.pet,
  },
  focusedChoice = null;

function saveWardrobe() {
  localStorage.setItem("orbit-wardrobe", JSON.stringify(wardrobe));
  $("pointsBadge").textContent = String(wardrobe.points);
  $("pointsTotal").textContent = String(wardrobe.points);
}
function currentStyle() {
  return {
    color: wardrobe.color,
    hat: wardrobe.hat,
    back: wardrobe.back,
    pet: wardrobe.pet,
  };
}
function ownedListFor(cat) {
  if (cat === "pet") return wardrobe.ownedPets;
  return cat === "color"
    ? wardrobe.ownedColors
    : cat === "hat"
      ? wardrobe.ownedHats
      : wardrobe.ownedBacks;
}
function catalogFor(cat) {
  return catalog[cat];
}
function isOwned(cat, id) {
  return ownedListFor(cat).includes(id);
}
function openWardrobe() {
  if (s && s.level >= 0 && s.level < stages) return;
  if (dialog.open) dialog.close();
  wardrobeActive = true;
  previewStyle = currentStyle();
  focusedChoice = null;
  document.body.classList.add("wardrobe");
  $("home").hidden = true;
  $("lobby").hidden = true;
  $("wardrobePage").hidden = false;
  view?.setPreviewStyle(previewStyle);
  view?.setWardrobe(true);
  view?.faceSlot(wardrobeTab);
  renderWardrobe();
}
function closeWardrobe(syncToRoom = true) {
  if (!wardrobeActive) return;
  wardrobeActive = false;
  // Revert any unpurchased preview back to the player's owned/equipped style
  previewStyle = currentStyle();
  focusedChoice = null;
  saveWardrobe();
  document.body.classList.remove("wardrobe");
  $("wardrobePage").hidden = true;
  if (!s) $("home").hidden = false;
  else if (s.level < 0) $("lobby").hidden = false;
  view?.setPreviewStyle(currentStyle());
  view?.setWardrobe(false);
  if (syncToRoom && s) send({ act: "style", style: currentStyle() });
}
function updatePreviewBar() {
  const buyBtn = $("buyBtn");
  const nameEl = $("previewName");
  const noteEl = $("previewNote");
  // Check if focusedChoice (or any slot in previewStyle) is an unowned preview
  let unowned = null;
  if (focusedChoice && !isOwned(focusedChoice.cat, focusedChoice.item.id)) {
    unowned = focusedChoice;
  } else {
    for (const cat of ["hat", "back", "color", "pet"]) {
      if (!isOwned(cat, previewStyle[cat])) {
        const item = catalogFor(cat).find((x) => x.id === previewStyle[cat]);
        if (item) {
          unowned = { cat, item };
          break;
        }
      }
    }
  }
  if (unowned) {
    if (unowned.item.unlock) {
      buyBtn.hidden = true;
      buyBtn.onclick = null;
      nameEl.textContent = unowned.item.name;
      noteEl.textContent =
        unowned.item.unlock +
        ". bölümde açılır · " +
        maps[unowned.item.unlock - 1].name;
      return;
    }
    const canAfford = wardrobe.points >= unowned.item.price;
    nameEl.textContent = unowned.item.name;
    noteEl.textContent = canAfford
      ? "Önizleme · Alınca seçilir"
      : `Önizleme · ${unowned.item.price - wardrobe.points} yıldız eksik`;
    buyBtn.hidden = false;
    buyBtn.textContent = `Al · ⭐ ${unowned.item.price}`;
    buyBtn.classList.toggle("locked-poor", !canAfford);
    buyBtn.onclick = () => {
      if (wardrobe.points < unowned.item.price) {
        notice(
          `Yetersiz puan (${unowned.item.price} ⭐ gerekli). Bölüm tamamlayarak kazan!`,
        );
        return;
      }
      wardrobe.points -= unowned.item.price;
      ownedListFor(unowned.cat).push(unowned.item.id);
      wardrobe[unowned.cat] = unowned.item.id;
      previewStyle[unowned.cat] = unowned.item.id;
      saveWardrobe();
      audio.tone(900);
      notice(`${unowned.item.name} koleksiyonuna eklendi!`);
      view?.setPreviewStyle(previewStyle);
      renderWardrobe();
    };
  } else {
    buyBtn.hidden = true;
    const item =
      focusedChoice?.item ||
      catalogFor(wardrobeTab).find((x) => x.id === wardrobe[wardrobeTab]);
    nameEl.textContent = item ? `${item.name} · Seçili` : "Kıyafetini seç";
    noteEl.textContent = "Bu cihazda kaydedildi";
  }
}
function renderWardrobe() {
  $("pointsBadge").textContent = String(wardrobe.points);
  $("pointsTotal").textContent = String(wardrobe.points);
  const items = catalogFor(wardrobeTab);
  const thumbs = view?.getThumbs?.(wardrobeTab) || {};
  $("wardrobeGrid").replaceChildren(
    ...items.map((item) => {
      const owned = isOwned(wardrobeTab, item.id);
      const isEquipped = wardrobe[wardrobeTab] === item.id;
      const isPreview = previewStyle[wardrobeTab] === item.id;
      const b = document.createElement("button");
      b.type = "button";
      b.className =
        "w-card" +
        (isEquipped && isPreview
          ? " equipped"
          : isPreview
            ? " previewing"
            : "");
      let media;
      if (wardrobeTab === "color") {
        media = `<span class="swatch-dot" style="background:${item.hex}"></span>`;
      } else if (item.id === "none") {
        media = `<span class="none-icon" aria-hidden="true"><svg viewBox="0 0 32 32" width="32" height="32"><circle cx="16" cy="16" r="11" fill="none" stroke="#19354b" stroke-width="3"/><line x1="8.5" y1="8.5" x2="23.5" y2="23.5" stroke="#19354b" stroke-width="3" stroke-linecap="round"/></svg></span>`;
      } else {
        const src = thumbs[wardrobeTab + ":" + item.id];
        media = src
          ? `<img class="thumb3d" src="${src}" alt="" />`
          : `<span class="none-icon"></span>`;
      }
      const tag =
        isEquipped && isPreview
          ? "Seçili"
          : isPreview && !owned
            ? "Önizleme"
            : owned
              ? "Açık"
              : item.unlock
                ? item.unlock + ". bölüm"
                : "⭐ " + item.price;
      b.innerHTML = `${media}<span>${item.name}</span><span class="swatch-price">${tag}</span>`;
      b.onclick = () => {
        previewStyle[wardrobeTab] = item.id;
        focusedChoice = { cat: wardrobeTab, item };
        if (owned) {
          wardrobe[wardrobeTab] = item.id;
          saveWardrobe();
          audio.tone(680);
        } else {
          audio.tone(540);
        }
        view?.setPreviewStyle(previewStyle);
        renderWardrobe();
      };
      return b;
    }),
  );
  updatePreviewBar();
}
const wTabs = [...document.querySelectorAll("[data-wtab]")];
for (const wt of wTabs) {
  wt.onclick = () => {
    wardrobeTab = wt.dataset.wtab;
    focusedChoice = null;
    view?.faceSlot(wardrobeTab);
    $("wardrobeGrid").scrollTop = 0;
    wTabs.forEach((b) => b.classList.toggle("active", b === wt));
    renderWardrobe();
  };
}
$("wardrobeBtn").onclick =
  $("homeWardrobe").onclick =
  $("lobbyWardrobe").onclick =
    openWardrobe;
$("wardrobeDone").onclick = () => closeWardrobe(true);
$("mixWardrobe").onclick = () => {
  for (const slot of Object.keys(catalog)) {
    const other = catalogFor(slot).filter(
      (item) => isOwned(slot, item.id) && item.id !== wardrobe[slot],
    );
    if (other.length)
      wardrobe[slot] = other[Math.floor(Math.random() * other.length)].id;
  }
  previewStyle = currentStyle();
  focusedChoice = null;
  saveWardrobe();
  view?.setPreviewStyle(previewStyle);
  view?.faceSlot(wardrobeTab);
  audio.tone(710);
  renderWardrobe();
};
saveWardrobe();
const audio = voice(send, notice, prefs);
function settings() {
  for (const k of Object.keys(defaults)) {
    const field = $(k),
      prop = typeof defaults[k] === "boolean" ? "checked" : "value";
    field[prop] = prefs[k];
    field.oninput = () => {
      prefs[k] =
        prop === "checked"
          ? field.checked
          : typeof defaults[k] === "string"
            ? field.value
            : +field.value;
      apply();
    };
  }
  apply();
}
function apply() {
  localStorage.setItem("orbit-settings", JSON.stringify(prefs));
  document.body.classList.toggle("still", prefs.reduced);
  view?.resize();
  audio.adjust();
  $("mission").hidden = !prefs.tips;
  if (s && s.level >= 0 && s.level < stages) {
    $("vr").hidden = !canVR;
    if (prefs.vrMode && canVR && !view?.session && !dialog.open) autoVR();
    if (!prefs.vrMode && view?.session) view.session.end().catch(() => {});
  }
}
let waitingVrGesture = false;
function autoVR() {
  if (!prefs.vrMode || !canVR || !view || view.session) return;
  view.enter().catch(() => {
    if (waitingVrGesture) return;
    waitingVrGesture = true;
    notice("VR modu hazır — ekrana dokun veya VR’a gir’e bas.");
    const retry = () => {
      waitingVrGesture = false;
      removeEventListener("pointerdown", retry);
      if (
        prefs.vrMode &&
        canVR &&
        s &&
        s.level >= 0 &&
        s.level < stages &&
        !view.session &&
        !dialog.open
      )
        view.enter().catch(() => {});
    };
    addEventListener("pointerdown", retry, { once: true });
  });
}
settings();
$("defaults").onclick = () => {
  Object.assign(prefs, defaults);
  settings();
};
const tabs = [...document.querySelectorAll("[data-tab]")];
for (const t of tabs)
  t.onclick = () =>
    tabs.forEach((b) => {
      b.classList.toggle("active", b === t);
      $(b.dataset.tab).hidden = b !== t;
      b.setAttribute("aria-pressed", String(b === t));
    });
tabs[0].click();
function show(id) {
  for (const el of dialog.querySelectorAll("section")) el.hidden = el.id !== id;
  $("msg").hidden = true;
  if (!dialog.open) dialog.showModal();
  if (id === "rooms") list();
  if (id === "join") $("code").focus();
}
document
  .querySelectorAll("[data-page]")
  .forEach((b) => (b.onclick = () => show(b.dataset.page)));
$("close").onclick = () => dialog.close();
dialog.onclose = () => {
  $("msg").hidden = true;
  document.body.append($("msg"));
};
function notice(str) {
  const box = $("msg");
  (dialog.open ? dialog : document.body).append(box);
  box.textContent = str;
  box.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (box.hidden = true), 3400);
}
function send(m) {
  if (ws?.readyState === 1) {
    ws.send(JSON.stringify(m));
    return true;
  }
  if (m.act !== "pose") notice("Bağlantı bekleniyor.");
  return false;
}
function connect() {
  ws = new WebSocket(
    location.protocol === "https:"
      ? "wss://" + location.host + "/yorunge/ws"
      : "ws://" + location.hostname + ":8876",
  );
  ws.onopen = () => {
    if (s) {
      send({ act: "join", code, token, style: currentStyle() });
      return;
    }
    const session = sessionStorage.getItem("account");
    if (session) {
      restoring = true;
      send({ act: "resume", session });
    }
    if (dialog.open && !$("rooms").hidden) list();
  };
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.kind === "config" && m.clientId) setupGoogle(m);
    if (m.kind === "error") {
      joining = false;
      if (restoring) {
        restoring = false;
        sessionStorage.removeItem("account");
        profile(null);
      }
      notice(m.error);
      if (s) {
        leaving = true;
        setTimeout(() => location.replace(location.pathname), 2900);
      }
    }
    if (m.kind === "warning") notice(m.error);
    if (m.kind === "account") {
      if (!restoring) dialog.close();
      restoring = false;
      sessionStorage.setItem("account", m.session);
      profile(m);
    }
    if (m.kind === "logout") {
      sessionStorage.removeItem("account");
      profile(null);
      dialog.close();
    }
    if (m.kind === "welcome") {
      code = m.code;
      token = m.token;
      joining = false;
      sessionStorage.setItem("pilot-" + code, token);
      history.replaceState({ guard: true }, "", "#" + code);
      history.pushState({ inGame: true }, "", "#" + code);
      dialog.close();
    }
    if (m.kind === "list") roomList(m.rooms);
    if (m.kind === "state") render(m);
    if (m.kind === "reset") view.center();
    if (m.kind === "float" && s?.level === m.level && s.game && !s.game.open)
      s.game.float = m.float;
    if (m.kind === "pose") view.pose(m);
    if (m.kind === "pull") view.pull(m);
    if (m.kind === "rtc") audio.signal(m);
  };
  ws.onclose = () => {
    audio.reset();
    joining = false;
    if (!leaving) {
      if (s) notice("Yeniden bağlanılıyor…");
      setTimeout(connect, 1800);
    }
  };
}
function setupGoogle(config) {
  const ready = () => {
    const google = window.google.accounts.id;
    google.initialize({
      client_id: config.clientId,
      nonce: config.nonce,
      callback: (r) => send({ act: "google", credential: r.credential }),
    });
    $("googleButton").replaceChildren();
    google.renderButton($("googleButton"), {
      locale: "tr",
      theme: "outline",
      shape: "pill",
      size: "large",
    });
  };
  if (window.google?.accounts) return ready();
  const script = document.createElement("script");
  script.src = "https://accounts.google.com/gsi/client";
  script.onload = ready;
  script.onerror = () =>
    ($("googleButton").textContent =
      "Google yüklenemedi. Misafir olarak oynayabilirsin.");
  document.head.append(script);
}
function profile(m) {
  auth = m;
  $("profileName").textContent =
    m?.name || (m ? "Ad seç" : $("nick").value || "Giriş yap");
  $("accountTitle").textContent = m
    ? m.name
      ? "Profilim"
      : "Adını seç"
    : "Giriş yap";
  $("google").hidden = $("guest").hidden = !!m;
  $("signed").hidden = !m;
  $("progress").textContent =
    m?.completed.map((i) => maps[i].name).join(", ") ||
    "İlk kaçışın burada görünecek.";
  $("user").value = m?.name || "";
  refreshName();
  if (m && !m.name) show("account");
}
function refreshName() {
  const wait = auth?.next > Date.now();
  $("user").disabled = $("saveName").disabled = wait;
  $("cooldown").textContent = wait
    ? "Sonraki değişiklik " +
      new Date(auth.next).toLocaleString("tr-TR", {
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Benzersiz bir ad seç. 24 saatte bir değiştirebilirsin.";
}
$("nick").value = localStorage.getItem("pilot-name") || "";
profile(null);
$("profile").onclick = () => {
  refreshName();
  show("account");
};
$("saveGuest").onclick = () => {
  localStorage.setItem("pilot-name", $("nick").value.trim());
  profile(null);
  dialog.close();
};
$("logout").onclick = () => send({ act: "logout" });
$("rename").onsubmit = (e) => {
  e.preventDefault();
  send({ act: "rename", name: $("user").value });
};
function join(c) {
  if (joining || restoring) return;
  if (auth && !auth.name) return show("account");
  if (!view) return notice("Harita yükleniyor, biraz sonra tekrar dene.");
  audio.unlock();
  joining = send({
    act: "join",
    code: c,
    token: sessionStorage.getItem("pilot-" + c),
    name: auth?.name || $("nick").value,
    public: $("visibility").value === "public",
    limit: +$("limit").value,
    start: +$("map").value,
    tour: $("mode").value === "tour",
    short: $("mode").value === "five",
    voice: $("enableVoice").checked,
    hints: $("hints").checked,
    style: currentStyle(),
  });
}
maps.forEach((m, i) =>
  $("map").add(
    new Option(
      `${i + 1}. ${m.name}${m.foe ? (m.foe.boss ? " · Boss" : " · Muhafız") : ""}`,
      i,
    ),
  ),
);
$("setup").onsubmit = (e) => {
  e.preventDefault();
  join("");
};
$("enter").onsubmit = (e) => {
  e.preventDefault();
  join($("code").value);
};
function extractCode(raw) {
  const str = String(raw || "").trim();
  const afterHash = str.includes("#") ? str.split("#").pop() : str;
  const cleaned = afterHash.toUpperCase().replace(/[^A-Z2-9]/g, "");
  return cleaned.slice(0, 5);
}
$("code").value = extractCode(location.hash);
$("code").oninput = (e) => (e.target.value = extractCode(e.target.value));
$("code").onpaste = (e) => {
  const txt = e.clipboardData?.getData("text");
  if (!txt) return;
  e.preventDefault();
  $("code").value = extractCode(txt);
};
function list() {
  $("list").textContent = "Odalar aranıyor…";
  send({ act: "list" });
}
$("refresh").onclick = list;
function roomList(rooms) {
  $("list").replaceChildren();
  if (!rooms.length)
    $("list").textContent = "Şu an açık oda yok. İlk odayı sen kurabilirsin.";
  for (const room of rooms) {
    const b = document.createElement("button");
    b.append(
      createElement(Flag),
      room.host +
        " · " +
        (room.short ? "Beş Ada · " : "") +
        maps[room.start].name +
        " · " +
        room.size +
        "/" +
        room.limit,
    );
    b.onclick = () => join(room.code);
    $("list").append(b);
  }
}
function render(m) {
  m.clockOffset = (m.serverTime || Date.now()) - Date.now();
  const previous = s;
  s = m;
  const lobby = m.level < 0,
    done = m.level === stages,
    active = !lobby && !done;
  if (active && wardrobeActive) closeWardrobe(true);
  $("profile").hidden = $("home").hidden = true;
  $("lobby").hidden = !lobby || wardrobeActive;
  $("game").hidden = !active;
  $("combat").hidden = !active || !m.game?.foe?.hp || !!m.game.lost;
  $("ward").classList.toggle("ready", !!m.game?.foe?.targets.length);
  $("end").hidden = !done;
  $("mic").hidden = !m.room.voice;
  $("exit").hidden = done;
  $("vr").hidden = !canVR || !active;
  document.body.classList.toggle("play", active);
  document.body.classList.toggle("inroom", lobby);
  if (lobby) {
    $("room").textContent = m.code;
    $("roomInfo").textContent = [
      maps[m.room.start].name,
      m.room.route ? "Beş Ada" : m.room.tour ? "Macera" : "Tek harita",
      m.room.public ? "Açık" : "Özel",
      m.players.filter((p) => p.on).length + "/" + m.room.limit,
    ].join(" · ");
    $("people").replaceChildren(
      ...m.players.map((p) => {
        const el = document.createElement("div");
        el.append(
          createElement(p.id === s.host ? Star : UserRound),
          p.name +
            (p.id === s.me ? " (Sen)" : "") +
            (p.on ? "" : " · Bağlanıyor"),
        );
        return el;
      }),
    );
    $("start").disabled =
      s.host !== s.me || m.players.filter((p) => p.on).length < 2;
    $("start").textContent =
      s.host !== s.me
        ? "Kaptan bekleniyor"
        : $("start").disabled
          ? "Arkadaşını davet et"
          : "Maceraya başla";
  } else if (done) {
    view.session?.end();
    exitFullscreen();
    $("score").textContent =
      (s.room.route?.length ?? (s.room.tour ? stages - s.room.start : 1)) +
      " harita · " +
      Math.floor(m.elapsed / 60) +
      " dk " +
      (m.elapsed % 60) +
      " sn";
  } else {
    const amGhost = !!m.ghosts?.includes(m.me);
    document.body.classList.toggle("ghost", amGhost);
    $("ghostBadge").hidden = !amGhost;
    renderHotbar(m);
    $("chapter").textContent = chapter(m.room, m.level, maps);
    renderHearts($("livesHud"), m.lives);
    const loot = lootSummary(m);
    $("lootBar").textContent = loot;
    $("lootBar").hidden = !loot;
    if (previous?.level !== s.level) $("mission").hidden = !prefs.tips;
    if (
      (previous?.level == null || previous.level < 0) &&
      prefs.vrMode &&
      canVR
    )
      autoVR();
    if (previous?.level == null || previous.level < 0) enterFullscreen();
    $("mission").textContent = amGhost
      ? "Hayalet oldun! VR’da baktığın yöne uç, PC’de Space yukarı / Shift aşağı."
      : objective(s);
    if (previous?.level === m.level && previous.game.size !== m.game.size)
      notice(
        "Ekip değişti. Bölüm " + m.game.size + " kişi için yeniden başladı.",
      );
    if (m.event === "timeout")
      notice("Süre doldu. İlk ışıktan tekrar başlayın.");
    if (m.event === "miss") notice("Mühür eşleşmedi. Yeniden dene.");
    if (m.event === "shock" && m.game.pulsed.includes(m.me))
      notice("Darbe aldın · " + m.lives + " can kaldı");
    if (m.event === "impact") audio.tone(320);
    if (m.event === "wrong") notice("Çanların sırası bozuldu. Baştan dene.");
    if (m.event === "open") notice("Geçit açıldı!");
    if (m.event === "unlock") notice("Anahtar kilidi açtı!");
    if (m.event === "hurt") {
      const who = m.players.find((p) => p.id === m.actor);
      notice(
        m.actor === m.me
          ? `1 can kaybettin! Eşyaların yerine döndü (Kalan: ${m.lives}/3)`
          : `${who?.name || "Bir oyuncu"} düştü ve 1 can kaybetti.`,
      );
    }
    if (m.event === "ghost") {
      const who = m.players.find((p) => p.id === m.actor);
      notice(
        m.actor === m.me
          ? "Hayalet oldun! Artık uçabilir ve hayaletlerle konuşabilirsin."
          : `${who?.name || "Bir oyuncu"} düştü ve hayalet oldu.`,
      );
    }
    const lost = m.game.lost;
    $("loseScreen").hidden = !lost;
    document.body.classList.toggle("splash", !!lost);
    if (lost) {
      if (document.pointerLockElement === $("world"))
        document.exitPointerLock?.();
      const who = m.players.find((p) => p.id === lost.actor);
      const isLava =
        stageFor(m.level, m.game).theme === "volcano" && lost.reason !== "void";
      const selfCause =
        lost.reason === "pulse"
          ? "Muhafızın dalgasına yakalandın!"
          : lost.reason === "void"
            ? "Boşluğa düştün!"
            : isLava
              ? "Lava düştün!"
              : "Suya düştün!";
      const otherCause =
        lost.reason === "pulse"
          ? "dalgaya yakalandı!"
          : lost.reason === "void"
            ? "boşluğa düştü!"
            : isLava
              ? "lava düştü!"
              : "suya düştü!";
      $("loseText").textContent =
        (lost.actor === m.me
          ? selfCause
          : `${who?.name || "Bir oyuncu"} ${otherCause}`) +
        (lost.outOfLives ? " Tüm hakların bitti, yeniden dene." : "");
      renderHearts($("loseHearts"), m.lives);
    }
  }
  if (m.event === "clear" && m.reward > 0 && previous?.rev !== m.rev) {
    const bonus = awardCosmetic(previous?.level, ownedListFor);
    wardrobe.points += m.reward;
    saveWardrobe();
    notice(
      bonus
        ? `${bonus.name} açıldı! +${m.reward} ⭐`
        : `Bölüm tamamlandı! +${m.reward} Puan ⭐`,
    );
  }
  if (m.event)
    audio.tone(
      { wrong: 145, fell: 120, open: 935, clear: 780, start: 505 }[m.event] ||
        620,
    );
  view.update(m);
  gearLabels();
  if (m.room.voice && window.RTCPeerConnection) audio.sync(m);
}
function renderHearts(container, lives) {
  container.replaceChildren();
  const count = Math.max(0, Math.min(3, lives ?? 3));
  for (let i = 0; i < 3; i++) {
    const span = document.createElement("span");
    span.className = "heart" + (i >= count ? " lost" : "");
    span.innerHTML =
      '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 24.4S3.4 17.6 3.4 10.2C3.4 6.6 6.2 4 9.5 4c2 0 3.7 1 4.5 2.5C14.8 5 16.5 4 18.5 4c3.3 0 6.1 2.6 6.1 6.2 0 7.4-10.6 14.2-10.6 14.2Z" fill="' +
      (i < count ? "#ff4c4c" : "#c7b6a1") +
      '" stroke="#19354b" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="9.6" cy="8.8" rx="2.1" ry="1.3" transform="rotate(-28 9.6 8.8)" fill="#fff3d6" opacity="' +
      (i < count ? "0.85" : "0.25") +
      '"/></svg>';
    container.append(span);
  }
}
let currentSlot = 0;
function renderHotbar(m) {
  const bar = $("hotbar");
  bar.hidden = maps[m?.level]?.trial === "flight";
  const inv = m?.game?.inv?.[m?.me] || [];
  const carrying = m?.game?.carried?.[m?.me] != null;
  $("dropBtn").hidden = !carrying;
  $("braceBtn").hidden = !carrying;
  bar.replaceChildren();
  for (let i = 0; i < 4; i++) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "slot" + (i === currentSlot ? " active" : "");
    const item = inv[i];
    if (item?.startsWith("key:")) {
      const ki = Number(item.slice(4));
      const kc = stageFor(m.level, m.game)?.items?.[ki]?.color || 0xffd038;
      const hex = "#" + kc.toString(16).padStart(6, "0");
      b.innerHTML = `<small>${i + 1}</small><span style="background:${hex};border:2px solid #19354b;border-radius:50%;width:32px;height:32px;display:grid;place-items:center;font-size:1.05rem">🔑</span>`;
    } else {
      const icon = i === 0 && carrying ? "📦" : "";
      b.innerHTML = `<small>${i + 1}</small><span>${icon}</span>`;
    }
    b.onclick = () => view?.setSlot(i);
    bar.append(b);
  }
}
function countdown(m) {
  const g = m.game;
  if (!g || g.open || g.lost) return 0;
  const deadline = Math.max(
    g.until || 0,
    ...Object.values(g.fires).map((f) => f.until),
  );
  return Math.max(
    0,
    Math.ceil((deadline - Date.now() - (m.clockOffset || 0)) / 1000),
  );
}
let previousTime = 0;
setInterval(() => {
  if (!s || !maps[s.level]) return;
  if (["migration", "flight"].includes(maps[s.level].trial) && !s.game.open) {
    const line = objective(s);
    if ($("mission").textContent !== line) {
      $("mission").textContent = line;
      view?.refreshHud();
    }
  }
  const remaining = countdown(s);
  if (remaining !== previousTime) {
    previousTime = remaining;
    $("lootBar").textContent = lootSummary(s);
    view?.refreshHud();
  }
}, 200);
function lootSummary(m) {
  const map = stageFor(m.level, m.game),
    g = m.game;
  const parts = [];
  if (g.foe?.hp)
    parts.push(
      map.foe.name +
        " " +
        g.foe.hp +
        "/" +
        g.foe.max +
        (g.foe.hp <= barrier(map, g) ? " · Kalkan" : ""),
    );
  if (map.trial === "flight")
    parts.push("Kapı " + g.done.length + "/" + map.course.length);
  else if (map.trial === "loom")
    parts.push("Desen " + Math.min(3, g.done.length / map.span + 1) + "/3");
  else if (map.trial)
    parts.push(
      (map.trial === "migration"
        ? "Kemer "
        : map.trial === "crane"
          ? "Fener "
          : "Mühür ") +
        g.done.length +
        "/" +
        (map.items.length - 1),
    );
  const countKind = (kind) => {
    const total = map.items.filter((x) => x.kind === kind).length;
    if (!total) return null;
    const done = map.items.filter(
      (x, idx) => x.kind === kind && g.done.includes(idx),
    ).length;
    return [done, total];
  };
  const keys = countKind("key");
  if (keys) parts.push(`🔑 ${keys[0]}/${keys[1]}`);
  const pads = countKind("pad");
  if (pads) parts.push(`📦 ${pads[0]}/${pads[1]}`);
  const mirrors = countKind("mirror");
  if (mirrors)
    parts.push(`🪞 ${trace(map, g.angles).hits.length}/${mirrors[1]}`);
  if (map.limit) parts.push("Bayrak " + g.song + "/" + (map.items.length - 1));
  if (map.gates)
    parts.push(
      "Kapı " +
        Math.floor(Math.min(g.done.length, 2 * map.gates.length) / 2) +
        "/" +
        map.gates.length,
    );
  if (map.items[0].kind === "node")
    parts.push(
      "Işık " + g.lit.filter(Boolean).length + "/" + (map.items.length - 1),
    );
  if (map.song) parts.push(`🔔 ${g.song}/${map.song.length}`);
  const fires = countKind("fire");
  if (fires) {
    const burning = Object.values(g.fires).filter(
      (f) => f.until > Date.now() + (m.clockOffset || 0),
    ).length;
    parts.push(`🔥 ${fires[0] || burning}/${fires[1]}`);
  }
  if (map.water)
    parts.push(g.locked ? "🌉 Sabit" : g.bridge ? "🌉 Açık" : "🌉 Kapalı");
  if (g.size > 2 && (map.song || map.limit) && !g.open)
    parts.push(
      g.turn.includes(m.me) || g.last === m.me
        ? "Sıranı bekle"
        : "Oynayabilirsin",
    );
  const remaining = countdown(m);
  if (remaining) parts.push(remaining + " sn");
  return parts.join("  ·  ");
}
function objective(m) {
  const g = m.game,
    map = stageFor(m.level, m.game);
  if (m.players.filter((p) => p.on).length < 2)
    return "Bir arkadaşının yeniden bağlanması bekleniyor.";
  if (g.escaped.includes(m.me)) return "Takımının geçide gelmesini bekle.";
  if (g.open) return "Yeşil geçit halkasına girip bekleyin.";
  if (g.foe?.hp) {
    if (g.foe.targets.length && g.foe.wards?.[m.me] === g.foe.round)
      return "Kalkan etkin. Bu dalgada güvendesin.";
    if (g.foe.targets.length)
      return g.foe.axis
        ? "Kırmızı şeritlerden çık!"
        : "Kırmızı halkalardan çık!";
    if (g.done.length === map.items.length - 1)
      return "Kalkan düştü. Kılıç veya ışık okuyla çekirdeği vur.";
  }
  if (["migration", "flight"].includes(map.trial))
    return view?.guide?.() || map.task;
  if (map.trial) return trialHint(map, g, m.me);
  if (g.inv?.[m.me]?.length)
    return "Elindeki anahtarı geçit kapısındaki kilide götür.";
  if (g.carried[m.me] != null)
    return "İkinci elle hızlan. Plaka yeşil yanınca bırak.";
  if (
    map.support?.length &&
    map.water &&
    g.bridge &&
    !g.locked &&
    g.keeper !== m.me
  )
    return "Bir kişi karşı kilide gitsin, diğerleri beyaz halkalarda dursun.";
  if (g.keeper === m.me && g.bridge && !g.locked)
    return "Halkada kal. Arkadaşın karşıdaki kolu indirsin.";
  if (g.bridge && !g.locked) return "Köprü açık! Karşıya geç ve kolu indir.";

  if (map.gates && g.gate >= 0)
    return g.operator === m.me
      ? "Kapı açık. Arkadaşın mührü etkinleştirsin."
      : "Açık kapıdan geç ve arkasındaki mühre dokun.";
  if (map.gates && g.done.length >= 2 * map.gates.length) return map.fireTask;

  return map.task;
}
$("goal").onclick = () => ($("mission").hidden = !$("mission").hidden);
$("mic").onclick = async () => {
  $("mic").disabled = true;
  try {
    const on = await audio.toggle();
    $("mic").classList.toggle("live", on);
    $("mic").replaceChildren(createElement(on ? Mic : MicOff));
    $("mic").title = on ? "Mikrofonu kapat" : "Mikrofonu aç";
    $("mic").setAttribute("aria-label", $("mic").title);
  } finally {
    $("mic").disabled = false;
  }
};
$("start").onclick = () => {
  enterFullscreen();
  send({ act: "start" });
};
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    notice("Davet bağlantısı kopyalandı.");
  } catch {
    notice("Oda kodu " + code);
  }
};
$("exit").onclick = () => show("leave");
$("confirmExit").onclick = $("again").onclick = () => {
  leaving = true;
  exitFullscreen();
  send({ act: "leave" });
  sessionStorage.removeItem("pilot-" + code);
  location.replace(location.pathname);
};
addEventListener("beforeunload", (e) => {
  if (s && !leaving && s.level < stages) {
    e.preventDefault();
    e.returnValue = "";
  }
});
addEventListener("popstate", () => {
  if (s && !leaving && s.level < stages) {
    history.pushState({ inGame: true }, "", "#" + code);
    show("leave");
  }
});
$("center").onclick = () => {
  view.drop();
  view.center();
};
$("braceBtn").onclick = () => view?.toggleBrace();
$("dropBtn").onclick = () => view?.drop();
$("retry").onclick = () => send({ act: "retry" });
$("jump").onpointerdown = (e) => {
  e.preventDefault();
  e.stopPropagation();
  view?.jump();
  view?.setFlyUp(true);
};
$("jump").onpointerup =
  $("jump").onpointercancel =
  $("jump").onpointerleave =
    () => view?.setFlyUp(false);
let sprintOn = false,
  crouchOn = false;
$("sprint").onclick = () => {
  sprintOn = !sprintOn;
  $("sprint").classList.toggle("live", sprintOn);
  view?.setSprint(sprintOn);
};
$("crouch").onclick = () => {
  crouchOn = !crouchOn;
  $("crouch").classList.toggle("live", crouchOn);
  view?.setCrouch(crouchOn);
};
// Tactile Cartoon Interaction Mini-Widget for PC & Mobile (Lever drag, Mirror wheel, Torch spark!)
let activeWidget = null;
function closeWidget(cancelPull = true) {
  if (cancelPull && activeWidget?.kind === "lever") {
    view?.sendPull(activeWidget.index, 0);
  }
  activeWidget = null;
  $("actionUi").hidden = true;
  $("actionBody").replaceChildren();
}
$("closeAction").onclick = () => closeWidget(true);
addEventListener("keydown", (e) => {
  if (e.code === "Escape" && activeWidget) closeWidget(true);
  else if (e.code === "Escape" && wardrobeActive) closeWardrobe(true);
});
function triggerInteract() {
  if (!view || !s) return;
  if (activeWidget) {
    // Pressing E again while widget is open completes it quickly
    const idx = activeWidget.index;
    closeWidget(false);
    view.commit(idx);
    return;
  }
  const near = view.getNear();
  if (!near) return;
  const { index, item } = near;
  if (item.kind === "lever" || item.kind === "lock") {
    if (document.pointerLockElement === $("world"))
      document.exitPointerLock?.();
    activeWidget = { kind: "lever", index };
    $("actionTitle").textContent = item.label;
    $("actionHint").textContent = "Kırmızı topuzu aşağı çek";
    const box = document.createElement("div");
    box.className = "lever-box";
    box.innerHTML =
      '<div class="lever-slot"></div><div class="lever-knob">▼</div>';
    const knob = box.querySelector(".lever-knob");
    $("actionBody").replaceChildren(box);
    $("actionUi").hidden = false;
    let dragging = false,
      startY = 0;
    const travel = 108;
    const setProg = (p) => {
      const c = Math.max(0, Math.min(1, p));
      knob.style.top = 18 + c * travel + "px";
      knob.textContent = c >= 0.85 ? "✓" : Math.round(c * 100) + "%";
      knob.classList.toggle("done", c >= 0.85);
      view.sendPull(index, c);
      if (c >= 0.85) {
        dragging = false;
        audio.tone(740);
        setTimeout(() => {
          if (activeWidget?.index === index) {
            closeWidget(false);
            view.commit(index);
          }
        }, 120);
      }
    };
    knob.onpointerdown = (e) => {
      dragging = true;
      startY = e.clientY;
      knob.setPointerCapture(e.pointerId);
    };
    knob.onpointermove = (e) => {
      if (!dragging) return;
      setProg((e.clientY - startY) / travel);
    };
    knob.onpointerup = knob.onpointercancel = () => {
      if (!dragging) return;
      dragging = false;
      setProg(0);
    };
    return;
  }
  if (item.kind === "mirror") {
    view.commit(index);
    return;
  }
  if (item.kind === "fire") {
    if (document.pointerLockElement === $("world"))
      document.exitPointerLock?.();
    activeWidget = { kind: "fire", index };
    $("actionTitle").textContent = "Meşaleyi Yak";
    $("actionHint").textContent = "Kıvılcımı sağa kaydır";
    const track = document.createElement("div");
    track.className = "spark-track";
    track.innerHTML =
      '<div class="spark-fill"></div><div class="spark-knob">🔥</div>';
    const fill = track.querySelector(".spark-fill");
    const knob = track.querySelector(".spark-knob");
    $("actionBody").replaceChildren(track);
    $("actionUi").hidden = false;
    let dragging = false,
      startX = 0;
    knob.onpointerdown = (e) => {
      dragging = true;
      startX = e.clientX;
      knob.setPointerCapture(e.pointerId);
    };
    knob.onpointermove = (e) => {
      if (!dragging) return;
      const maxX = track.clientWidth - 60;
      const dx = Math.max(0, Math.min(maxX, e.clientX - startX));
      const p = dx / Math.max(1, maxX);
      knob.style.left = 4 + dx + "px";
      fill.style.width = Math.round(p * 100) + "%";
      if (p >= 0.85) {
        dragging = false;
        audio.tone(840);
        closeWidget(false);
        view.commit(index);
      }
    };
    knob.onpointerup = knob.onpointercancel = () => {
      if (!dragging) return;
      dragging = false;
      knob.style.left = "4px";
      fill.style.width = "0%";
    };
    return;
  }
  view.use();
}
document.addEventListener("pointerlockchange", () => {
  document.body.classList.toggle(
    "locked",
    document.pointerLockElement === $("world"),
  );
});
function gearLabels() {
  const bow = view?.usingBow(),
    touch = matchMedia("(pointer:coarse)").matches;
  $("swap").textContent = (bow ? "Kılıç" : "Yay") + (touch ? "" : " · B");
  $("ward").textContent = "Kalkan" + (touch ? "" : " · H");
  $("strike").querySelector("span").textContent =
    (bow ? "Ok" : "Kılıç") + (touch ? "" : " · F");
  $("strike").setAttribute("aria-label", bow ? "Işık oku" : "Işık kılıcı");
  $("strike")
    .querySelector("path")
    .setAttribute(
      "d",
      bow
        ? "M5 27 27 5M18 5h9v9M3 20l6 3 3 6M7 4Q28 4 28 25L7 4Z"
        : "M9 19 23 4l6-1-1 6-15 14ZM5 16l11 11M4 28l7-7",
    );
}
$("swap").onclick = () => {
  view?.toggleBow();
  gearLabels();
};
$("ward").onclick = () => {
  view?.protect();
  gearLabels();
};
addEventListener("keyup", gearLabels);
$("strike").onclick = () => view?.strike();
$("vr").onclick = () =>
  view.enter().catch(() => notice("Quest tarayıcısında VR iznini kontrol et."));
$("use").onclick = () => triggerInteract();
function promptAction(label) {
  const b = $("use");
  b.hidden = !label;
  if (label) b.querySelector("span").textContent = label;
}
if ($("code").value.length === 5) show("join");
connect();
world($("world"), send, audio, promptAction, {
  prefs,
  objective,
  lootSummary,
  paused: () => dialog.open || !!activeWidget,
  brace: (on) => {
    $("braceBtn").textContent = on ? "Tek el (F)" : "İkinci el (F)";
  },
  message: notice,
  onInteractKey: () => triggerInteract(),
  stick: $("stick"),
  savePrefs: () => apply(),
  toggleMic: () => $("mic").onclick(),
  onSlot: (idx) => {
    currentSlot = idx;
    if (s) renderHotbar(s);
  },
})
  .then((w) => {
    view = w;
    view.setPreviewStyle(currentStyle());
    navigator.xr
      ?.isSessionSupported("immersive-vr")
      .then((ok) => {
        canVR = ok;
        if (ok && isQuest && localStorage.getItem("orbit-settings") == null) {
          prefs.vrMode = true;
          $("vrMode").checked = true;
        }
        if (s && s.level >= 0 && s.level < stages) {
          $("vr").hidden = !ok;
          if (ok && prefs.vrMode) autoVR();
        }
      })
      .catch(() => {});
  })
  .catch((e) => {
    console.error(e);
    notice("3B dünya yüklenemedi. WebGL 2 desteğini kontrol et.");
  });
