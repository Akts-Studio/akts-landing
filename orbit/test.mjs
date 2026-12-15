import { test, after, before } from "node:test";
import assert from "node:assert/strict";
import { spawn as startProcess } from "node:child_process";
import { WebSocket } from "ws";
import { setTimeout as sleep } from "node:timers/promises";
const url = process.env.GAME_URL || "ws://127.0.0.1:18976";
let server;
before(async () => {
  if (!process.env.GAME_URL) {
    server = startProcess(process.execPath, ["orbit/server.mjs"], {
      stdio: "inherit",
      env: { ...process.env, PORT: 18976 },
    });
    await sleep(450);
  }
});
after(() => server?.kill());
async function until(fn) {
  for (let i = 0; i < 500; i++) {
    if (fn()) return;
    await sleep(8);
  }
  throw Error("Timeout " + fn);
}
async function join(code = "", token, options = {}) {
  const ws = new WebSocket(url, { origin: "https://yorunge.akts.tr" });
  const p = { ws, send: (m) => ws.send(JSON.stringify(m)) };
  ws.on("message", (raw) => {
    const m = JSON.parse(raw);
    p[m.kind] = m;
  });
  ws.on("open", () =>
    p.send({ act: "join", code, token, ...options, name: "Test" }),
  );
  await until(() => p.state || p.error);
  return p;
}
import {
  maps,
  spawn,
  initial,
  walkable,
  canReach,
  distance,
  updateBridge,
  interact,
} from "./logic.mjs";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join as pathJoin } from "node:path";
test("Names are unique across case variants and locked for 24 hours", async () => {
  const dir = mkdtempSync(pathJoin(tmpdir(), "orbit-"));
  process.env.ORBIT_DATA = dir;
  const { chooseName, finish } = await import("./accounts.mjs");
  try {
    const t = Date.now();
    chooseName("a", "İnci", t);
    assert.throws(() => chooseName("b", "inci", t), /alınmış/);
    assert.throws(() => chooseName("a", "Kuzey", t + 86399999), /24/);
    finish("a", 2);
    assert.deepEqual(chooseName("a", "Kuzey", t + 86400000).completed, [2]);
    assert.equal(chooseName("b", "inci", t + 86400000).name, "inci");
  } finally {
    rmSync(dir, { recursive: true });
  }
});
function reachable(level, state) {
  const seen = new Set(),
    queue = [[0, 11]];
  for (let j = 0; j < queue.length; j++) {
    const [x, z] = queue[j],
      key = x + "," + z;
    if (seen.has(key) || !walkable(level, state, x, z)) continue;
    seen.add(key);
    queue.push([x + 0.5, z], [x - 0.5, z], [x, z - 0.5], [x, z + 0.5]);
  }
  return [...seen].map((key) => key.split(",").map(Number));
}
test("All targets reachable via collision-free paths, bridge needs second player", () => {
  for (const [level, map] of maps.entries()) {
    const game = initial(),
      p = { id: 0, pos: spawn(0) };
    if (map.water) {
      assert.equal(interact(level, game, p, 0), null);
      assert.ok(!reachable(level, game).some(([, z]) => z < 0));
      p.pos = [map.items[0].x, map.items[0].z];
      interact(level, game, p, 0);
      assert.equal(updateBridge(level, game, [p]), false);
      p.pos = spawn(0);
      assert.ok(updateBridge(level, game, [p]));
      game.bridge = true;
    }
    const ground = reachable(level, game);
    for (const o of map.items)
      assert.ok(
        ground.some(
          (pos) => distance(pos, o) < 1.6 && canReach(level, game, pos, o),
        ),
        map.name + " " + o.label,
      );
  }
});
for (const size of [2, 3, 4])
  test(
    size + " explorers escape all twenty maps",
    { timeout: 120000 },
    async (t) => {
      const host = await join("", null, { limit: size });
      const team = [host],
        code = host.state.code;
      t.after(() => team.forEach((p) => p.ws.close()));
      host.send({ act: "start" });
      await sleep(35);
      assert.equal(host.state.level, -1);
      for (let i = 1; i < size; i++) team.push(await join(code));
      const extra = await join(code);
      assert.match(extra.error.error, /dolu/);
      extra.ws.close();
      host.send({ act: "start" });
      await until(() => host.state.level === 0);
      const old = team[1];
      old.ws.close();
      await until(() => !host.state.players[1].on);
      team[1] = await join(code, old.welcome.token);
      await until(() => host.state.players[1].on);
      host.send({ act: "rtc", to: 1, ice: { candidate: "test" } });
      await until(() => team[1].rtc);
      assert.equal(team[1].rtc.from, 0);
      const steps = [
        // 0 Yel Değirmeni
        [[0, 0], [1, 1]],
        // 1 Kayıp Koru
        [[0, 0], [1, 1], [0, 2]],
        // 2 Korsan Rıhtımı
        [[0, 0], [1, 1], [0, 2], [1, 3]],
        // 3 Ay Tapınağı
        [[0, 0], [1, 1], [1, 1], [1, 1], [0, 2], [0, 2]],
        // 4 Çan Kulesi
        [[0, 0], [1, 2], [0, 1], [1, 2], [0, 0]],
        // 5 Donmuş Boğaz
        [[0, 0], [1, 1], [0, 2], [0, 3]],
        // 6 Kızıl Labirent
        [[0, 0], [1, 1], [0, 2], [0, 2], [0, 2], [1, 3]],
        // 7 Güneş Kalesi
        [[0, 0], [1, 1], [1, 2], [0, 3], [1, 4]],
        // 8 Mercan Geçidi
        [[0, 0], [1, 1], [0, 2], [1, 3]],
        // 9 Zümrüt Bahçe
        [[0, 0], [1, 1], [0, 2], [1, 3], [0, 4], [0, 4]],
        // 10 Fırtına İskelesi
        [[0, 0], [1, 1], [0, 2], [0, 4], [1, 3], [1, 5]],
        // 11 Kristal Gözlemevi
        [[0, 0], [1, 1], [1, 1], [1, 1], [0, 2], [0, 2], [1, 3]],
        // 12 Yankı Vadisi
        [[0, 3], [1, 4], [0, 0], [1, 1], [0, 2], [1, 0], [0, 2], [1, 1]],
        // 13 Volkan Köprüsü
        [[0, 0], [1, 1], [0, 2], [1, 3]],
        // 14 Buzul Kalesi
        [[0, 0], [0, 2], [1, 1], [1, 3], [0, 4], [1, 5], [1, 5], [1, 5]],
        // 15 Gökyüzü Zirvesi
        [[0, 0], [1, 1], [0, 2], [1, 3], [1, 3], [0, 4], [1, 5]],
        // 16 Sisli Liman
        [[0, 0], [1, 1], [0, 2], [0, 3], [1, 4], [1, 4]],
        // 17 Kehribar Avlu
        [[0, 0], [0, 3], [1, 1], [1, 4], [0, 2], [0, 5], [0, 6], [1, 7]],
        // 18 Yıldız Kulesi
        [[0, 3], [1, 4], [1, 4], [1, 4], [0, 5], [0, 5], [0, 2], [1, 1], [0, 0], [1, 1], [0, 2]],
        // 19 Bulut Hisarı
        [[0, 0], [1, 1], [0, 2], [0, 4], [1, 3], [1, 5], [0, 6], [0, 7], [1, 8]],
      ];
      // Verify live lever pull sync works before completing map 0
      host.send({ act: "pull", level: 0, index: 0, progress: 0.65 });
      await until(() => team[1].pull?.progress === 0.65);
      // Verify per-player 3 hearts: 1st & 2nd falls hurt only that player and return their items; 3rd fall resets team
      const revBeforeFall = host.state.rev;
      host.send({ act: "pose", level: 0, pos: [maps[0].items[0].x, 1.6, maps[0].items[0].z, 0, 0] });
      host.send({ act: "use", level: 0, index: 0 });
      await until(() => host.state.rev > revBeforeFall && host.state.game.bridge);
      for (const expectedLives of [2, 1]) {
        const rPrev = host.state.rev;
        team[1].send({ act: "fall", level: 0 });
        await until(
          () =>
            host.state.rev > rPrev &&
            team[1].state.rev > rPrev &&
            host.state.event === "hurt",
        );
        assert.equal(team[1].state.lives, expectedLives);
        assert.equal(host.state.lives, 3);
        assert.equal(host.state.game.lost, null);
      }
      const rThird = host.state.rev;
      team[1].send({ act: "fall", level: 0 });
      await until(
        () =>
          host.state.rev > rThird &&
          team[1].state.rev > rThird &&
          host.state.event === "fell",
      );
      assert.ok(host.state.game.lost);
      assert.equal(team[1].state.lives, 0);
      const revAfterLost = host.state.rev;
      host.send({ act: "retry" });
      await until(
        () =>
          host.state.rev > revAfterLost &&
          team[1].state.rev > revAfterLost &&
          !host.state.game.lost,
      );
      assert.equal(team[1].state.lives, 3);
      assert.equal(host.state.game.bridge, false);
      assert.equal(host.state.game.done.length, 0);
      for (const [level, sequence] of steps.entries()) {
        assert.equal(host.state.level, level);
        async function use(id, index) {
          const obj = maps[level].items[index],
            prev = host.state.rev;
          team[id].send({ act: "pose", level, pos: [obj.x, 1.6, obj.z, 0, 0] });
          team[id].send({ act: "use", level, index });
          await until(() => host.state.rev > prev);
          await sleep(25);
        }
        const exitIdx = maps[level].items.length - 1;
        for (const [id, index] of sequence) {
          await use(id, index);
          // Colored keys must be delivered to the exit gate locks to unlock them!
          if (maps[level].items[index].kind === "key") {
            const exitObj = maps[level].items[exitIdx];
            const prev = host.state.rev;
            team[id].send({ act: "pose", level, pos: [exitObj.x, 1.6, exitObj.z, 0, 0] });
            await until(() => host.state.rev > prev);
            await sleep(20);
          }
        }
        assert.ok(host.state.game.open, "Map " + level + " should open");
        for (let i = 0; i < size; i++) {
          if (host.state.level !== level) break;
          if (host.state.game.escaped.includes(i)) continue;
          const exitObj = maps[level].items[exitIdx];
          const prev = host.state.rev;
          team[i].send({ act: "pose", level, pos: [exitObj.x, 1.6, exitObj.z, 0, 0] });
          await until(() => host.state.rev > prev || host.state.level > level);
          await sleep(25);
        }
        await until(() => host.state.level === level + 1);
      }
      assert.equal(host.state.level, maps.length);
    },
  );
test("Private single map, voice disabled, wrong bell and solo activation rules", async (t) => {
  const host = await join("", null, {
    start: 4,
    limit: 2,
    tour: false,
    voice: false,
  });
  const peer = await join(host.state.code);
  t.after(() => {
    host.ws.close();
    peer.ws.close();
  });
  const guest = new WebSocket(url, { origin: "https://yorunge.akts.tr" });
  t.after(() => guest.close());
  let list;
  guest.on("message", (raw) => {
    const m = JSON.parse(raw);
    if (m.kind === "list") list = m.rooms;
  });
  guest.on("open", () => guest.send(JSON.stringify({ act: "list" })));
  await until(() => list);
  assert.ok(!list.some((r) => r.code === host.state.code));
  host.send({ act: "start" });
  await until(() => host.state.level === 4);
  assert.equal(host.state.room.tour, false);
  host.send({ act: "rtc", to: 1, ice: { candidate: "test" } });
  const bell = maps[4].items[2];
  host.send({ act: "pose", level: 4, pos: [bell.x, 1.6, bell.z, 0, 0] });
  host.send({ act: "use", index: 2, level: 4 });
  await until(() => host.state.event === "wrong");
  assert.equal(host.state.game.song, 0);
  assert.ok(!peer.rtc);
  const g = initial(),
    o = maps[4].items[0];
  interact(4, g, { id: 0, pos: [o.x, o.z] }, 0);
  assert.equal(
    interact(4, g, { id: 0, pos: [bell.x, bell.z] }, 2),
    "alternate",
  );
  // Verify crate drop on ground and drop-snap onto copper pad (map 2: Korsan Rıhtımı)
  const g2 = initial();
  const c0 = maps[2].items[0],
    p0 = maps[2].items[2];
  assert.equal(interact(2, g2, { id: 0, pos: [c0.x, c0.z] }, 0), "hit");
  assert.equal(g2.carried[0], 0);
  const { dropCrate } = await import("./logic.mjs");
  assert.equal(dropCrate(2, g2, { id: 0, pos: [-4, 4] }, [-4, 4]), "drop");
  assert.deepEqual(g2.cratePos[0], [-4, 4]);
  assert.equal(interact(2, g2, { id: 0, pos: [-4, 4] }, 0), "hit");
  assert.equal(dropCrate(2, g2, { id: 0, pos: [p0.x, p0.z] }, [p0.x, p0.z]), "hit");
  assert.ok(g2.done.includes(0) && g2.done.includes(2));
});
