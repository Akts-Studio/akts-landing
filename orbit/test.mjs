import { test, after, before } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { WebSocket } from "ws";
import { setTimeout as sleep } from "node:timers/promises";
const url = process.env.GAME_URL || "ws://127.0.0.1:18976";
let server;
before(async () => {
  if (!process.env.GAME_URL) {
    server = spawn(process.execPath, ["orbit/server.mjs"], {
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
async function join(code = "", token) {
  const ws = new WebSocket(url, { origin: "https://yorunge.akts.tr" });
  const p = { ws, send: (m) => ws.send(JSON.stringify(m)) };
  ws.on("message", (raw) => {
    const m = JSON.parse(raw);
    p[m.kind] = m;
  });
  ws.on("open", () => p.send({ act: "join", code, token, name: "Test" }));
  await until(() => p.state || p.error);
  return p;
}
function solve(s, c) {
  const a = c.split(" ").map(Number),
    rule = s.rule,
    x = a[0];
  switch (s.type) {
    case 0:
      return x;
    case 1:
      return 7 - x;
    case 2:
      return Number(rule.split(" ").at(-1)) - x;
    case 3:
      return (
        1 +
        ((x +
          5 +
          Number(rule.split(" ").at(-2)) * (rule.endsWith("ileri") ? 1 : -1)) %
          6)
      );
    case 4:
      return a.sort()[s.step];
    case 5:
      return +rule.split(" · ")[1].split(" ")[x - 1];
    case 6:
      return a.reverse()[s.step];
    case 7:
      return a.find((n) => rule.split(" · ")[1].split(" ").includes(String(n)));
  }
}
for (const size of [2, 3, 4])
  test(size + " players", { timeout: 100000 }, async (t) => {
    const team = [await join()];
    t.after(() => team.forEach((p) => p.ws.close()));
    const host = team[0],
      code = host.state.code;
    host.send({ act: "start" });
    await sleep(30);
    assert.equal(host.state.level, -1);
    for (let i = 1; i < size; i++) team.push(await join(code));
    if (size === 4) {
      const extra = await join(code);
      assert.match(extra.error.error, /dolu/);
      extra.ws.close();
    }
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
    host.send({ act: "pose", pos: [0, 1, 2, 3, 4] });
    await until(() => team[1].pose);
    const seen = new Set();
    while (host.state.level < 32) {
      const s = host.state;
      await until(() => team.every((p) => p.state.rev === s.rev));
      const pilot = team[s.pilot],
        guide = team[s.guide];
      assert.notEqual(pilot, guide);
      assert.equal(pilot.state.clue, undefined);
      const answer = solve(s, guide.state.clue);
      assert.ok(answer >= 1 && answer <= 6);
      if (!seen.size) {
        guide.send({ act: "press", rev: s.rev, value: answer });
        await sleep(30);
        assert.equal(host.state.rev, s.rev);
        guide.send({ act: "signal", rev: s.rev });
        await until(() => pilot.state.signal);
        pilot.send({ act: "press", rev: s.rev, value: (answer % 6) + 1 });
        await until(() => host.state.errors === 1);
        seen.add(s.type);
        continue;
      }
      seen.add(s.type);
      pilot.send({ act: "press", rev: s.rev, value: answer });
      await until(() => host.state.rev > s.rev);
      assert.equal(host.state.errors, 1);
      await sleep(10);
    }
    assert.equal(seen.size, 8);
    assert.equal(host.state.level, 32);
  });
