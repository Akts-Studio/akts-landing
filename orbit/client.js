import { world } from "./world.js";
import { voice } from "./voice.js";
import { islands, stages } from "./logic.mjs";
const $ = (id) => document.getElementById(id);
let ws,
  s,
  token,
  code,
  leaving = false,
  retry,
  timer,
  canVR = false,
  view,
  connected = false;
function notice(text) {
  $("msg").textContent = text;
  $("msg").hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => ($("msg").hidden = true), 4200);
}
function send(data) {
  if (ws?.readyState === 1) ws.send(JSON.stringify(data));
}
const audio = voice(send, notice);
function action(id) {
  if (id === 8) {
    $("mic").click();
    return;
  }
  if (!s) return;
  if (id === 0 && s.me !== s.guide) return;
  if (id > 0 && s.me !== s.pilot) return;
  send({ act: id ? "press" : "signal", value: id, rev: s.rev });
}
function render(m) {
  const prior = s;
  s = m;
  const lobby = s.level < 0,
    done = s.level >= stages,
    active = !lobby && !done;
  $("home").hidden = true;
  $("lobby").hidden = !lobby;
  $("end").hidden = !done;
  $("game").hidden = !active;
  $("exit").hidden = false;
  $("vr").hidden = !canVR || !active;
  document.body.classList.toggle("play", active);
  $("footer").hidden = done || lobby;
  if (lobby) {
    $("room").textContent = s.code;
    $("people").replaceChildren(
      ...s.players.map((p) => {
        const el = document.createElement("div");
        el.textContent =
          (p.on ? "●  " : "○  ") +
          p.name +
          (p.id === s.me ? "  ·  Sen" : "") +
          (p.id === s.host ? "  /  Kaptan" : "");
        return el;
      }),
    );
    const host = s.host === s.me,
      ready = s.players.filter((x) => x.on).length >= 2;
    $("start").disabled = !host || !ready;
    $("start").textContent = host ? "Sefere başla →" : "Kaptan bekleniyor";
    $("wait").textContent = ready
      ? "İpucunu sıradaki kâşife ilet. Her doğru seçimde roller değişir."
      : "Oda kodunu paylaş. Başlamak için en az iki kişi gerekiyor.";
  } else if (done) {
    view.session?.end();
    $("score").textContent =
      "32 aşama  ·  " +
      Math.floor(s.elapsed / 60) +
      " dk " +
      (s.elapsed % 60) +
      " sn  ·  " +
      s.errors +
      " yanlış seçim";
  } else {
    $("hud").textContent =
      s.code +
      "   /   " +
      islands[s.level >> 2][0] +
      "   ·   " +
      (s.level + 1) +
      "/32";
    if (prior?.level !== s.level && s.level % 4 === 0)
      notice(islands[s.level >> 2][1]);
    if (s.event === "wrong") notice("Frekans tutmadı. Bir adım geri.");
  }
  if (s.event)
    audio.tone(
      { wrong: 128, clear: 880, signal: 390, start: 523 }[s.event] ||
        490 + s.step * 55,
    );
  view.update(s);
  if (window.RTCPeerConnection) audio.sync(s);
}
function join(c) {
  code = c;
  audio.unlock();
  clearTimeout(retry);
  if (ws && ws.readyState < 2) return;
  token = sessionStorage.getItem("pilot-" + code);
  const url =
    location.protocol === "https:"
      ? "wss://" + location.host + "/yorunge/ws"
      : "ws://127.0.0.1:8876";
  ws = new WebSocket(url);
  ws.onopen = () => send({ act: "join", code, name: $("nick").value, token });
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.kind === "error") {
      notice(m.error);
      connected = false;
      ws.close();
      if (s) setTimeout(() => location.replace(location.pathname), 4000);
    }
    if (m.kind === "welcome") {
      connected = true;
      code = m.code;
      token = m.token;
      sessionStorage.setItem("pilot-" + code, token);
      localStorage.setItem("pilot-name", $("nick").value);
      history.replaceState(null, "", "#" + code);
    }
    if (m.kind === "state") render(m);
    if (m.kind === "pose") view.pose(m);
    if (m.kind === "rtc") audio.signal(m);
  };
  ws.onclose = () => {
    audio.reset();
    if (leaving) return;
    if (connected) {
      notice("Yeniden bağlanılıyor…");
      retry = setTimeout(() => join(code), 1500);
    } else if (!s && $("msg").hidden) notice("Oda sunucusuna ulaşılamadı.");
  };
}
$("nick").value = localStorage.getItem("pilot-name") || "";
$("code").value = location.hash.slice(1, 6).toUpperCase();
$("code").oninput = (e) =>
  (e.target.value = e.target.value.toUpperCase().replace(/[^A-Z2-9]/g, ""));
$("mic").onclick = async () => {
  $("mic").disabled = true;
  try {
    const on = await audio.toggle();
    $("mic").classList.toggle("live", on);
    $("mic").textContent = on ? "Mikrofon açık" : "Mikrofon kapalı";
    view?.mic(on);
  } finally {
    $("mic").disabled = false;
  }
};
$("start").onclick = () => send({ act: "start" });
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    notice("Davet bağlantısı kopyalandı.");
  } catch {
    notice("Oda kodu " + code);
  }
};
$("exit").onclick = $("again").onclick = () => {
  leaving = true;
  send({ act: "leave" });
  sessionStorage.removeItem("pilot-" + code);
  location.replace(location.pathname);
};
$("center").onclick = () => view.center();
$("vr").onclick = () =>
  view
    .enter()
    .catch(() => notice("VR oturumu açılamadı. Quest tarayıcısını kullan."));
$("create").disabled = $("join").disabled = true;
world($("world"), send, audio, action)
  .then((w) => {
    view = w;
    $("create").disabled = $("join").disabled = false;
    $("create").onclick = () => join("");
    $("join").onclick = () =>
      $("code").value.length === 5
        ? join($("code").value)
        : notice("Beş karakterli oda kodunu gir.");
    $("code").onkeydown = (e) => {
      if (e.key === "Enter") $("join").click();
    };
    if (navigator.xr)
      navigator.xr
        .isSessionSupported("immersive-vr")
        .then((ok) => {
          canVR = ok;
          if (s && s.level >= 0 && s.level < stages) $("vr").hidden = !ok;
        })
        .catch(() => {});
  })
  .catch((err) => {
    console.error(err);
    notice("3B sahne açılamadı. WebGL 2 desteğini kontrol et.");
  });
