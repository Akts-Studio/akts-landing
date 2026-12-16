import { voyage, nextIsland, stars } from "./voyage.mjs";
import { navigate } from "./flight.mjs";
import { weave } from "./loom.mjs";
import { tow } from "./migration.mjs";
import { startFoe, strike, pulse, ward } from "./expedition.mjs";
import { WebSocketServer } from "ws";
import { randomInt, randomBytes } from "node:crypto";
import {
  maps,
  stageFor,
  supportsReady,
  stages,
  spawn,
  initial,
  interact,
  dropCrate,
  settle,
  canReach,
  returnPlayerItems,
  deliverKeys,
  walkable,
  inWater,
  updateBridge,
} from "./logic.mjs";
import { validStyle } from "./cosmetics.mjs";
import { account, finish, logout, chooseName, clientId } from "./accounts.mjs";
const rooms = new Map(),
  alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const wss = new WebSocketServer({
  host: "127.0.0.1",
  port: Number(process.env.PORT || 8876),
  maxPayload: 16384,
  perMessageDeflate: false,
  verifyClient: ({ origin }) =>
    origin === "https://akts.tr" ||
    origin === "https://yorunge.akts.tr" ||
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

function broadcast(r, event = "", meta = null) {
  const a = online(r);
  for (const p of a)
    send(p.s, {
      kind: "state",
      code: r.code,
      me: p.id,
      host: a[0].id,
      level: r.level,
      rev: r.rev,
      event,
      actor: meta?.actor,
      item: meta?.item,
      room: r.room,
      lives: r.lives?.[p.id] ?? 3,
      allLives: r.lives || {},
      ghosts: r.ghosts || [],
      game: r.game,
      serverTime: Date.now(),
      players: r.players.map((q) => ({
        id: q.id,
        name: q.name,
        on: !!q.s,
        member: !!q.uid,
        style: q.style || { color: null, hat: "goggles", back: "none" },
      })),
      reward: meta?.reward || 0,
      elapsed: r.start
        ? Math.floor(((r.end || Date.now()) - r.start) / 1000)
        : 0,
    });
}
function advance(r) {
  if (r.level >= 0)
    for (const p of online(r))
      if (p.uid)
        try {
          finish(p.uid, r.level);
        } catch {
          send(p.s, { kind: "warning", error: "İlerleme kaydedilemedi." });
        }
  r.level = nextIsland(r.room, r.level, stages);
  r.game = initial(Math.max(2, online(r).length));
  r.game.reader = online(r)[0]?.id;
  startFoe(stageFor(r.level, r.game), r.game, Date.now());
  r.rev++;
  for (const p of r.players) {
    p.pos = spawn(p.id);
    p.last = Date.now();
  }
  if (r.level === stages) r.end = Date.now();
}
function failStage(r, actorId, reason = "water") {
  if (r.game.lost) return;
  if (r.retryAt && Date.now() - r.retryAt < 1400) return;
  if (!r.lives || typeof r.lives !== "object") r.lives = {};
  const victimPlayer = r.players.find((q) => q.id === actorId);
  if (!victimPlayer) return;
  const curLives = (r.lives[actorId] ?? 3) - 1;
  r.lives[actorId] = Math.max(0, curLives);
  // Return ONLY this fallen player's carried keys & crate back to the map!
  returnPlayerItems(r.game, actorId);
  if (r.lives[actorId] > 0) {
    // Personal heart lost (still has 1 or 2 hearts): respawn only this player at start, team continues!
    const victim = r.players.find((q) => q.id === actorId);
    if (victim) {
      victim.pos = spawn(victim.id);
      victim.last = Date.now();
    }
    r.rev++;
    broadcast(r, "hurt", { actor: actorId, item: reason === "void" ? -1 : 0 });
    return;
  }
  // This player lost all 3 personal hearts -> entire team must restart the stage!
  r.game.lost = { actor: actorId, reason, outOfLives: true };
  r.rev++;
  broadcast(r, "fell", { actor: actorId });
}
function retryStage(r) {
  r.lives = {};
  for (const q of r.players) r.lives[q.id] = 3;
  r.ghosts = [];
  r.game = initial(Math.max(2, online(r).length));
  r.game.reader = online(r)[0]?.id;
  startFoe(stageFor(r.level, r.game), r.game, Date.now());
  r.retryAt = Date.now();
  r.rev++;
  for (const q of r.players) {
    q.pos = spawn(q.id);
    q.last = Date.now();
  }
  for (const q of online(r)) send(q.s, { kind: "reset" });
  broadcast(r, "start");
}
function bridge(r) {
  if (!updateBridge(r.level, r.game, online(r))) return;
  const victim = online(r).find((q) => !walkable(r.level, r.game, ...q.pos));
  if (victim) {
    failStage(r, victim.id, "water");
    return;
  }
  broadcast(r, "bridge");
}
wss.on("connection", (s) => {
  let user,
    busy = false,
    lastAuth = 0,
    p,
    r,
    count = 0,
    second = 0;
  const nonce = randomBytes(20).toString("hex");
  send(s, { kind: "config", clientId, nonce });
  const profile = () =>
    send(s, {
      kind: "account",
      name: user.name,
      next: user.next,
      completed: user.completed || [],
      session: user.session,
    });
  s.alive = true;
  s.on("pong", () => (s.alive = true));
  s.on("error", () => s.terminate());
  function fail(error) {
    send(s, { kind: "error", error });
  }
  s.on("message", async (raw) => {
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
      if (busy) return;
      if (["google", "resume", "rename"].includes(m.act)) {
        if (m.act === "google" && now - lastAuth < 1500)
          return fail("Tekrar denemek için biraz bekle.");
        busy = true;
        try {
          if (m.act === "rename") {
            if (!user) return fail("Önce Google ile giriş yap.");
            Object.assign(user, chooseName(user.id, m.name));
          } else user = await account(m, nonce);
          profile();
        } catch (e) {
          fail(e.code ? "Hesaba erişilemiyor." : e.message);
        } finally {
          busy = false;
          if (m.act === "google") lastAuth = now;
        }
        return;
      }
      if (m.act === "logout") {
        logout(user?.session);
        user = null;
        send(s, { kind: "logout" });
        return;
      }
      if (m.act === "list") {
        send(s, {
          kind: "list",
          rooms: [...rooms.values()]
            .filter(
              (v) =>
                v.room.public &&
                v.level === -1 &&
                online(v).length &&
                v.players.length < v.room.limit,
            )
            .slice(0, 40)
            .map((v) => ({
              code: v.code,
              host: online(v)[0].name,
              size: online(v).length,
              limit: v.room.limit,
              start: v.room.start,
              short: !!v.room.route,
            })),
        });
        return;
      }
      if (m.act !== "join") return;
      if (user && !user.name) return fail("Önce bir kullanıcı adı seç.");
      let code = m.code;
      if (code === "") {
        if (rooms.size >= 500) return fail("Sunucu dolu.");
        do {
          code = Array.from(
            { length: 5 },
            () => alphabet[randomInt(alphabet.length)],
          ).join("");
        } while (rooms.has(code));
        const start = Number.isInteger(m.start) && maps[m.start] ? m.start : 0;
        rooms.set(code, {
          code,
          players: [],
          level: -1,
          room: {
            limit: [2, 3, 4].includes(m.limit) ? m.limit : 4,
            public: m.public === true,
            start,
            route:
              m.short === true ? voyage(maps, start, randomInt) : undefined,
            tour: m.short !== true && m.tour !== false,
            voice: m.voice !== false,
            hints: m.hints !== false,
          },
          game: initial(),
          lives: {},
          ghosts: [],
          errors: 0,
          rev: 0,
        });
      }
      r = rooms.get(code);
      if (!r) return fail("Oda bulunamadı.");
      p = r.players.find((q) => q.token === m.token && !q.s);
      if (!p) {
        if (r.players.length >= r.room.limit) return fail("Oda dolu.");
        if (r.level >= 0) return fail("Oyun başladı. Başka bir oda kur.");
        let id = 0;
        while (r.players.some((q) => q.id === id)) id++;
        const name =
          String(m.name || "")
            .replace(/[^\p{L}\p{N} _-]/gu, "")
            .trim()
            .slice(0, 14) || "Gezgin";
        if (user && r.players.some((q) => q.uid === user.id))
          return fail("Bu hesap zaten odada.");
        p = {
          id,
          name: user?.name || "~" + name + " " + (id + 1),
          uid: user?.id,
          pos: spawn(id),
          style: validStyle(m.style),
          token: randomBytes(18).toString("hex"),
        };
        r.players.push(p);
      }
      p.s = s;
      if (r.game.reader == null) r.game.reader = p.id;
      if (
        stageFor(r.level, r.game) &&
        online(r).length >= 2 &&
        online(r).length > r.game.size
      ) {
        retryStage(r);
      }
      p.pos = spawn(p.id);
      p.generation = (p.generation || 0) + 1;
      r.empty = 0;
      r.rev++;
      send(s, { kind: "welcome", token: p.token, code });
      broadcast(r);
      return;
    }
    if (m.act === "rtc" && r.room.voice) {
      const peer = online(r).find((q) => q.id === m.to && q !== p);
      if (peer)
        send(peer.s, { kind: "rtc", from: p.id, desc: m.desc, ice: m.ice });
      return;
    }
    if (["strike", "star", "ward"].includes(m.act)) {
      if (
        m.level !== r.level ||
        !r.game.foe ||
        r.ghosts?.includes(p.id) ||
        online(r).length < 2
      )
        return;
      const result =
        m.act === "ward"
          ? ward(r.game, p, now)
          : strike(
              stageFor(r.level, r.game),
              r.game,
              p,
              m.point,
              now,
              m.act === "star",
            );
      if (result === "shield")
        return send(s, {
          kind: "warning",
          error: "Kalkan kapalı. Önce ada görevinde ilerleyin.",
        });
      if (result) {
        r.rev++;
        broadcast(r, result, { actor: p.id });
      }
      return;
    }
    if (m.act === "pose") {
      if (
        Array.isArray(m.pos) &&
        [5, 21, 25].includes(m.pos.length) &&
        m.pos.every((x) => Number.isFinite(x) && Math.abs(x) < 26)
      ) {
        if (m.level !== r.level || !stageFor(r.level, r.game)) return;
        const isGhost = r.ghosts?.includes(p.id);
        const dest = [m.pos[0], m.pos[2]];
        if (!isGhost && !walkable(r.level, r.game, ...dest)) {
          if (inWater(r.level, r.game, ...dest) && !m.airborne) {
            failStage(r, p.id, "water");
          }
          return;
        }
        p.pos = dest;
        const load =
          r.game.carried[p.id] != null &&
          Array.isArray(m.load) &&
          m.load.length === 3 &&
          m.load.every(Number.isFinite) &&
          m.load[1] >= 0 &&
          m.load[1] <= 3 &&
          canReach(r.level, r.game, p.pos, { x: m.load[0], z: m.load[2] })
            ? m.load
            : null;
        if (!isGhost) {
          bridge(r);
          // Automatic Exit Zone: bringing colored keys unlocks padlocks on the gate; when open, stepping in marks ready!
          const exitIdx = stageFor(r.level, r.game).items.length - 1;
          const exitObj = stageFor(r.level, r.game).items[exitIdx];
          if (
            !r.game.lost &&
            exitObj?.kind === "exit" &&
            Math.hypot(dest[0] - exitObj.x, dest[1] - exitObj.z) < 2.6
          ) {
            const unlockEv = deliverKeys(r.level, r.game, p.id);
            if (unlockEv) {
              r.rev++;
              broadcast(r, unlockEv, { actor: p.id, item: exitIdx });
            }
            if (r.game.open && !r.game.escaped.includes(p.id)) {
              r.game.escaped.push(p.id);
              r.rev++;
              const alive = online(r).filter((q) => !r.ghosts?.includes(q.id));
              if (
                alive.length &&
                alive.every((q) => r.game.escaped.includes(q.id))
              ) {
                const reward = stars(r.room, r.level, maps);
                advance(r);
                broadcast(r, "clear", { actor: p.id, item: exitIdx, reward });
              } else {
                broadcast(r, "escaped", { actor: p.id, item: exitIdx });
              }
            }
          }
        }
        for (const q of online(r))
          if (q !== p)
            send(q.s, {
              kind: "pose",
              bow: !!r.game.foe?.hp && m.bow === true,
              id: p.id,
              pos: m.pos,
              load,
              rotation:
                load &&
                Array.isArray(m.rotation) &&
                m.rotation.length === 4 &&
                m.rotation.every(Number.isFinite) &&
                Math.abs(Math.hypot(...m.rotation) - 1) < 0.001
                  ? m.rotation
                  : null,
              both: m.both === true,
            });
      }
      return;
    }
    if (m.act === "drop") {
      if (
        m.level === r.level &&
        stageFor(r.level, r.game) &&
        !r.ghosts?.includes(p.id)
      ) {
        const dest =
          Array.isArray(m.pos) &&
          m.pos.length === 2 &&
          m.pos.every((n) => Number.isFinite(n) && Math.abs(n) < 14)
            ? m.pos
            : p.pos;
        const ev = dropCrate(r.level, r.game, p, dest, m.height);
        if (ev) {
          r.rev++;
          broadcast(r, ev, { actor: p.id });
        }
      }
      return;
    }
    if (m.act === "fall") {
      if (m.level === r.level && stageFor(r.level, r.game)) {
        failStage(r, p.id, m.reason === "void" ? "void" : "water");
      }
      return;
    }
    if (m.act === "retry") {
      if (stageFor(r.level, r.game) && r.game.lost) {
        retryStage(r);
      }
      return;
    }
    if (m.act === "pull") {
      if (
        m.level === r.level &&
        stageFor(r.level, r.game) &&
        Number.isInteger(m.index) &&
        m.index >= 0 &&
        m.index < stageFor(r.level, r.game).items.length &&
        Number.isFinite(m.progress) &&
        m.progress >= 0 &&
        m.progress <= 1
      ) {
        for (const q of online(r))
          if (q !== p)
            send(q.s, {
              kind: "pull",
              id: p.id,
              level: m.level,
              index: m.index,
              progress: +m.progress.toFixed(3),
            });
      }
      return;
    }
    const a = online(r);
    if (m.act === "style") {
      p.style = validStyle(m.style);
      r.rev++;
      broadcast(r);
      return;
    }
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

    if (
      m.act !== "use" ||
      !stageFor(r.level, r.game) ||
      a.length < 2 ||
      r.ghosts?.includes(p.id) ||
      m.level !== r.level ||
      !Number.isInteger(m.index)
    )
      return;
    const stage = stageFor(r.level, r.game);
    const kind = stage.items[m.index]?.kind;
    if (stage.trial === "crane" && kind === "rune") {
      const crew = a.filter((q) => q !== p && !r.ghosts?.includes(q.id));
      if (stage.route[r.game.done.length] !== m.index)
        return send(s, {
          kind: "warning",
          error: "Önce parlayan feneri bulun.",
        });
      const z = stage.items[m.index].z;
      if (!crew.some((q) => Math.hypot(q.pos[0] + 10.4, q.pos[1] - z) <= 1.12))
        return send(s, {
          kind: "warning",
          error: "Vinci üst kattaki altın halkaya getirin.",
        });
      if (!supportsReady(stage, crew, p.id, m.index))
        return send(s, { kind: "warning", error: "Boş beyaz halkalar var." });
    }
    if (
      (kind === "lock" || kind === "switch") &&
      !supportsReady(
        stage,
        a.filter((q) => !r.ghosts?.includes(q.id) && q.id !== r.game.keeper),
        p.id,
        m.index / 2,
      )
    ) {
      send(s, {
        kind: "warning",
        error: "Beyaz halkaların her birinde bir arkadaşın durmalı.",
      });
      return;
    }
    if (kind === "switch") {
      const [x, z] = stage.gates[m.index / 2];
      if (
        !a.some(
          (q) =>
            q !== p &&
            !r.ghosts?.includes(q.id) &&
            Math.hypot(q.pos[0] - x, q.pos[1] - z - 1.5) <= 1.06,
        )
      ) {
        send(s, {
          kind: "warning",
          error: "Arkadaşın kapının önündeki renkli halkada durmalı.",
        });
        return;
      }
    }
    const event = interact(r.level, r.game, p, m.index);
    if (!event) return;
    if (event === "duel")
      return send(s, { kind: "warning", error: "Önce açık çekirdeğe dokun." });
    if (event === "source")
      return send(s, {
        kind: "warning",
        error: "Önce sol kıyıdaki feneri al.",
      });
    if (event === "alternate" || event === "prepare") {
      send(s, {
        kind: "warning",
        error:
          event === "alternate"
            ? "Sıra arkadaşında."
            : "Önce anahtar ve sandık görevlerini bitirin.",
      });
      return;
    }
    r.rev++;
    const alive = a.filter((q) => !r.ghosts?.includes(q.id));
    if (alive.length && alive.every((q) => r.game.escaped.includes(q.id))) {
      const reward = stars(r.room, r.level, maps);
      advance(r);
      broadcast(r, "clear", { actor: p.id, item: m.index, reward });
    } else broadcast(r, event, { actor: p.id, item: m.index });
  });
  s.on("close", () => {
    if (!p) return;
    p.s = null;
    if (r.game.reader === p.id) r.game.reader = online(r)[0]?.id;
    r.rev++;
    returnPlayerItems(r.game, p.id);
    bridge(r);
    if (!online(r).length) r.empty = Date.now();
    const generation = p.generation;
    function remove() {
      if (p.s || generation !== p.generation) return;
      r.players = r.players.filter((q) => q !== p);
      if (
        stageFor(r.level, r.game) &&
        online(r).length >= 2 &&
        online(r).length < r.game.size
      ) {
        retryStage(r);
        return;
      }
      if (r.level === -1)
        return r.players.length ? broadcast(r) : rooms.delete(r.code);
      r.rev++;

      broadcast(r);
      if (!r.players.length) rooms.delete(r.code);
    }
    const remaining = online(r);
    if (
      remaining.length >= 2 &&
      stageFor(r.level, r.game) &&
      remaining.every((q) => r.game.escaped.includes(q.id))
    ) {
      const reward = stars(r.room, r.level, maps);
      advance(r);
      broadcast(r, "clear", { reward });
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

setInterval(() => {
  for (const r of rooms.values()) {
    const g = r.game;
    if (!stageFor(r.level, r.game) || !g || g.lost || g.open) continue;
    const map = stageFor(r.level, g);
    if (map.trial === "loom" || map.trial === "flight") {
      const event = (map.trial === "loom" ? weave : navigate)(
        map,
        g,
        online(r).filter((p) => !r.ghosts?.includes(p.id)),
        Date.now(),
      );
      if (event) {
        r.rev++;
        broadcast(r, event);
      }
      continue;
    }
    if (map.trial === "migration") {
      const now = Date.now();
      const event = tow(
        map,
        g,
        online(r).filter((p) => !r.ghosts?.includes(p.id)),
        now,
      );
      if (event === "pass" || event === "open") {
        r.rev++;
        broadcast(r, event);
      } else if (event === "float" && now - (r.lastFloat ?? 0) >= 85) {
        r.lastFloat = now;
        for (const p of online(r))
          send(p.s, { kind: "float", level: r.level, float: g.float });
      } else if (event !== "float" && r.lastFloat !== undefined) {
        // Flush the last partial update on stopping, even inside the rate limit.
        delete r.lastFloat;
        for (const p of online(r))
          send(p.s, { kind: "float", level: r.level, float: g.float });
      }
      continue;
    }
    if (g.foe?.hp) {
      const victims = pulse(stageFor(r.level, g), g, online(r), Date.now());
      if (victims) {
        r.rev++;
        for (const p of victims) {
          const left = Math.max(0, (r.lives[p.id] ?? 3) - 1);
          r.lives[p.id] = left;
          if (!left) {
            g.lost = { actor: p.id, reason: "pulse", outOfLives: true };
            break;
          }
        }
        g.pulsed = victims.map((p) => p.id);
        broadcast(
          r,
          g.lost ? "fell" : g.foe.targets.length ? "warningRing" : "shock",
        );
      }
    }
    const event = settle(r.level, g);
    if (event) {
      r.rev++;
      broadcast(r, event);
    }
    if (g.until && Date.now() > g.until) {
      g.song = 0;
      g.last = null;
      g.turn = [];
      g.until = 0;
      r.rev++;
      broadcast(r, "timeout");
    }
  }
}, 32).unref();
