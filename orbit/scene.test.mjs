import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { world } from "./world.js";
import { maps, initial, stageFor } from "./logic.mjs";
test("GLB animation, controller poses and object interaction across all stages", async () => {
  const noop = () => {};
  const ctx = new Proxy(
    { createRadialGradient: () => ({ addColorStop: noop }) },
    { get: (o, k) => o[k] ?? noop },
  );
  Object.assign(globalThis, {
    document: { createElement: () => ({ getContext: () => ctx }) },
    addEventListener: noop,
    innerWidth: 1440,
    innerHeight: 900,
    devicePixelRatio: 1,
    matchMedia: () => ({ matches: false }),
  });
  const loader = {
    async loadAsync(file) {
      const data = await readFile("public/yorunge/" + file);
      return new GLTFLoader().parseAsync(
        data.buffer.slice(data.byteOffset, data.byteOffset + data.length),
        "",
      );
    },
  };
  let loop,
    scene,
    cam,
    level = 0,
    picked,
    packet;
  const hand = [new T.Group(), new T.Group()],
    grip = [new T.Group(), new T.Group()];
  const xr = {
    isPresenting: false,
    setFramebufferScaleFactor: noop,
    getController: (i) => hand[i],
    getControllerGrip: (i) => grip[i],
    addEventListener: noop,
    getSession: () => ({ inputSources: [] }),
  };
  const renderer = {
    xr,
    setPixelRatio: noop,
    setSize: noop,
    setAnimationLoop: (f) => (loop = f),
    render: (s, c) => {
      scene = s;
      cam = c;
      s.updateMatrixWorld(true);
    },
  };
  const canvas = { setPointerCapture: noop };
  const view = await world(
    canvas,
    (m) => (packet = m),
    { volume: () => level, position: noop },
    (id) => (picked = id),
    { loader, renderer },
  );
  loop(20);
  const jaw = scene.getObjectByName("jaw");
  assert.ok(jaw);
  const y = jaw.position.y;
  level = 1;
  loop(100);
  assert.ok(jaw.position.y < y - 0.005);
  assert.ok(jaw.rotation.x > 0.1);
  const players = Array.from({ length: 4 }, (_, id) => ({
    id,
    on: true,
    name: "Kaşif " + id,
  }));
  for (const size of [2, 3, 4])
    for (let i = 0; i < maps.length; i++) {
      view.update({
        level: i,
        me: 1,
        players,
        game: initial(size),
        room: { hints: true },
      });
      loop(200 + i * 180);
      assert.equal(picked, "");
      const o = stageFor(i, { size }).items[0];
      cam.parent.position.set(o.x, 0, o.z);
      loop(255 + i * 180);
      view.use();
      assert.equal(packet.act, "use");
      assert.equal(packet.index, 0);
      scene.traverseVisible((o) =>
        assert.ok(o.matrixWorld.elements.every(Number.isFinite)),
      );
    }
  xr.isPresenting = true;
  for (const [i, g] of grip.entries())
    g.dispatchEvent({
      type: "connected",
      data: {
        handedness: i ? "right" : "left",
        gamepad: {
          buttons: [
            { value: 0.8 },
            { value: 0.9 },
            { value: 0 },
            { touched: true },
          ],
        },
      },
    });
  loop(4500);
  assert.equal(packet.pos.length, 25);
  assert.equal(packet.pos[12], 0.8);
  assert.equal(packet.pos[13], 0.9);
  view.pose({ id: 0, pos: packet.pos });
  view.pull({ id: 0, level: maps.length - 1, index: 0, progress: 0.7 });
  loop(4600);
  const fingers = [];
  scene.traverseVisible((o) => {
    if (o.name === "vrFinger0L" && o.parent.rotation.y > 0.5) fingers.push(o);
  });
  assert.equal(fingers.length, 2);
  view.jump();
  loop(4640);
  assert.ok(cam.parent.position.y > 0);
  scene.traverseVisible((o) =>
    assert.ok(o.matrixWorld.elements.every(Number.isFinite)),
  );
  const game = initial();
  const state = { level: 2, me: 1, players, game, room: { hints: true } };
  view.update(state);
  cam.parent.position.set(-10, 0, 9);
  grip[0].position.set(-0.3, 0.8, -0.45);
  grip[1].position.set(2, 1, 0);
  loop(4800);
  hand[0].dispatchEvent({ type: "selectstart" });
  assert.equal(packet.act, "use");
  assert.equal(packet.index, 0);
  game.carried[1] = 0;
  view.update(state);
  grip[0].position.y += 0.5;
  loop(4900);
  assert.equal(packet.both, false);
  assert.ok(
    Math.abs(packet.load[0] + 10) < 0.01 && Math.abs(packet.load[2] - 8) < 0.01,
  );
  assert.ok(packet.load[1] > 0.4 && packet.load[1] <= 0.5);
  // Rotating the wrist around a corner must not move the grabbed point.
  grip[0].rotation.y = Math.PI / 3;
  loop(5000);
  const contact = new T.Vector3(-0.3, 0.8 - 0.545, 0.55)
    .applyQuaternion(new T.Quaternion().fromArray(packet.rotation))
    .add(new T.Vector3().fromArray(packet.load));
  contact.y += 0.545;
  assert.ok(
    contact.distanceTo(grip[0].getWorldPosition(new T.Vector3())) < 0.001,
  );
  assert.ok(Math.abs(packet.load[0] + 10) > 0.1);
  grip[0].rotation.y = 0;
  loop(5100);
  grip[1].position.set(0.3, 1.3, -0.45);
  hand[1].dispatchEvent({ type: "squeezestart" });
  loop(5200);
  assert.equal(packet.both, true);
  grip[1].position.y += 0.3;
  loop(5300);
  assert.ok(Math.abs(packet.rotation[2]) > 0.18);
  const beforeTransfer = packet.load;
  hand[0].dispatchEvent({ type: "selectend" });
  loop(5400);
  assert.deepEqual(
    packet.load.map((v) => v.toFixed(3)),
    beforeTransfer.map((v) => v.toFixed(3)),
  );
  assert.equal(packet.both, false);
  hand[1].dispatchEvent({ type: "squeezeend" });
  assert.equal(packet.act, "drop");
  assert.ok(packet.height > 0.4);
  assert.ok(Math.abs(packet.pos[0] - beforeTransfer[0]) < 0.001);
  view.update({ level: maps.length, players, me: 0 });
  loop(5500);
});
