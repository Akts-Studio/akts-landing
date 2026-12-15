import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { world } from "./world.js";
import { maps, initial } from "./logic.mjs";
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
  for (let i = 0; i < maps.length; i++) {
    view.update({
      level: i,
      me: 1,
      players,
      game: initial(),
      room: { hints: true },
    });
    loop(200 + i * 180);
    assert.equal(picked, "");
    const o = maps[i].items[0];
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
        gamepad: { buttons: [{ value: 0.8 }, { value: 0.9 }, { value: 0 }, { touched: true }] },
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
    if (o.name === "vrFinger0L" && o.parent.rotation.y < -0.5) fingers.push(o);
  });
  assert.equal(fingers.length, 2);
  view.jump();
  loop(4640);
  assert.ok(cam.parent.position.y > 0);
  scene.traverseVisible((o) =>
    assert.ok(o.matrixWorld.elements.every(Number.isFinite)),
  );
  view.update({ level: maps.length, players, me: 0 });
  loop(4700);
});
