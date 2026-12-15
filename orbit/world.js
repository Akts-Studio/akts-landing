import { archipelago } from "./archipelago.js";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { islands, names, stages } from "./logic.mjs";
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
    land = group(play),
    sky = group(scene);
  let state,
    island = -1,
    active = false,
    yaw = 0,
    pitch = 0,
    drag,
    prev = 0,
    last = 0,
    blink = 0;
  const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
  function resize() {
    if (r.xr.isPresenting) return;
    r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    r.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.fov = active ? Math.max(64, Math.min(100, 62 / camera.aspect)) : 53;
    camera.updateProjectionMatrix();
    if (!active) {
      const narrow = innerWidth < 800;
      lobby.position.set(
        narrow ? 0 : Math.min(3.65, 1.36 * camera.aspect),
        narrow ? 2.42 : 0.15,
        -8,
      );
      lobby.scale.setScalar(
        narrow
          ? Math.min(0.6, camera.aspect * 1.08)
          : Math.min(1.22, camera.aspect * 0.69),
      );
    }
  }
  addEventListener("resize", resize);
  resize();
  function mesh(g, geo, c, x, y, z, lit = true) {
    const m = new T.Mesh(
      geo,
      lit
        ? new T.MeshStandardMaterial({ color: c, roughness: 0.68 })
        : new T.MeshBasicMaterial({ color: c }),
    );
    m.position.set(x, y, z);
    g.add(m);
    return m;
  }
  const cyl = (g, a, b, h, c, y, n = 48) =>
    mesh(g, new T.CylinderGeometry(a, b, h, n), c, 0, y, 0);
  const ring = (g, a, b, c, y) => {
    const m = mesh(g, new T.TorusGeometry(a, b, 6, 96), c, 0, y, 0, false);
    m.rotation.x = Math.PI / 2;
    return m;
  };
  scene.add(new T.HemisphereLight(0xffecd4, 0x738cbd, 2.1));
  const sun = new T.DirectionalLight(0xffdb98, 3.2);
  sun.position.set(6, 9, 4);
  scene.add(sun);
  const fill = new T.DirectionalLight(0x69dfff, 2.3);
  fill.position.set(-6, 1, -5);
  scene.add(fill);
  const dome = new T.Mesh(
    new T.SphereGeometry(170, 48, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { hue: { value: new T.Color(0x377e98) } },
      vertexShader:
        "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 v;uniform vec3 hue;void main(){
  vec3 d=normalize(v);float h=d.y;float s=distance(d,normalize(vec3(.56,.04,-1.)));
  vec3 c=mix(hue,vec3(.002,.006,.03),smoothstep(-.09,.43,h));
  c+=vec3(1.,.39,.12)*pow(max(0.,1.-s*.84),4.)*.91;
  c+=vec3(.96,.5,.18)*exp(-abs(h+.06)*14.)*.44;
  c=mix(c,vec3(.009,.025,.066),smoothstep(.08,.54,-h));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`,
    }),
  );
  sky.add(dome);
  const pts = [];
  for (let i = 0; i < 3400; i++) {
    const v = vec().randomDirection().multiplyScalar(100);
    pts.push(...v.toArray());
  }
  const stars = new T.Points(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.Float32BufferAttribute(pts, 3),
    ),
    new T.PointsMaterial({
      size: 0.22,
      color: 0xfff6dc,
      transparent: true,
      opacity: 0.78,
    }),
  );
  sky.add(stars);
  for (let i = 0; i < 58; i++) {
    const a = i * 2.4,
      d = 22 + Math.random() * 31,
      h = 5 + Math.random() * 13;
    const shard = mesh(
      sky,
      new T.OctahedronGeometry(1),
      i % 2 ? 0x132b43 : 0x24435c,
      Math.cos(a) * d,
      -11 + Math.random() * 5,
      Math.sin(a) * d,
    );
    shard.scale.set(3 + Math.random() * 5, h * 0.78, 6);
    shard.rotation.z = 0.18;
  }
  const loader = platform.loader ?? new GLTFLoader();
  const [atlas, beacon, gate, pilot] = await Promise.all(
    ["atlas", "beacon", "gate", "pilot"].map(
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
  const globe = group(lobby);
  globe.add(atlas);
  globe.rotation.z = -0.31;
  globe.position.y = 0.45;
  const arc = ring(globe, 2.42, 0.009, 0xffcb77, 0);
  arc.rotation.x = 0.23;
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24,
      m = mesh(
        globe,
        new T.BoxGeometry(0.028, i % 4 ? 0.09 : 0.21, 0.05),
        0xffdb92,
        1.78 * Math.sin(a),
        1.78 * Math.cos(a),
        0.068,
        false,
      );
    m.rotation.z = -a;
  }
  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = glowCanvas.height = 256;
  const gc = glowCanvas.getContext("2d"),
    grad = gc.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [p, c] of [
    [0, "#ffecd9"],
    [0.26, "#ffae5088"],
    [1, "#ff952000"],
  ])
    grad.addColorStop(p, c);
  gc.fillStyle = grad;
  gc.fillRect(0, 0, 256, 256);
  const halo = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(glowCanvas),
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  halo.scale.setScalar(4);
  globe.add(halo);
  cyl(lobby, 2.05, 2.25, 0.24, 0x213441, -2.36);
  ring(lobby, 2.06, 0.025, 0xffc475, -2.26);
  cyl(lobby, 2.3, 0.15, 3, 0x102435, -4, 9);
  const avatars = [],
    poses = new Map();
  function explorer(id) {
    const g = group(scene),
      body = pilot.clone(),
      head = group(g);
    head.position.y = 1.61;
    g.add(body);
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
    const badge = panel(g, 1.4, 0.32, 384, 88);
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
  const base = cyl(land, 6, 6.2, 0.45, 0x172c3b, -0.235, 64);
  cyl(land, 6.25, 1.2, 6, 0x162439, -3.46, 12);
  const trim = ring(land, 5.88, 0.04, 0x71e6db, 0.016);
  for (const rad of [1.8, 2, 4.8, 5.6]) ring(land, rad, 0.012, 0xc69a62, 0.01);
  const pillars = [];
  for (let i = 0; i < 10; i++) {
    const b = beacon.clone();
    land.add(b);
    pillars.push(b);
  }
  gate.position.set(0, 2.02, -4.85);
  land.add(gate);
  const relic = atlas.clone();
  relic.scale.setScalar(0.55);
  relic.position.set(0, 2.25, -6.4);
  land.add(relic);
  const map = group(land);
  archipelago(map, islands);
  const route = panel(land, 3.2, 1.86, 960, 558);
  route.m.position.set(4.92, 1.82, 0);
  route.m.rotation.y = -Math.PI / 2;
  const board = panel(play, 4.15, 1.54, 1245, 462);
  board.m.position.set(0, 2.27, -2.74);
  const controls = [];
  function button(id, x, y, w, h) {
    const b = panel(play, w, h, Math.round(w * 320), Math.round(h * 320));
    b.m.position.set(x, y, -2.67);
    b.m.userData.id = id;
    controls.push(b);
    return b;
  }
  for (let i = 0; i < 6; i++) button(i + 1, (i - 2.5) * 0.65, 1.07, 0.57, 0.56);
  const transmit = button(0, 0, 1.04, 2.74, 0.54);
  const reset = button(7, -1.46, 0.48, 0.97, 0.32),
    audio = button(8, 1.46, 0.48, 0.97, 0.32);
  const guide = panel(play, 3.1, 1.42, 930, 426);
  guide.m.position.set(0, 1.85, 4.8);
  guide.m.rotation.y = Math.PI;
  let muted = true;
  function renderBoard() {
    if (!active) return;
    const s = state,
      idx = s.level >> 2,
      chapter = islands[idx],
      role = s.me === s.pilot,
      reader = s.me === s.guide;
    const name = (id) => s.players.find((p) => p.id === id)?.name;
    const paused = s.players.filter((x) => x.on).length < 2,
      search = s.level % 4 === 3;
    route.bg();
    route.text("SEFER HARİTASI", 52, 41, "#8deade");
    islands.forEach(([name], i) =>
      route.text(
        (i < idx ? "✓ " : i === idx ? "◆ " : "◇ ") + (i + 1) + "   " + name,
        116 + i * 55,
        36,
        i === idx ? "#ffca86" : i < idx ? "#7cd5c8" : "#b2c1c9",
      ),
    );
    board.bg();
    board.text(
      idx +
        1 +
        " / 8    " +
        chapter[0] +
        "    ·    " +
        names[s.type] +
        "    " +
        ((s.level % 4) + 1) +
        "/4",
      54,
      39,
      "#90ede4",
    );
    board.text(
      paused
        ? "Takım arkadaşın bekleniyor"
        : role
          ? "Sıra sende"
          : reader
            ? "Sinyal sende"
            : name(s.pilot) + " kumandada",
      140,
      70,
    );
    board.text(
      paused
        ? "Bağlantı gelince devam edeceksiniz."
        : s.event === "wrong"
          ? "Tekrar dene · " + s.rule
          : s.rule,
      226,
      50,
    );
    board.text(
      paused
        ? ""
        : s.signal
          ? "Gelen sinyal   " + s.signal
          : reader
            ? search
              ? "Arkandaki işarete bak"
              : "İpucun   " + s.clue
            : name(s.guide) + " sinyali okuyor",
      315,
      51,
      "#ffce84",
    );
    board.text(
      "◆ ".repeat(s.step) +
        "◇ ".repeat(s.total - s.step) +
        "    " +
        (s.step + 1) +
        " / " +
        s.total,
      404,
      39,
      "#8deade",
    );
    guide.bg();
    guide.text(chapter[0], 66, 46, "#85efe3");
    guide.text(reader ? "Sinyal   " + s.clue : chapter[1], 197, 67);
    guide.text(
      reader
        ? "Sinyali iletmek için buraya dokun"
        : "Ön panele dönmek için dokun",
      344,
      39,
    );
    guide.m.userData.id = reader ? 0 : 7;
    controls.slice(0, 6).forEach((b, i) => {
      b.m.visible = role && !paused;
      b.bg("#112d40", colors[s.me]);
      b.text(i + 1, 89, 98);
    });
    transmit.m.visible = !role && !paused;
    transmit.bg(reader ? "#195555" : "#14293d");
    transmit.text(
      reader
        ? s.signal
          ? "Sinyal iletildi"
          : search
            ? "Arkaya dön"
            : "Sinyal ilet →"
        : "Sıradaki hamleyi bekle",
      86,
      54,
    );
    transmit.m.userData.id = reader && search ? 9 : 0;
    reset.bg();
    reset.text("Merkez", 50, 42);
    audio.bg();
    audio.text(muted ? "Mikrofon aç" : "Sustur", 50, 39);
  }
  function center() {
    rig.position.set(
      active ? (state.me - 1.5) * 0.62 : 0,
      0,
      active ? 0.35 : 0,
    );
    yaw = active ? Math.atan2(rig.position.x, 3.1) : 0;
    pitch = 0;
    rig.rotation.y = yaw;
    camera.position.set(0, r.xr.isPresenting || !active ? 0 : 1.62, 0);
    camera.rotation.set(0, 0, 0);
  }
  function headReset(i) {
    avatars[i].head.rotation.set(0, 0, 0);
  }
  function update(s) {
    state = s;
    const was = active;
    active = !!s && s.level >= 0 && s.level < stages;
    lobby.visible = !active;
    play.visible = active;
    if (was !== active) {
      center();
      resize();
    }
    if (active && island !== s.level >> 2) {
      island = s.level >> 2;
      center();
      const color = new T.Color(islands[island][2]);
      trim.material.color.copy(color);
      dome.material.uniforms.hue.value.copy(color).multiplyScalar(0.36);
      base.material.color.copy(color).multiplyScalar(0.11);
      map.rotation.y = (island * Math.PI) / 4 + 1.3;
      pillars.forEach((b, i) => {
        let a = ((i + 1) * Math.PI * 2) / 11;
        b.position.set(5.55 * Math.sin(a), 0, -5.55 * Math.cos(a));
        b.scale.setScalar(0.52 + 0.65 * Math.pow(Math.sin(i * 4 + island), 2));
      });
    }
    if (!active) dome.material.uniforms.hue.value.set(0x377e98);
    if (s?.event === "wrong") blink = 0.5;
    if (s?.event === "clear") blink = 1;
    avatars.forEach(({ g, badge }, i) => {
      const p = s?.players.find((x) => x.id === i && x.on);
      g.visible = active ? !!p && i !== s.me : s ? !!p : i === 0;
      if (!g.visible) {
        avatars[i].animate(0, 0, 0.1, null);
        poses.delete(i);
        return;
      }
      if (!active) {
        headReset(i);
        lobby.add(g);
        g.scale.setScalar(s ? 0.9 : 1.29);
        g.position.set(s ? (i - 1.5) * 0.86 : -1.26, -2.24, 1.12);
        g.rotation.y = s ? 0 : 0.36;
      } else {
        scene.add(g);
        g.scale.setScalar(0.89);
        if (!poses.has(i)) g.position.set((i - 1.5) * 0.62, 0, 0.35);
      }
      badge.m.visible = !!p;
      if (p) {
        badge.bg("#091724ee", colors[i]);
        badge.text(p.name, 42, 42, colors[i]);
      }
    });
    renderBoard();
  }
  update(null);
  const ray = new T.Raycaster(),
    keys = new Set(),
    pointer = new T.Vector2();
  function hit() {
    return ray.intersectObjects(
      [...controls.map((b) => b.m), guide.m].filter((m) => m.visible),
      false,
    )[0]?.object;
  }
  function press(o) {
    if (!active || !o) return;
    const id = o.userData.id;
    if (id === 7) center();
    else if (id === 9) {
      center();
      yaw = Math.PI - Math.atan2(rig.position.x, 4.45);
    } else {
      action(id);
      if (o === guide.m) center();
    }
  }
  function aim(e) {
    pointer.set(
      (2 * e.clientX) / innerWidth - 1,
      1 - (2 * e.clientY) / innerHeight,
    );
    ray.setFromCamera(pointer, camera);
    return hit();
  }
  canvas.onpointerdown = (e) => {
    if (active) {
      canvas.setPointerCapture(e.pointerId);
      drag = [e.clientX, e.clientY, 0];
    }
  };
  canvas.onpointermove = (e) => {
    if (!active) return;
    if (drag) {
      const dx = e.clientX - drag[0],
        dy = e.clientY - drag[1];
      drag = [e.clientX, e.clientY, drag[2] + Math.abs(dx) + Math.abs(dy)];
      yaw -= dx * 0.005;
      pitch = T.MathUtils.clamp(pitch - dy * 0.005, -1.15, 1.15);
    } else canvas.style.cursor = aim(e) ? "pointer" : "grab";
  };
  canvas.onpointerup = (e) => {
    if (drag && drag[2] < 8) press(aim(e));
    drag = null;
  };
  canvas.onpointercancel = () => (drag = null);
  addEventListener("keydown", (e) => {
    if (!active || e.repeat) return;
    keys.add(e.code);
    if (e.code === "Space") {
      e.preventDefault();
      action(0);
    }
    if (e.code === "KeyR") center();
    if (/^[1-6]$/.test(e.key)) action(+e.key);
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", () => keys.clear());
  const grips = [0, 1].map((i) => {
    const grip = r.xr.getControllerGrip(i);
    rig.add(grip);
    grip.addEventListener("connected", (e) => (grip.userData.src = e.data));
    grip.addEventListener("disconnected", () => (grip.userData.src = null));
    return grip;
  });
  const hands = [0, 1].map((i) => {
    const h = r.xr.getController(i);
    rig.add(h);
    const line = new T.Line(
      new T.BufferGeometry().setFromPoints([vec(), new T.Vector3(0, 0, -1)]),
      new T.LineBasicMaterial({ color: 0x75ffe8 }),
    );
    line.scale.z = 3;
    h.add(line);
    h.addEventListener("selectstart", () => {
      ray.setFromXRController(h);
      press(hit());
    });
    return h;
  });
  r.xr.addEventListener("sessionstart", center);
  r.xr.addEventListener("sessionend", () => {
    center();
    resize();
  });
  let snap = false;
  const v = vec(),
    q = new T.Quaternion(),
    euler = new T.Euler(0, 0, 0, "YXZ"),
    inv = new T.Matrix4();
  r.setAnimationLoop((ms) => {
    const dt = Math.min(0.06, (ms - prev) / 1000);
    prev = ms;
    const xr = r.xr.isPresenting;
    if (!reduced) {
      globe.rotation.y = 0.32 * Math.sin(ms * 0.00046);
      arc.rotation.z = ms * 0.00022;
      globe.position.y = 0.48 + 0.08 * Math.sin(ms * 0.001);
      stars.rotation.y = ms * 0.000009;
      relic.rotation.y = ms * 0.0005;
      blink = Math.max(0, blink - dt);
      fill.intensity = 2.3 + blink * 6;
    }
    for (const a of avatars)
      if (!active || (!a.g.visible && !xr))
        a.animate(reduced ? 0 : ms * 0.001, 0, dt, null);
    if (active) {
      let x = +keys.has("KeyD") - +keys.has("KeyA"),
        z = +keys.has("KeyS") - +keys.has("KeyW");
      if (xr) {
        for (const src of r.xr.getSession().inputSources) {
          const a = src.gamepad?.axes;
          if (!a || a.length < 4) continue;
          if (src.handedness === "left") {
            x = Math.abs(a[2]) > 0.2 ? a[2] : 0;
            z = Math.abs(a[3]) > 0.2 ? a[3] : 0;
          } else {
            if (!snap && Math.abs(a[2]) > 0.7)
              yaw -= (Math.sign(a[2]) * Math.PI) / 6;
            snap = Math.abs(a[2]) > 0.4;
          }
        }
      }
      rig.rotation.y = yaw;
      if (!xr) camera.rotation.x = pitch;
      v.set(x, 0, z).clampLength(0, 1).applyQuaternion(rig.quaternion);
      rig.position.addScaledVector(v, dt * 2.4).clampLength(0, 4.45);
      rig.position.z = Math.max(-1.67, rig.position.z);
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
      if (xr)
        for (const h of hands) {
          ray.setFromXRController(h);
          h.children[0].material.color.set(hit() ? 0xffc76d : 0x75ffe8);
        }
    }
    r.render(scene, camera);
  });
  return {
    update,
    center,
    pose: (m) => poses.set(m.id, m.pos),
    mic: (on) => {
      muted = !on;
      renderBoard();
    },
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
