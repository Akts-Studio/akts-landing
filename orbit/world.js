import { skyline, boardwalk } from "./archipelago.js";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import {
  maps,
  stages,
  spawn,
  walkable,
  canReach,
  usable,
  distance,
} from "./logic.mjs";
const colors = ["#6ef5ed", "#ffad69", "#c5a0ff", "#b7ed81"];
const vec = () => new T.Vector3();
export async function world(canvas, send, voice, action, platform = {}) {
  const r =
    platform.renderer ??
    new T.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
  r.xr.enabled = true;
  r.xr.setFramebufferScaleFactor(0.9);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(58, 1, 0.035, 220);
  const rig = new T.Group();
  scene.add(rig);
  rig.add(camera);
  const group = (parent) => {
    const g = new T.Group();
    parent.add(g);
    return g;
  };
  const lobby = group(scene),
    play = group(scene),
    sky = group(scene);
  let state,
    island = -1,
    active = false,
    yaw = 0,
    pitch = 0,
    drag,
    prev = 0,
    last = 0,
    terrain,
    frame,
    near = -1,
    label = "",
    stickX = 0,
    stickY = 0;
  const prefs = platform.prefs || { quality: 1, sense: 50, turn: 30 };
  function resize() {
    if (r.xr.isPresenting) return;
    camera.aspect = innerWidth / innerHeight;
    r.setPixelRatio(Math.min(devicePixelRatio, prefs.quality));
    r.setSize(innerWidth, innerHeight, false);
    camera.fov = active ? 72 : 48;
    camera.updateProjectionMatrix();
    if (!active) {
      const tall = camera.aspect <= 1;
      const unit = 8 * Math.tan((camera.fov * Math.PI) / 360);
      lobby.position.set(
        tall ? 0 : unit * 0.44 * camera.aspect,
        tall ? 0.36 : -2.12,
        -8,
      );
      const meadow = lobby.getObjectByName("meadow");
      if (meadow) meadow.rotation.x = tall ? 0.43 : 0;
      lobby.traverse((o) => {
        if (o.name === "contact")
          o.rotation.x = -Math.PI / 2 + (tall ? 0.43 : 0);
      });
      lobby.scale.setScalar(tall ? Math.min(1.14, camera.aspect * 2.45) : 2.12);
    }
  }
  addEventListener("resize", resize);
  resize();
  scene.add(new T.HemisphereLight(0xfff3df, 0xc8adcc, 1.85));
  const sun = new T.DirectionalLight(0xffdfaa, 2.15);
  sun.position.set(6, 8, 5);
  scene.add(sun);
  const fill = new T.DirectionalLight(0x85dbff, 1.25);
  fill.position.set(-5, 4, -6);
  scene.add(fill);
  const dome = new T.Mesh(
    new T.SphereGeometry(150, 36, 18),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        hue: { value: new T.Color(0x32afe8) },
        horizon: { value: new T.Color(0xfff4da) },
      },
      vertexShader:
        "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 v;uniform vec3 hue;uniform vec3 horizon;void main(){
    vec3 d=normalize(v);vec3 c=mix(horizon,hue,smoothstep(-.28,.34,d.y));
    c+=vec3(.38,.27,.17)*pow(max(0.,dot(d,normalize(vec3(.86,.38,-1.)))),13.);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`,
    }),
  );
  sky.add(dome);
  scene.fog = new T.FogExp2(0xb2e5ee, 0.017);
  const spin = skyline(sky, lobby);
  resize();
  const loader = platform.loader ?? new GLTFLoader();
  const [gate, pilot] = await Promise.all(
    ["gate", "pilot"].map(
      async (id) => (await loader.loadAsync(id + ".glb")).scene,
    ),
  );
  // Sculta bakes world coordinates into vertices. Put speaking pivots at the muzzle.
  for (const name of ["jaw", "mouth"]) {
    const part = pilot.getObjectByName(name);
    part.geometry = part.geometry.clone();
    part.geometry.computeBoundingBox();
    part.geometry.boundingBox.getCenter(part.position);
    part.geometry.center();
  }
  const avatars = [],
    poses = new Map();
  function explorer(id) {
    const g = group(scene),
      body = pilot.clone(),
      head = group(g);
    head.position.y = 1.61;
    g.add(body);
    const shadow = new T.Mesh(
      new T.CircleGeometry(0.48, 24),
      new T.MeshBasicMaterial({
        color: 0x233824,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      }),
    );
    shadow.name = "contact";
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.033;
    g.add(shadow);
    const parts = [];
    body.traverse((o) => {
      if (o.isMesh) parts.push(o);
    });
    const limbs = ["L", "R"].map((k, j) => {
      const side = j ? 1 : -1,
        arm = group(g),
        leg = group(g),
        glove = group(arm);
      arm.position.set(side * 0.255, 1.22, 0);
      leg.position.set(side * 0.115, 0.707, 0);
      glove.position.set(0.027 * side, -0.445, 0.055);
      const digits = Array.from({ length: 5 }, () => {
        const d = group(glove);
        d.position.set(0, -0.074, 0.02);
        return d;
      });
      return { arm, leg, glove, digits, side };
    });
    function parent(o, g) {
      g.updateWorldMatrix(true, false);
      g.attach(o);
    }
    for (const o of parts) {
      const n = o.name;
      if (/^(cape|scarf|arm)/.test(n)) {
        o.material = o.material.clone();
        o.material.color
          .set(colors[id])
          .multiplyScalar(n === "cape" ? 0.38 : 0.56);
      }
      if (/^(glint|light)/.test(n))
        o.material = new T.MeshBasicMaterial({ color: 0xffeda8 });
      if (
        /^(head|eye|ear|tuft|inner|cheek|glint|brow|muzzle|dot|nose|mouth|jaw|goggle|shine|bridge)/.test(
          n,
        )
      )
        parent(o, head);
      const l = limbs[+n.endsWith("R")];
      if (/^(arm|wrist|bracer)/.test(n)) parent(o, l.arm);
      if (/^(leg|boot|sole|strapBoot)/.test(n)) parent(o, l.leg);
      if (/^hand/.test(n)) parent(o, l.glove);
      if (/^(finger|tip|thumb)/.test(n))
        parent(o, l.digits[Number(n.match(/[0-3]/)?.[0] ?? 4)]);
    }
    const badge = panel(g, 1.07, 0.275, 384, 88);
    badge.m.position.y = 2.16;
    const jaw = head.getObjectByName("jaw"),
      mouth = head.getObjectByName("mouth");
    const cloak = parts.filter((o) => /^(cape|border|edge)/.test(o.name));
    function animate(t, speed, dt, pos) {
      const amp = voice.volume(id);
      jaw.position.y = T.MathUtils.damp(
        jaw.position.y,
        -0.163 - amp * 0.059,
        21,
        dt,
      );
      mouth.scale.y = 1 + amp * 0.96;
      mouth.position.y = -0.149 - amp * 0.022;
      if (!active) {
        head.rotation.y = 0.15 * Math.sin(t * 1.4 + id);
        head.position.y = 1.61 + 0.009 * Math.sin(t * 2 + id);
      }
      for (const c of cloak)
        c.rotation.x = 0.023 * Math.sin(t * 2.5 + id) + 0.07 * speed;
      limbs.forEach(({ leg, arm, glove, digits, side }, j) => {
        const swing = Math.sin(t * 9) * side * speed;
        leg.rotation.x = swing * 0.59;
        arm.rotation.x = -swing * 0.52 + 0.04 * Math.sin(t * 1.8 + id);
        const off = 5 + j * 8;
        const tracked = pos?.length === 21 && pos[off + 7] >= 0;
        arm.visible = !tracked;
        if (tracked) {
          if (glove.parent !== scene) scene.add(glove);
          glove.position.fromArray(pos, off);
          glove.quaternion.fromArray(pos, off + 3).normalize();
          glove.rotateX(Math.PI / 2);
          glove.visible = g.visible;
        } else if (glove.parent !== arm) {
          arm.add(glove);
          glove.position.set(0.027 * side, -0.445, 0.055);
          glove.quaternion.identity();
        }
        digits.forEach(
          (d, i) =>
            (d.rotation.x = T.MathUtils.damp(
              d.rotation.x,
              tracked
                ? pos[off + 7] * (i === 4 ? 0.45 : 1.22)
                : 0.19 + 0.09 * Math.sin(t + i),
              18,
              dt,
            )),
        );
      });
    }
    return { g, head, badge, animate, limbs };
  }
  function panel(parent, w, h, W, H) {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const tx = new T.CanvasTexture(c);
    tx.colorSpace = T.SRGBColorSpace;
    tx.anisotropy = 4;
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: tx, transparent: true }),
    );
    parent.add(m);
    const ctx = c.getContext("2d");
    function bg(color = "#091928f5", stroke = "#76e4d8") {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = color;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(4, 4, W - 8, H - 8, Math.min(28, H / 4));
      ctx.fill();
      ctx.stroke();
    }
    function text(str, y, size, color = "#fff1d7") {
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "bold " + size + "px system-ui";
      ctx.fillText(str, W / 2, y, W * 0.93);
      tx.needsUpdate = true;
    }
    return { m, bg, text };
  }
  for (let i = 0; i < 4; i++) avatars.push(explorer(i));
  const keys = new Set();
  const hud = panel(camera, 1.32, 0.28, 1188, 252);
  hud.m.position.set(0, -0.42, -1.5);
  hud.m.visible = false;
  hud.m.renderOrder = 9;
  hud.m.material.depthTest = false;
  function center() {
    const [x, z] = active ? spawn(state.me) : [0, 0];
    rig.position.set(x, 0, z);
    const lever =
      active &&
      maps[state.level].water &&
      !state.game.bridge &&
      maps[state.level].items[0];
    yaw =
      lever && camera.aspect < 0.92 && !r.xr.isPresenting
        ? Math.atan2(x - lever.x, z - lever.z)
        : 0;
    pitch = active ? -0.1 : 0;
    rig.rotation.y = yaw;
    camera.position.set(0, active && !r.xr.isPresenting ? 1.58 : 0, 0);
    camera.rotation.set(pitch, 0, 0);
  }
  function update(s) {
    state = s;
    const was = active;
    active = !!s && s.level >= 0 && s.level < stages;
    play.visible = active;
    lobby.visible = !active;
    if (active && island !== s.level) {
      island = s.level;
      poses.clear();
      if (terrain) {
        terrain.traverse((m) => {
          if (m.isInstancedMesh) m.dispose();
          if (m.userData.private) m.material.dispose();
        });
        play.remove(terrain);
      }
      terrain = group(play);
      frame = boardwalk(terrain, island, gate);
      center();
      resize();
      dome.material.uniforms.hue.value.set(
        [
          0x32afe8, 0x62cbc5, 0x259fdc, 0x383582, 0xec8263, 0x77cbed, 0xc8503b,
          0xffaa47,
        ][island],
      );
      dome.material.uniforms.horizon.value.set(
        island === 3 ? 0xb78cdd : 0xfff4da,
      );
    } else if (!active && was) {
      center();
      resize();
      island = -1;
      action("");
    }
    avatars.forEach(({ g, head, badge, animate }, i) => {
      const p = s?.players.find((x) => x.id === i && x.on);
      g.visible = active ? !!p && i !== s.me : s ? !!p : i === 0;
      if (!g.visible) {
        animate(0, 0, 0.1, null);
        poses.delete(i);
        return;
      }
      if (!active) {
        head.rotation.set(0, 0, 0);
        lobby.add(g);
        g.getObjectByName("contact").rotation.x =
          -Math.PI / 2 + (camera.aspect <= 1 ? 0.43 : 0);
        const slots = s?.players.filter((p) => p.on) || [];
        const at =
          slots.findIndex((p) => p.id === i) - (slots.length - 1) * 0.5;
        g.scale.setScalar(s ? (slots.length > 3 ? 0.57 : 0.73) : 1);
        g.position.set(s ? at * (slots.length > 3 ? 0.69 : 0.87) : 0, 0, 0);
        g.rotation.y = s ? 0 : -0.23;
      } else {
        scene.add(g);
        g.getObjectByName("contact").rotation.x = -Math.PI / 2;
        g.scale.setScalar(0.98);
        if (!poses.has(i)) {
          const [x, z] = spawn(i);
          g.position.set(x, 0, z);
        }
      }
      badge.m.visible = !!p;
      if (p) {
        badge.bg("#19354b", colors[i]);
        badge.text(p.name, 42, 40, "#fff6da");
      }
    });
    if (active) {
      nearest(true);
      frame(s, 0, poses, camera);
    }
  }
  function nearest(force = false) {
    const pos = [rig.position.x, rig.position.z],
      s = state;
    near = -1;
    let best = Infinity;
    if (s.players.filter((p) => p.on).length >= 2)
      maps[island].items.forEach((o, i) => {
        if (!usable(s.game, o, i, s.me) || !canReach(island, s.game, pos, o))
          return;
        const d = distance(pos, o);
        if (d < best) {
          near = i;
          best = d;
        }
      });
    let text = maps[island].items[near]?.label || "";
    if (near === 0 && s.game.keeper === s.me && s.game.bridge) text = "";
    if (force || text !== label) {
      label = text;
      action(text);
      hud.bg("#163344ef", "#ffe3a9");
      hud.text(maps[island].name, 48, 44, "#ffd65d");
      hud.text(platform.objective?.(s) || maps[island].task, 126, 39);
      hud.text(text ? "Tetik · " + text : "", 201, 47, "#99f4bc");
    }
  }
  function use() {
    if (!active || platform.paused?.()) return;
    nearest();
    if (near >= 0) {
      send({
        act: "pose",
        level: island,
        pos: [rig.position.x, 1.58, rig.position.z, yaw, pitch],
      });
      send({ act: "use", level: island, index: near });
    }
  }
  update(null);
  canvas.onpointerdown = (e) => {
    if (!active || drag) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  canvas.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const f = prefs.sense * 0.00011;
    yaw -= (e.clientX - drag.x) * f;
    pitch = T.MathUtils.clamp(
      pitch - (e.clientY - drag.y) * f * (prefs.invert ? -1 : 1),
      -1.14,
      1.14,
    );
    drag.x = e.clientX;
    drag.y = e.clientY;
  };
  canvas.onlostpointercapture = () => (drag = null);
  const stick = platform.stick;
  if (stick) {
    function move(e) {
      if (!stick.hasPointerCapture(e.pointerId)) return;
      const rect = stick.getBoundingClientRect(),
        r = rect.width / 2;
      const dx = e.clientX - rect.left - r,
        dy = e.clientY - rect.top - r,
        k = Math.max(r * 0.68, Math.hypot(dx, dy));
      stickX = dx / k;
      stickY = dy / k;
      stick.firstElementChild.style.transform =
        "translate(" + stickX * r * 0.61 + "px," + stickY * r * 0.61 + "px)";
    }
    stick.onpointerdown = (e) => {
      stick.setPointerCapture(e.pointerId);
      move(e);
    };
    stick.onpointermove = move;
    stick.onlostpointercapture = () => {
      stickX = stickY = 0;
      stick.firstElementChild.style.transform = "";
    };
  }
  addEventListener("keydown", (e) => {
    if (!active || e.repeat || platform.paused?.()) return;
    keys.add(e.code);
    if (e.code === "KeyE") use();
    if (e.code === "KeyR") center();
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", () => {
    keys.clear();
    stickX = stickY = 0;
    drag = null;
  });
  const grips = [0, 1].map((i) => {
    const grip = r.xr.getControllerGrip(i);
    rig.add(grip);
    grip.addEventListener("connected", (e) => (grip.userData.src = e.data));
    grip.addEventListener("disconnected", () => (grip.userData.src = null));
    return grip;
  });
  [0, 1].map((i) => {
    const h = r.xr.getController(i);
    rig.add(h);
    h.addEventListener("selectstart", use);
    return h;
  });
  r.xr.addEventListener("sessionstart", center);
  r.xr.addEventListener("sessionend", () => {
    center();
    resize();
  });
  let snap = false,
    resetHeld = false;
  const v = vec(),
    q = new T.Quaternion(),
    euler = new T.Euler(0, 0, 0, "YXZ"),
    inv = new T.Matrix4();
  r.setAnimationLoop((ms) => {
    const dt = Math.min(0.06, (ms - prev) / 1000);
    prev = ms;
    const xr = r.xr.isPresenting;
    const reduced = prefs.reduced,
      t = reduced ? 0 : ms * 0.001;
    spin(t);
    hud.m.visible = xr && active;
    if (active) frame(state, t, poses, camera);
    for (const a of avatars)
      if (!active || (!a.g.visible && !xr))
        a.animate(reduced ? 0 : ms * 0.001, 0, dt, null);
    if (active) {
      let x = stickX + +keys.has("KeyD") - +keys.has("KeyA"),
        z = stickY + +keys.has("KeyS") - +keys.has("KeyW");
      if (xr) {
        for (const src of r.xr.getSession().inputSources) {
          const a = src.gamepad?.axes;
          if (!a || a.length < 4) continue;
          if (src.handedness === "left") {
            x = Math.abs(a[2]) > 0.2 ? a[2] : 0;
            z = Math.abs(a[3]) > 0.2 ? a[3] : 0;
          } else {
            if (!snap && Math.abs(a[2]) > 0.7)
              yaw -= (Math.sign(a[2]) * Math.PI * prefs.turn) / 180;
            snap = Math.abs(a[2]) > 0.4;
            const held = src.gamepad.buttons[5]?.pressed;
            if (held && !resetHeld) center();
            resetHeld = held;
          }
        }
      }
      if (platform.paused?.()) {
        x = z = 0;
        keys.clear();
      }
      if (keys.has("ArrowLeft")) yaw += dt * 2.2;
      if (keys.has("ArrowRight")) yaw -= dt * 2.2;
      rig.rotation.y = yaw;
      if (!xr) camera.rotation.x = pitch;
      const pos = rig.position;
      v.set(x, 0, z)
        .clampLength(0, 1)
        .applyQuaternion(rig.quaternion)
        .multiplyScalar(dt * (xr ? 2.8 : 4.65));
      if (walkable(island, state.game, pos.x + v.x, pos.z)) pos.x += v.x;
      if (walkable(island, state.game, pos.x, pos.z + v.z)) pos.z += v.z;
      if (!walkable(island, state.game, pos.x, pos.z)) center();
      nearest();
      camera.updateWorldMatrix(true, false);
      inv.copy(camera.matrixWorld).invert();
      const data = [];
      if (xr)
        for (const side of ["left", "right"]) {
          const grip = grips.find(
            (h) => h.userData.src?.handedness === side && h.visible,
          );
          if (grip) {
            data.push(
              ...grip.getWorldPosition(v).toArray(),
              ...grip.getWorldQuaternion(q).toArray(),
              grip.userData.src.gamepad?.buttons[0]?.value || 0,
            );
          } else data.push(0, 0, 0, 0, 0, 0, 1, -1);
        }
      if (xr) {
        const a = avatars[state.me];
        a.animate(ms * 0.001, 0, dt, [0, 0, 0, 0, 0, ...data]);
        a.limbs.forEach((l) => {
          if (l.glove.parent === scene) l.glove.visible = true;
        });
      }
      if (ms - last > 90) {
        camera.getWorldPosition(v);
        camera.getWorldQuaternion(q);
        euler.setFromQuaternion(q);
        send({
          act: "pose",
          level: island,
          pos: [v.x, v.y, v.z, euler.y, euler.x, ...data].map(
            (n) => +n.toFixed(3),
          ),
        });
        last = ms;
      }
      avatars.forEach(({ g, head, animate, badge }, i) => {
        if (!g.visible) return;
        const pos = poses.get(i);
        if (pos) {
          const [px, py, pz, ry, rx] = pos;
          v.set(px, 0, pz);
          const speed = Math.min(1, g.position.distanceTo(v) * 4);
          g.position.lerp(v, 1 - Math.exp(-dt * 11));
          g.rotation.y = ry + Math.PI;
          head.rotation.y = 0;
          head.rotation.x = -rx;
          head.position.y = 1.61;
          g.scale.setScalar(T.MathUtils.clamp(py / 1.61, 0.82, 1.14));
          animate(ms * 0.001, speed, dt, pos);
        }
        badge.m.quaternion
          .copy(g.quaternion)
          .invert()
          .multiply(camera.getWorldQuaternion(q));
        voice.position(i, v.copy(g.position).setY(1.55).applyMatrix4(inv));
      });
    }
    r.render(scene, camera);
  });
  return {
    update,
    center,
    pose: (m) => poses.set(m.id, m.pos),
    resize,
    use,
    get session() {
      return r.xr.getSession();
    },
    enter: async () => {
      const session = await navigator.xr.requestSession("immersive-vr", {
        optionalFeatures: ["local-floor"],
      });
      await r.xr.setSession(session);
    },
  };
}
