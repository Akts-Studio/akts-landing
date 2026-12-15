import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { world } from "./world.js";
import { createPuzzle } from "./logic.mjs";
test("GLB animation, controller poses and ray selection across all stages", async () => {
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
  assert.ok(jaw.position.y < y - 0.02);
  const players = Array.from({ length: 4 }, (_, id) => ({
    id,
    on: true,
    name: "Kaşif " + id,
  }));
  for (let i = 0; i < 32; i++) {
    const puzzle = createPuzzle(i, () => 0);
    const state = {
      level: i,
      players,
      me: 0,
      pilot: 0,
      guide: 1,
      rule: puzzle.turns[0].rule,
      type: puzzle.type,
      step: 0,
      total: puzzle.turns.length,
    };
    view.update(state);
    loop(150 + i * 50);
    for (let k = 1; k <= 6; k++) {
      const target = new T.Vector3((k - 3.5) * 0.65, 1.07, -2.67).project(cam);
      assert.ok(Math.abs(target.x) < 1 && Math.abs(target.y) < 1);
      const event = {
        clientX: (target.x + 1) * 720,
        clientY: (1 - target.y) * 450,
        pointerId: 1,
      };
      canvas.onpointerdown(event);
      canvas.onpointerup(event);
      assert.equal(picked, k);
    }
    view.update({ ...state, me: 1, clue: "2" });
    loop(172 + i * 50);
  }
  xr.isPresenting = true;
  for (const [i, g] of grip.entries())
    g.dispatchEvent({
      type: "connected",
      data: {
        handedness: i ? "right" : "left",
        gamepad: { buttons: [{ value: 0.8 }] },
      },
    });
  loop(2500);
  assert.equal(packet.pos.length, 21);
  assert.equal(packet.pos[12], 0.8);
  view.pose({ id: 0, pos: packet.pos });
  loop(2600);
  const fingers = [];
  scene.traverseVisible((o) => {
    if (o.name === "finger0L" && o.parent.rotation.x > 0.5) fingers.push(o);
  });
  assert.equal(fingers.length, 2);
  scene.traverseVisible((o) =>
    assert.ok(o.matrixWorld.elements.every(Number.isFinite)),
  );
  view.update({ level: 32, players, me: 0 });
  loop(2700);
});
