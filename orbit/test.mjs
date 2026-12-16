import { voyage, nextIsland, chapter, stars } from "./voyage.mjs";
import { threaded, weave } from "./loom.mjs";
import { formation, tow, guidance } from "./migration.mjs";
import {
  dial,
  highTide,
  barrier,
  locationOf,
  pulse,
  startFoe,
  strike,
  ward,
} from "./expedition.mjs";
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
    if (m.event === "clear") (p.rewards ??= []).push(m.reward);
    if (m.kind === "float" && p.state?.level === m.level)
      p.state.game.float = m.float;
  });
  ws.on("open", () =>
    p.send({ act: "join", code, token, ...options, name: "Test" }),
  );
  await until(() => p.state || p.error);
  return p;
}
import {
  maps,
  stageFor,
  mirrorAngle,
  spawn,
  initial,
  walkable,
  canReach,
  distance,
  updateBridge,
  interact,
  settle,
  trace,
  inWater,
  dropCrate,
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
  for (const size of [2, 3, 4])
    for (const level of maps.keys()) {
      const map = stageFor(level, { size }),
        game = initial(size),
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
      if (map.gates) {
        for (const [i, [x, z]] of map.gates.entries()) {
          assert.ok(!reachable(level, game).some(([u, v]) => u > -8 && v < z));
          const before = reachable(level, game);
          assert.equal(map.rings[i].length, size - 2);
          for (const [u, v] of map.rings[i])
            assert.ok(
              before.some((p) => distance(p, { x: u, z: v }) < 0.75),
              map.name + " " + i + " " + u + " " + v,
            );
          const o = map.items[2 * i];
          assert.ok(
            reachable(level, game).some((pos) => distance(pos, o) < 0.8),
          );
          assert.ok(interact(level, game, { id: 0, pos: [o.x, o.z] }, 2 * i));
          const pos = [x, z - 1.65];
          assert.ok(
            reachable(level, game).some(
              (p) => distance(p, { x, z: z - 1.65 }) < 0.8,
            ),
          );
          assert.equal(interact(level, game, { id: 0, pos }, 2 * i + 1), null);
          assert.ok(interact(level, game, { id: 1, pos }, 2 * i + 1));
        }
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
for (const [size, short] of [
  [2, false],
  [3, false],
  [4, false],
  [2, true],
])
  test(
    short
      ? "Five islands stay in sync through reconnect, retry and a boss finale"
      : size + " explorers escape all " + maps.length + " islands",
    { timeout: 240000 },
    async (t) => {
      const host = await join("", null, { limit: size, short });
      const route = short ? host.state.room.route : maps.map((_, i) => i);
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
      const layouts = maps.map((_, l) => stageFor(l, { size }));
      const steps = layouts.map((m, l) => {
        if (m.song)
          return (m.reverse ? [...m.song].reverse() : m.song).map((i, j) => [
            j % size,
            i,
          ]);
        const n = m.items.length - 1;
        if (
          m.trial === "flight" ||
          m.trial === "migration" ||
          m.trial === "loom"
        )
          return [];
        if (m.trial === "crane") return m.route.map((i) => [1, i]);
        if (m.trial) {
          if (["sum", "delivery", "pairs"].includes(m.trial))
            return Array.from({ length: n / 2 }, (_, i) => [
              [i % size, i],
              [m.trial === "delivery" ? i % size : (i + 1) % size, n - 1 - i],
            ]).flat();
          if (["compass", "gears"].includes(m.trial)) {
            const g = initial(size),
              steps = [];
            for (let i = 0; i < n; i++) {
              const o = m.items[i];
              for (let j = 0; dial(g, i) && j < 4; j++) {
                const id = steps.length % size;
                steps.push([id, i]);
                interact(l, g, { id, pos: [o.x, o.z] }, i);
              }
            }
            return steps;
          }
          return m.route.map((i, j) => [
            m.trial === "secret" ? 1 + (j % (size - 1)) : j % size,
            i,
          ]);
        }
        if (m.light) {
          for (let code = 0; code < 4 ** n; code++) {
            const angles = Array.from(
              { length: n },
              (_, i) => Math.floor(code / 4 ** i) % 4,
            );
            if (trace(m, angles).solved)
              return angles.flatMap((a, i) =>
                Array.from(
                  {
                    length:
                      (a +
                        4 -
                        Math.round((mirrorAngle(m, {}, i) * 4) / Math.PI)) %
                      4,
                  },
                  () => [i % size, i],
                ),
              );
          }
          assert.fail("No optical route " + l);
        }
        if (m.items[0].kind === "node") {
          for (let mask = 1; mask < 2 ** n; mask++) {
            const g = initial(size),
              actions = [];
            for (let i = 0; i < n; i++)
              if (mask & (1 << i)) {
                const o = m.items[i];
                interact(
                  l,
                  g,
                  { id: actions.length % size, pos: [o.x, o.z] },
                  i,
                );
                actions.push([actions.length % size, i]);
              }
            if (g.open) return actions;
          }
          assert.fail("No circuit solution " + l);
        }
        let crates = 0,
          pads = 0,
          fires = 0;
        return m.items
          .slice(0, -1)
          .map((o, i) => [
            o.kind === "crate"
              ? crates++
              : o.kind === "pad"
                ? pads++
                : o.kind === "fire"
                  ? fires++
                  : m.gates
                    ? i % 2
                    : i % size,
            i,
          ]);
      });
      // Verify live lever pull sync works before completing map 0
      host.send({ act: "pull", level: 0, index: 0, progress: 0.65 });
      await until(() => team[1].pull?.progress === 0.65);
      // Verify per-player 3 hearts: 1st & 2nd falls hurt only that player and return their items; 3rd fall resets team
      const revBeforeFall = host.state.rev;
      host.send({
        act: "pose",
        level: 0,
        pos: [maps[0].items[0].x, 1.6, maps[0].items[0].z, 0, 0],
      });
      host.send({ act: "use", level: 0, index: 0 });
      await until(
        () => host.state.rev > revBeforeFall && host.state.game.bridge,
      );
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
      if (short) assert.deepEqual(team[1].state.room.route, route);
      for (const [step, level] of route.entries()) {
        const sequence = steps[level];
        assert.equal(host.state.level, level);
        assert.equal(host.state.game.size, size);
        async function use(id, index) {
          const obj = layouts[level].items[index],
            prev = host.state.rev;
          if (layouts[level].trial === "crane") {
            const positions = [[-10.4, obj.z], ...layouts[level].rings[index]];
            for (const [j, [x, z]] of positions.entries()) {
              const helper = team[j ? j + 1 : 0];
              helper.send({
                act: "pose",
                level,
                pos: [x, j ? 1.6 : 7.6, z, 0, 0],
              });
              await until(
                () => team[1].pose?.pos[0] === x && team[1].pose?.pos[2] === z,
              );
            }
          }
          if (["switch", "lock"].includes(obj.kind)) {
            for (const [k, [x, z]] of (
              layouts[level].rings?.[index / 2] || layouts[level].support
            ).entries()) {
              team[k + 2].send({ act: "pose", level, pos: [x, 1.6, z, 0, 0] });
              await until(
                () => host.pose?.id === k + 2 && host.pose.pos[0] === x,
              );
            }
          }
          if (obj.kind === "switch") {
            const [x, z] = layouts[level].gates[index / 2];
            team[1].send({ act: "pose", level, pos: [x, 1.6, z + 1.5, 0, 0] });
            await until(
              () => host.pose?.pos[0] === x && host.pose.pos[2] === z + 1.5,
            );
          }
          team[id].send({ act: "pose", level, pos: [obj.x, 1.6, obj.z, 0, 0] });
          if (obj.kind === "pad") {
            team[id].send({
              act: "drop",
              level,
              pos: [obj.x, obj.z],
              height: 0.5,
            });
            await until(() => host.state.game.done.includes(index));
          } else team[id].send({ act: "use", level, index });
          await until(() => host.state.rev > prev);
          await sleep(25);
        }
        const stage = layouts[level];
        if (stage.trial === "flight") {
          for (const [j, target] of stage.course.entries()) {
            stage.rails.forEach(([x, z], i) =>
              team[i].send({
                act: "pose",
                level,
                pos: [x + target[i], 1.58, z, 0, 0],
              }),
            );
            await until(() => host.state.game.done.length > j);
          }
        }
        if (stage.trial === "loom") {
          for (const [j, row] of stage.layouts.entries()) {
            row.forEach(([x, z], i) =>
              team[i].send({ act: "pose", level, pos: [x, 1.58, z, 0, 0] }),
            );
            await until(() => host.state.game.done.length > j * stage.span);
          }
        }
        if (stage.trial === "migration") {
          const started = Date.now();
          while (!host.state.game.open && Date.now() - started < 45000) {
            const { spots } = formation(
              stage,
              host.state.game.float?.distance ?? 0,
            );
            spots.forEach(([x, z], i) =>
              team[i].send({ act: "pose", level, pos: [x, 1.58, z, 0, 0] }),
            );
            await sleep(90);
          }
        }
        let fighter = 0;
        async function duel() {
          while (host.state.game.foe?.hp > barrier(stage, host.state.game)) {
            const f = host.state.game.foe,
              player = team[fighter++ % size],
              hp = f.hp;
            await sleep(410);
            const point = locationOf(stage, f, Date.now());
            player.send({
              act: "pose",
              level,
              pos: [point[0], 1.58, point[2] + 1.25, 0, 0],
            });
            player.send({ act: "strike", level, point });
            await until(() => host.state.game.foe.hp < hp);
          }
        }
        const exitIdx = layouts[level].items.length - 1;
        for (const [id, index] of sequence) {
          if (stage.foe?.boss && host.state.game.done.length) await duel();
          if (stage.trial === "tide")
            while (
              !highTide(index, Date.now()) ||
              !highTide(index, Date.now() + 350)
            )
              await sleep(65);
          await use(id, index);
          // Colored keys must be delivered to the exit gate locks to unlock them!
          if (layouts[level].items[index].kind === "key") {
            const exitObj = layouts[level].items[exitIdx];
            const prev = host.state.rev;
            team[id].send({
              act: "pose",
              level,
              pos: [exitObj.x, 1.6, exitObj.z, 0, 0],
            });
            await until(() => host.state.rev > prev);
            await sleep(20);
          }
        }
        if (stage.foe) await duel();
        assert.ok(host.state.game.open, "Map " + level + " should open");
        for (let i = 0; i < size; i++) {
          if (host.state.level !== level) break;
          if (host.state.game.escaped.includes(i)) continue;
          const exitObj = layouts[level].items[exitIdx];
          const prev = host.state.rev;
          team[i].send({
            act: "pose",
            level,
            pos: [exitObj.x, 1.6, exitObj.z, 0, 0],
          });
          await until(
            () => host.state.rev > prev || host.state.level !== level,
          );
          await sleep(25);
        }
        await until(
          () => host.state.level === (route[step + 1] ?? maps.length),
        );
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
  // Verify crate drop on ground and delayed contact with copper pad (map 2: Korsan Rıhtımı)
  const g2 = initial();
  const c0 = maps[2].items[0],
    p0 = maps[2].items[2];
  assert.equal(interact(2, g2, { id: 0, pos: [c0.x, c0.z] }, 0), "hit");
  assert.equal(g2.carried[0], 0);

  assert.equal(dropCrate(2, g2, { id: 0, pos: [-4, 4] }, [-4, 4]), "drop");
  assert.deepEqual(g2.cratePos[0], [-4, 4]);
  settle(2, g2, Date.now() + 1000);
  assert.equal(interact(2, g2, { id: 0, pos: [-4, 4] }, 0), "hit");
  assert.equal(
    dropCrate(2, g2, { id: 0, pos: [p0.x, p0.z] }, [p0.x, p0.z], 1, 1000),
    "drop",
  );
  assert.equal(settle(2, g2, 1200), null);
  assert.equal(g2.done.length, 0);
  settle(2, g2, 1500);
  assert.ok(g2.done.includes(0) && g2.done.includes(2));
});

test("Lamp paths stop at obstacles and never count bypassed mirrors", () => {
  for (const map of maps.filter((m) => m.light)) {
    assert.equal(trace(map, {}).solved, false);
    const angles = map.theme === "port" ? [3, 1] : [1, 1, 3, 3];
    const result = trace(map, angles);
    assert.ok(result.solved);
    assert.equal(result.hits.length, map.items.length - 1);
    const [x, z] = map.light;
    assert.equal(
      trace({ ...map, walls: [[x + 0.6, z, 0.2, 3]] }, angles).solved,
      false,
    );
  }
});
test("Sand, visible banks and stone rims are safe", () => {
  for (const [i, m] of maps.entries()) {
    if (m.water) assert.equal(inWater(i, initial(), 4, 2.01), false);
    for (const [x, z, r] of m.pits || []) {
      assert.equal(inWater(i, initial(), x, z), true);
      assert.equal(inWater(i, initial(), x + r, z), false);
    }
  }
});

test("Tower switch requires a partner on its matching pressure ring", async (t) => {
  const host = await join("", null, { start: 6, tour: false });
  const runner = await join(host.state.code);
  t.after(() => {
    host.ws.close();
    runner.ws.close();
  });
  host.send({ act: "start" });
  await until(() => host.state.level === 6);
  host.send({ act: "pose", level: 6, pos: [-10.4, 7.58, 0, 0, 0] });
  host.send({ act: "use", level: 6, index: 0 });
  await until(() => host.warning);
  assert.match(host.warning.error, /halkada/);
  assert.equal(host.state.game.gate, -1);
});
test("Timed relay and furnaces require distinct players within the time window", () => {
  for (const level of [8, 13]) {
    const g = initial(),
      m = maps[level];
    function use(id, i, t) {
      const o = m.items[i];
      return interact(level, g, { id, pos: [o.x, o.z] }, i, t);
    }
    use(0, 0, 1000);
    use(0, 1, 1100);
    assert.equal(g.done.length, 0);
    use(1, 1, 20000);
    assert.equal(g.done.length, 0);
  }
});

test("Rescale the current puzzle after a teammate leaves without changing other rooms", async (t) => {
  const host = await join("", null, { start: 7, limit: 4 });
  const b = await join(host.state.code),
    c = await join(host.state.code);
  t.after(() => [host, b, c].forEach((p) => p.ws.close()));
  host.send({ act: "start" });
  await until(() => host.state.level === 7);
  assert.equal(host.state.game.size, 3);
  c.send({ act: "leave" });
  await until(() => host.state.game.size === 2);
  assert.equal(host.state.level, 7);
  assert.equal(stageFor(7, host.state.game).items.length, 3);
  assert.equal(stageFor(7, initial(4)).items.length, 5);
});
test("Every stage scales on both additional teammates", () => {
  for (const level of maps.keys()) {
    const scores = [2, 3, 4].map((size) => {
      const m = stageFor(level, { size });
      return (m.support?.length || 0) + m.items.length + (m.song?.length || 0);
    });
    assert.ok(scores[2] > scores[1] && scores[1] > scores[0], maps[level].name);
  }
});

test("Boss shields require puzzle progress, pulses can be escaped and hits have a cooldown", () => {
  const g = initial(3),
    m = stageFor(31, g),
    t = 10000;
  startFoe(m, g, t);
  const p = { id: 0, pos: [0, 1] },
    q = { id: 1, pos: [4, 1] };
  assert.equal(strike(m, g, p, [9, 0, 1], t), null);
  assert.equal(strike(m, g, p, locationOf(m, g.foe, t), t), "impact");
  assert.equal(strike(m, g, p, locationOf(m, g.foe, t + 10), t + 10), null);
  g.foe.hp = barrier(m, g);
  assert.equal(
    strike(m, g, p, locationOf(m, g.foe, t + 1000), t + 1000),
    "shield",
  );
  assert.deepEqual(pulse(m, g, [p, q], t + 7000), []);
  p.pos = [-5, 3];
  assert.deepEqual(pulse(m, g, [p, q], g.foe.next), [q]);
});

test("Light arrows have range and recovery, ward protects one player for one pulse", () => {
  const g = initial(2),
    m = stageFor(31, g),
    t = 10000;
  startFoe(m, g, t);
  const p = { id: 0, pos: [0, 15] },
    q = { id: 1, pos: [4, 1] },
    f = g.foe;
  assert.equal(strike(m, g, p, locationOf(m, f, t), t, true), null);
  p.pos[1] = 9;
  assert.equal(strike(m, g, p, locationOf(m, f, t), t), null);
  assert.equal(strike(m, g, p, locationOf(m, f, t), t, true), "impact");
  assert.equal(f.shot.actor, p.id);
  assert.equal(strike(m, g, p, locationOf(m, f, t + 900), t + 900, true), null);
  assert.equal(ward(g, p, t + 900), null);
  pulse(m, g, [p, q], f.next);
  assert.equal(ward(g, p, f.next - 400), "ward");
  assert.equal(ward(g, p, f.next - 100), null);
  assert.deepEqual(pulse(m, g, [p, q], f.next), [q]);
  pulse(m, g, [p, q], f.next);
  assert.deepEqual(pulse(m, g, [p, q], f.next), [p, q]);
});

test("Shipyard requires a real operator and separate counterweights before launch", async (t) => {
  const level = maps.findIndex((m) => m.trial === "crane");
  const captain = await join("", null, { start: level, limit: 3 });
  const crew = [captain];
  t.after(() => crew.forEach((p) => p.ws.close()));
  for (let j = 1; j < 3; j++) crew.push(await join(captain.state.code));
  captain.send({ act: "start" });
  await until(() => captain.state.level === level);
  const stage = stageFor(level, captain.state.game);
  const { x, z } = stage.items[0];
  const pose = (p, x, z) =>
    p.send({ act: "pose", level, pos: [x, x < -8 ? 7.6 : 1.6, z, 0, 0] });
  const launch = () => captain.send({ act: "use", level, index: 0 });
  pose(captain, x, z);
  launch();
  await until(() => captain.warning?.error.includes("Vinci"));
  pose(crew[1], -10.4, z);
  await until(() => captain.pose?.pos[0] === -10.4);
  launch();
  await until(() => captain.warning?.error.includes("beyaz"));
  assert.deepEqual(captain.state.game.done, []);
  pose(crew[2], ...stage.rings[0][0]);
  await until(() => captain.pose?.pos[0] === -2);
  launch();
  await until(() => captain.state.game.done.length === 1);
  assert.ok(captain.state.game.launched[0]);
});

test("Wardrobe syncs new cosmetics, clears unknown pets and preserves them on reconnect", async (t) => {
  const look = { color: "cherry", hat: "captain", back: "orbit", pet: "manta" };
  const host = await join("", null, { style: look });
  const crew = [host];
  t.after(() => crew.forEach((p) => p.ws.close()));
  const partner = await join(host.state.code);
  crew.push(partner);
  assert.deepEqual(partner.state.players[0].style, look);
  partner.send({ act: "style", style: { ...look, pet: "unknown" } });
  await until(() => host.state.players[1]?.style.hat === "captain");
  assert.equal(host.state.players[1].style.pet, "none");
  host.send({ act: "style", style: { ...look, pet: "dragon", hat: "sprout" } });
  await until(() => partner.state.players[0].style.pet === "dragon");
  const token = host.welcome.token;
  host.ws.close();
  await until(() => !partner.state.players[0].on);
  const resumed = await join(host.state.code, token);
  crew.push(resumed);
  assert.equal(resumed.state.players[0].style.pet, "dragon");
});

test("Migration pauses with missing guides and cannot skip arches", () => {
  const level = maps.findIndex((m) => m.trial === "migration");
  for (const size of [2, 3, 4]) {
    const g = initial(size),
      m = stageFor(level, g);
    let now = 1000;
    const [x, z] = formation(m, 0).spots[0];
    assert.ok(guidance(m, g, 0, x, z + 3, 0).startsWith("↑"));
    assert.ok(guidance(m, g, 0, x, z + 3, Math.PI / 2).startsWith("→"));
    assert.ok(guidance(m, g, 0, x, z + 3, Math.PI).startsWith("↓"));
    const crew = () =>
      formation(m, g.float?.distance ?? 0).spots.map((pos, id) => ({
        id,
        pos,
      }));
    tow(m, g, crew(), now);
    tow(m, g, crew().slice(1), (now += 200));
    assert.equal(g.float.distance, 0);
    tow(m, g, crew(), (now += 50000));
    assert.ok(g.float.distance > 0 && g.float.distance < 0.22);
    const stop = g.float.distance;
    tow(
      m,
      g,
      crew().map((p) => ({ ...p, pos: [0, -9] })),
      (now += 100),
    );
    assert.equal(g.float.distance, stop);
    assert.equal(interact(level, g, { id: 0, pos: m.points[1] }, 0), null);
    for (let i = 0; i < 400 && !g.open; i++) tow(m, g, crew(), (now += 100));
    assert.deepEqual(g.done, m.route);
    assert.equal(g.open, true);
  }
});

test("Threading needs each strand held across its star, not just a single endpoint", () => {
  const level = maps.findIndex((m) => m.trial === "loom");
  for (const size of [2, 3, 4]) {
    const g = initial(size),
      m = stageFor(level, g),
      row = m.layouts[0];
    const crew = row.map((pos, id) => ({ id, pos }));
    assert.equal(threaded(row[0], row[0], m.items[0]), false);
    assert.equal(
      threaded(row[0], [m.items[0].x, m.items[0].z], m.items[0]),
      false,
    );
    assert.equal(weave(m, g, crew, 100), "align");
    assert.equal(weave(m, g, crew, 900), undefined);
    assert.equal(weave(m, g, crew.slice(1), 1000), "slip");
    assert.equal(g.done.length, 0);
    assert.equal(weave(m, g, crew, 1300), "align");
    assert.equal(weave(m, g, crew, 2400), "pattern");
    assert.equal(g.done.length, size - 1);
  }
});

test("All openers can lead into five unique islands, including both bosses", () => {
  for (const start of maps.keys())
    for (const pick of [() => 0, (n) => n - 1]) {
      const route = voyage(maps, start, pick),
        room = { start, route };
      assert.equal(route.length, 5);
      assert.equal(new Set(route).size, 5);
      assert.ok(maps[route.at(-1)].foe?.boss);
      assert.equal(stars(room, route.at(-1), maps), 250);
      assert.equal(nextIsland(room, -1, maps.length), start);
      for (const [i, level] of route.entries()) {
        assert.ok(chapter(room, level, maps).startsWith(i + 1 + "/5"));
        assert.equal(
          nextIsland(room, level, maps.length),
          route[i + 1] ?? maps.length,
        );
      }
    }
});

test("Migration pauses on disconnect, resumes with the same route and resizes on leave", async (t) => {
  const level = maps.findIndex((m) => m.trial === "migration");
  const a = await join("", null, {
    limit: 3,
    start: level,
    short: true,
    voice: false,
  });
  const crew = [a];
  t.after(() => crew.forEach((p) => p.ws.close()));
  const route = a.state.room.route;
  const b = await join(a.state.code),
    c = await join(a.state.code);
  crew.push(b, c);
  a.send({ act: "start" });
  await until(() => a.state.level === level);
  const pose = (p, x) =>
    p.send({ act: "pose", level, pos: [x, 1.6, 6.8, 0, 0] });
  pose(a, -3.35);
  pose(b, 0);
  pose(c, 3.35);
  await until(() => a.state.game.float?.distance > 0.2);
  c.ws.close();
  await until(() => !a.state.players[2].on);
  await sleep(220);
  const distance = a.state.game.float.distance;
  await sleep(300);
  assert.equal(a.state.game.float.distance, distance);
  const recovered = await join(a.state.code, c.welcome.token);
  crew.push(recovered);
  assert.deepEqual(recovered.state.room.route, route);
  const current = formation(stageFor(level, a.state.game), distance).spots;
  for (const [i, p] of [a, b, recovered].entries()) {
    const [x, z] = current[i];
    p.send({ act: "pose", level, pos: [x, 1.6, z, 0, 0] });
  }
  await until(() => a.state.game.float.distance > distance + 0.15);
  recovered.send({ act: "leave" });
  await until(() => a.state.game.size === 2);
  assert.deepEqual(a.state.room.route, route);
  assert.equal(a.state.game.done.length, 0);
  pose(a, -1.68);
  pose(b, 1.68);
  await until(() => a.state.game.float?.distance > 0.15);
});

for (const trial of ["flight", "loom"])
  test(
    "Rejoin " + trial + " cancels an interrupted lock and keeps the route",
    async (t) => {
      const level = maps.findIndex((m) => m.trial === trial);
      const a = await join("", null, { limit: 4, start: level, short: true });
      const crew = [a];
      t.after(() => crew.forEach((p) => p.ws.close()));
      const b = await join(a.state.code),
        c = await join(a.state.code);
      crew.push(b, c);
      a.send({ act: "start" });
      await until(() => a.state.level === level);
      const late = await join(a.state.code);
      crew.push(late);
      assert.match(late.error.error, /başladı/);
      const map = stageFor(level, a.state.game);
      const positions =
        map.layouts?.[0] ??
        map.rails.map(([x, z], i) => [x + map.course[0][i], z]);
      const place = (p, [x, z]) =>
        p.send({ act: "pose", level, pos: [x, 1.6, z, 0, 0] });
      positions.forEach((point, i) => place(crew[i], point));
      await until(() => a.state.game.alignAt != null);
      place(b, [0, 11]);
      await until(() => a.state.game.alignAt == null);
      place(b, positions[1]);
      await until(() => a.state.game.alignAt != null);
      c.ws.close();
      await until(() => !a.state.players[2].on && a.state.game.alignAt == null);
      await sleep(1150);
      assert.equal(a.state.game.done.length, 0);
      const d = await join(a.state.code, c.welcome.token);
      crew.push(d);
      assert.deepEqual(d.state.room.route, a.state.room.route);
      place(d, positions[2]);
      await until(() => a.state.game.done.length > 0);
    },
  );

test("Airship pays the waiting crew once if the last explorer disconnects at the exit", async (t) => {
  const level = maps.findIndex((m) => m.trial === "flight");
  const a = await join("", null, { start: level, tour: false });
  const crew = [a];
  t.after(() => crew.forEach((p) => p.ws.close()));
  crew.push(await join(a.state.code), await join(a.state.code));
  a.send({ act: "start" });
  await until(() => a.state.level === level);
  const m = stageFor(level, a.state.game);
  for (const [j, target] of m.course.entries()) {
    m.rails.forEach(([x, z], i) =>
      crew[i].send({ act: "pose", level, pos: [x + target[i], 1.58, z, 0, 0] }),
    );
    await until(() => a.state.game.done.length > j);
  }
  const { x, z } = m.items.at(-1);
  for (const p of crew.slice(0, 2))
    p.send({ act: "pose", level, pos: [x, 1.6, z, 0, 0] });
  await until(() => a.state.game.escaped.length === 2);
  crew[2].ws.close();
  await until(() =>
    crew.slice(0, 2).every((p) => p.state.level === maps.length),
  );
  for (const p of crew.slice(0, 2)) assert.deepEqual(p.rewards, [250]);
});

import { flightGuide } from "./flight.mjs";
test("Flight guidance handles swapped roles and rotated cameras", () => {
  const m = stageFor(
    maps.findIndex((m) => m.trial === "flight"),
    { size: 2 },
  );
  const g = initial(2),
    points = [
      [4, 6],
      [-3, 6],
    ];
  assert.match(flightGuide(m, g, points, 0, 0, true), /^→ İrtifa/);
  assert.match(flightGuide(m, g, points, 0, Math.PI, true), /^← İrtifa/);
  assert.match(flightGuide(m, g, points, 1, 0, true), /^← Dümen/);
  points[0] = [5, 6];
  assert.match(flightGuide(m, g, points, 0, 0, true), /koru/);
  points[1] = [4, 6];
  assert.match(flightGuide(m, g, points, 1, 0, true), /Dümen rayına/);
});
