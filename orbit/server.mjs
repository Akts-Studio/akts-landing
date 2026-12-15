import { WebSocketServer } from "ws";
import { randomInt, randomBytes } from "node:crypto";
import { createPuzzle, stages } from "./logic.mjs";
const rooms = new Map(),
  alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const wss = new WebSocketServer({
  host: "127.0.0.1",
  port: Number(process.env.PORT || 8876),
  maxPayload: 16384,
  perMessageDeflate: false,
  verifyClient: ({ origin }) =>
    origin === "https://akts.tr" || origin === "https://yorunge.akts.tr" ||
    (!process.env.LIVE &&
      (!origin || /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin))),
});
function send(s, data) {
  if (s?.readyState === 1 && s.bufferedAmount < 65536)
    s.send(JSON.stringify(data));
}
function online(r) {
  return r.players.filter((p) => p.s);
}
function roles(r) {
  const a = online(r),
    i = (Math.max(0, r.level) + r.step) % a.length;
  return [a[i], a[(i + 1) % a.length]];
}
function broadcast(r, event = "") {
  const [pilot, guide] = roles(r),
    t = r.puzzle?.turns[r.step];
  for (const p of online(r)) {
    send(p.s, {
      kind: "state",
      code: r.code,
      me: p.id,
      players: r.players.map((q) => ({
        id: q.id,
        name: q.name,
        on: !!q.s,
        ready: q.ready,
      })),
      host: online(r)[0].id,
      level: r.level,
      step: r.step,
      total: r.puzzle?.turns.length,
      type: r.puzzle?.type,
      rev: r.rev,
      pilot: pilot.id,
      guide: guide.id,
      rule: t?.rule,
      clue: p === guide ? t?.clue : undefined,
      signal: r.signal,
      errors: r.errors,
      event,
      elapsed: r.start
        ? Math.floor(((r.end || Date.now()) - r.start) / 1000)
        : 0,
    });
  }
}
function advance(r) {
  r.step = 0;
  r.signal = "";
  r.level++;
  r.puzzle = r.level < stages ? createPuzzle(r.level, randomInt) : null;
  if (!r.puzzle) r.end = Date.now();
}
wss.on("connection", (s) => {
  let p,
    r,
    count = 0,
    second = 0;
  s.alive = true;
  s.on("pong", () => (s.alive = true));
  s.on("error", () => s.terminate());
  function fail(error) {
    send(s, { kind: "error", error });
  }
  s.on("message", (raw) => {
    let m;
    try {
      m = JSON.parse(raw);
    } catch {
      return;
    }
    if (!m || typeof m !== "object") return;
    const now = Date.now(),
      sec = Math.floor(now / 1000);
    if (sec !== second) {
      count = 0;
      second = sec;
    }
    if (++count > 40) return;
    if (!p) {
      if (m.act !== "join") return;
      let code = m.code;
      if (code === "") {
        if (rooms.size >= 500) return fail("Sunucu dolu.");
        do {
          code = Array.from(
            { length: 5 },
            () => alphabet[randomInt(alphabet.length)],
          ).join("");
        } while (rooms.has(code));
        rooms.set(code, {
          code,
          players: [],
          level: -1,
          step: 0,
          errors: 0,
          rev: 0,
        });
      }
      r = rooms.get(code);
      if (!r) return fail("Oda bulunamadı.");
      p = r.players.find((q) => q.token === m.token && !q.s);
      if (!p) {
        if (r.players.length >= 4)
          return fail("Oda dolu. En fazla 4 kişi katılabilir.");
        if (r.level >= 0) return fail("Oyun başladı. Başka bir oda kur.");
        let id = 0;
        while (r.players.some((q) => q.id === id)) id++;
        const name =
          String(m.name || "")
            .replace(/[^\p{L}\p{N} _-]/gu, "")
            .trim()
            .slice(0, 14) || "Gezgin";
        p = { id, name, token: randomBytes(18).toString("hex") };
        r.players.push(p);
      }
      p.s = s;
      r.empty = 0;
      r.rev++;
      send(s, { kind: "welcome", token: p.token, code });
      broadcast(r);
      return;
    }
    if (m.act === "rtc") {
      const peer = online(r).find((q) => q.id === m.to && q !== p);
      if (peer)
        send(peer.s, { kind: "rtc", from: p.id, desc: m.desc, ice: m.ice });
      return;
    }
    if (m.act === "pose") {
      if (
        Array.isArray(m.pos) &&
        [5, 21].includes(m.pos.length) &&
        m.pos.every((x) => Number.isFinite(x) && Math.abs(x) < 20)
      ) {
        for (const q of online(r))
          if (q !== p) send(q.s, { kind: "pose", id: p.id, pos: m.pos });
      }
      return;
    }
    const a = online(r);
    if (m.act === "leave") {
      p.quit = true;
      s.close();
      return;
    }
    if (m.act === "start" && a[0] === p && a.length >= 2 && r.level === -1) {
      r.start = now;
      advance(r);
      r.rev++;
      broadcast(r, "start");
      return;
    }
    if (r.level < 0 || r.level >= stages || a.length < 2 || m.rev !== r.rev)
      return;
    const [pilot, guide] = roles(r),
      t = r.puzzle.turns[r.step];
    if (m.act === "signal" && p === guide && !r.signal) {
      r.signal = t.clue;
      broadcast(r, "signal");
    }
    if (
      m.act === "press" &&
      p === pilot &&
      Number.isInteger(m.value) &&
      m.value >= 1 &&
      m.value <= 6
    ) {
      r.rev++;
      r.signal = "";
      if (m.value !== t.target) {
        r.errors++;
        r.step = Math.max(0, r.step - 1);
        broadcast(r, "wrong");
        return;
      }
      if (++r.step === r.puzzle.turns.length) {
        advance(r);
        broadcast(r, "clear");
      } else broadcast(r, "hit");
    }
  });
  s.on("close", () => {
    if (!p) return;
    p.s = null;
    r.rev++;
    r.signal = "";
    if (!online(r).length) r.empty = Date.now();
    function remove() {
      if (p.s) return;
      r.players = r.players.filter((q) => q !== p);
      r.rev++;
      r.signal = "";
      broadcast(r);
      if (!r.players.length) rooms.delete(r.code);
    }
    if (p.quit) remove();
    else {
      broadcast(r);
      setTimeout(remove, 120000).unref();
    }
  });
});
setInterval(() => {
  for (const s of wss.clients) {
    if (!s.alive) s.terminate();
    else {
      s.alive = false;
      s.ping();
    }
  }
}, 20000).unref();
