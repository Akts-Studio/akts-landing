import { skyline, boardwalk } from "./archipelago.js";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import {
  maps,
  stages,
  spawn,
  walkable,
  inWater,
  inVoid,
  canReach,
  usable,
  distance,
} from "./logic.mjs";
const colors = ["#6ef5ed", "#ffad69", "#c5a0ff", "#b7ed81"];
const themeSky = {
  wind: [0x32afe8, 0xfff4da],
  woods: [0x62cbc5, 0xfff4da],
  port: [0x259fdc, 0xfff4da],
  moon: [0x383582, 0xb78cdd],
  tower: [0xec8263, 0xfff4da],
  ice: [0x77cbed, 0xf2fbff],
  red: [0xc8503b, 0xffd7b0],
  sun: [0xffaa47, 0xfff4da],
  coral: [0x28b8c9, 0xfff3d6],
  garden: [0x4cc49c, 0xf8ffdf],
  storm: [0x4f6885, 0xc7d7e6],
  observatory: [0x2c3473, 0xa89be0],
  echo: [0xd9875b, 0xffecc9],
  volcano: [0x8c3328, 0xffa86b],
  glacier: [0x66b7e6, 0xe8f8ff],
  summit: [0xf0a642, 0xfff7dc],
};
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
    lastPullSent = 0,
    terrain,
    frame,
    near = -1,
    label = "",
    stickX = 0,
    stickY = 0,
    mobileSprint = false,
    jumpY = 0,
    jumpVy = 0,
    fallSeq = null,
    pendingReset = false,
    loseUntil = 0,
    vrGrab = null,
    lastHudMsg = "";
  const prefs = platform.prefs || {
    quality: 1,
    sense: 50,
    turn: 30,
    turnMode: "smooth",
  };
  const livePulls = new Map(),
    remotePulls = new Map(),
    actorAnims = new Map(),
    bellHits = new Map();
  let fpAnim = null;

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
  const ikUpperGeo = new T.CylinderGeometry(0.044, 0.039, 1, 10);
  ikUpperGeo.translate(0, 0.5, 0);
  ikUpperGeo.rotateX(Math.PI / 2);
  const ikForeGeo = new T.CylinderGeometry(0.038, 0.033, 1, 10);
  ikForeGeo.translate(0, 0.5, 0);
  ikForeGeo.rotateX(Math.PI / 2);
  const ikElbowGeo = new T.SphereGeometry(0.041, 10, 8);
  const ikV1 = vec(),
    ikV2 = vec(),
    ikDir = vec(),
    ikPole = vec(),
    ikElbow = vec(),
    ikUp = new T.Vector3(0, 1, 0);
  function makeIkArm(colorHex) {
    const sleeveMat = new T.MeshStandardMaterial({
      color: new T.Color(colorHex).multiplyScalar(0.56),
      flatShading: true,
      roughness: 0.78,
    });
    const root = group(scene);
    root.visible = false;
    const upper = new T.Mesh(ikUpperGeo, sleeveMat);
    const elbow = new T.Mesh(ikElbowGeo, sleeveMat);
    const fore = new T.Mesh(ikForeGeo, sleeveMat);
    root.add(upper, elbow, fore);
    return { root, upper, elbow, fore };
  }
  // Cute fox-themed anatomically oriented VR paw-hand: fingers forward (-Z), cream palm inward (-side X), thumb up (+Y)
  function makeVrHand(side, colorHex) {
    const root = group(scene);
    root.visible = false;
    const furMat = new T.MeshStandardMaterial({
      color: 0xe07b39,
      flatShading: true,
      roughness: 0.72,
    });
    const creamMat = new T.MeshStandardMaterial({
      color: 0xfff0d4,
      flatShading: true,
      roughness: 0.68,
    });
    const cuffMat = new T.MeshStandardMaterial({
      color: new T.Color(colorHex),
      emissive: 0x000000,
      emissiveIntensity: 0,
      flatShading: true,
      roughness: 0.52,
    });
    // Rounded fox back-of-hand + soft cream inner palm pad
    const palm = new T.Mesh(new T.SphereGeometry(0.044, 10, 8), furMat);
    palm.scale.set(0.36, 0.88, 1.05);
    palm.position.set(0, 0, -0.008);
    root.add(palm);
    const pad = new T.Mesh(new T.SphereGeometry(0.032, 8, 8), creamMat);
    pad.scale.set(0.28, 0.76, 0.86);
    pad.position.set(-side * 0.011, -0.002, -0.01);
    root.add(pad);
    const cuff = new T.Mesh(new T.CylinderGeometry(0.031, 0.035, 0.042, 10), cuffMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, 0, 0.05);
    root.add(cuff);
    const wristAnchor = group(root);
    wristAnchor.position.set(0, 0, 0.066);
    const fingers = Array.from({ length: 5 }, (_, i) => {
      const prox = group(root);
      const dist = group(prox);
      if (i === 4) {
        prox.position.set(-side * 0.01, 0.036, -0.012);
        const s1 = new T.Mesh(new T.CylinderGeometry(0.0082, 0.0094, 0.03, 7), furMat);
        s1.rotation.x = Math.PI / 2;
        s1.position.set(0, 0, -0.015);
        prox.add(s1);
        dist.position.set(0, 0, -0.028);
        const s2 = new T.Mesh(new T.CylinderGeometry(0.0068, 0.0082, 0.024, 7), creamMat);
        s2.rotation.x = Math.PI / 2;
        s2.position.set(0, 0, -0.012);
        dist.add(s2);
      } else {
        const yOff = 0.026 - i * 0.0175;
        const l1 = i === 1 || i === 2 ? 0.036 : 0.031;
        const l2 = i === 1 || i === 2 ? 0.03 : 0.025;
        prox.position.set(0, yOff, -0.045);
        const s1 = new T.Mesh(new T.CylinderGeometry(0.0072, 0.0084, l1, 7), furMat);
        s1.name = "vrFinger" + i + (side < 0 ? "L" : "R");
        s1.rotation.x = Math.PI / 2;
        s1.position.set(0, 0, -l1 * 0.5);
        prox.add(s1);
        dist.position.set(0, 0, -l1);
        const s2 = new T.Mesh(new T.CylinderGeometry(0.0058, 0.0072, l2, 7), creamMat);
        s2.rotation.x = Math.PI / 2;
        s2.position.set(0, 0, -l2 * 0.5);
        dist.add(s2);
      }
      return { prox, dist };
    });
    return {
      root,
      fingers,
      cuffMat,
      wristAnchor,
      baseColor: new T.Color(colorHex),
      posTmp: vec(),
      qTmp: new T.Quaternion(),
      hasInit: false,
    };
  }
  function solveIkArm(ik, shoulderW, wristW, side, bodyQuat, backZ = -0.45) {
    ik.root.visible = true;
    ikDir.subVectors(wristW, shoulderW);
    const rawDist = ikDir.length();
    if (rawDist < 0.01) return;
    ikDir.divideScalar(rawDist);
    const baseL1 = 0.29,
      baseL2 = 0.27,
      maxReach = baseL1 + baseL2;
    const stretch = rawDist > maxReach * 0.96 ? Math.min(1.85, rawDist / (maxReach * 0.96)) : 1;
    const L1 = baseL1 * stretch,
      L2 = baseL2 * stretch;
    const d = Math.min(rawDist, L1 + L2 - 0.002);
    const cosA = T.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    // Natural outward + downward + slightly backward elbow pole
    ikPole.set(side * 0.78, -0.58, backZ).applyQuaternion(bodyQuat).normalize();
    ikPole.addScaledVector(ikDir, -ikPole.dot(ikDir));
    if (ikPole.lengthSq() < 1e-4) ikPole.copy(ikUp);
    ikPole.normalize();
    ikElbow
      .copy(shoulderW)
      .addScaledVector(ikDir, L1 * cosA)
      .addScaledVector(ikPole, L1 * sinA);
    ik.upper.position.copy(shoulderW);
    ik.upper.lookAt(ikElbow);
    ik.upper.scale.set(1, 1, Math.max(0.05, shoulderW.distanceTo(ikElbow)));
    ik.elbow.position.copy(ikElbow);
    ik.fore.position.copy(ikElbow);
    ik.fore.lookAt(wristW);
    ik.fore.scale.set(1, 1, Math.max(0.05, ikElbow.distanceTo(wristW)));
  }
  const avatars = [],
    poses = new Map();
  const shTmp = vec(),
    wrTmp = vec(),
    bodyQTmp = new T.Quaternion();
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
        glove = group(arm),
        ik = makeIkArm(colors[id]),
        vrHand = makeVrHand(side, colors[id]);
      arm.position.set(side * 0.255, 1.22, 0);
      leg.position.set(side * 0.115, 0.707, 0);
      glove.position.set(0.027 * side, -0.445, 0.055);
      // Place each finger pivot at its actual knuckle (y ≈ -0.055 in glove space)
      const digits = Array.from({ length: 5 }, (_, di) => {
        const d = group(glove);
        if (di === 4) d.position.set(-side * 0.052, -0.022, 0.042);
        else d.position.set(side * (-0.042 + di * 0.028), -0.058, 0.022);
        return d;
      });
      return { arm, leg, glove, digits, side, ik, vrHand };
    });
    function parent(o, pGroup) {
      pGroup.updateWorldMatrix(true, false);
      pGroup.attach(o);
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
    const eyes = parts.filter((o) => /^(eye|glint)/.test(o.name));
    const cloak = parts.filter((o) => /^(cape|border|edge)/.test(o.name));
    function animate(t, speed, dt, pos, extra = null) {
      const amp = voice.volume(id);
      const blinkCycle = (t + id * 1.7) % 4.6;
      const blinkScale =
        blinkCycle > 4.44 ? Math.max(0.08, Math.abs(blinkCycle - 4.52) / 0.08) : 1;
      for (const e of eyes) e.scale.y = blinkScale;
      // Subtle, natural hinged cartoon jaw (no detached sliding)
      jaw.position.y = T.MathUtils.damp(
        jaw.position.y,
        -0.163 - amp * 0.014,
        22,
        dt,
      );
      jaw.rotation.x = T.MathUtils.damp(jaw.rotation.x, amp * 0.26, 22, dt);
      mouth.scale.y = T.MathUtils.damp(mouth.scale.y, 1 + amp * 0.38, 22, dt);
      mouth.scale.x = T.MathUtils.damp(mouth.scale.x, 1 - amp * 0.08, 22, dt);
      mouth.position.y = -0.149 - amp * 0.008;
      if (!active) {
        head.rotation.y = 0.15 * Math.sin(t * 1.4 + id);
        head.position.y = 1.61 + 0.009 * Math.sin(t * 2 + id);
      }
      for (const c of cloak)
        c.rotation.x = 0.023 * Math.sin(t * 2.5 + id) + 0.07 * speed;
      const stride = pos?.length === 25 ? 10 : 8;
      const hasHands = pos?.length === 21 || pos?.length === 25;
      limbs.forEach(({ leg, arm, glove, digits, side, ik, vrHand }, j) => {
        const swing = Math.sin(t * 9) * side * speed;
        leg.rotation.x = swing * 0.59;
        let armX = -swing * 0.52 + 0.04 * Math.sin(t * 1.8 + id);
        let armZ = 0;
        let pcGrip = 0;
        if (extra?.falling) {
          armX = -2.4 + 0.35 * Math.sin(t * 16 + j * 2);
          armZ = side * 0.42;
          leg.rotation.x = 0.55 * Math.sin(t * 15 + j * 2);
        } else if (extra?.carrying) {
          armX = -1.12;
          armZ = -side * 0.14;
          pcGrip = 0.72;
        } else if (j === 1 && extra?.pull != null) {
          armX = T.MathUtils.lerp(-1.92, -0.68, extra.pull);
          armZ = -0.12;
          pcGrip = 1;
        } else if (j === 1 && extra?.anim) {
          const u = T.MathUtils.clamp(extra.anim.age / 0.52, 0, 1);
          const wave = Math.sin(u * Math.PI);
          if (extra.anim.kind === "lever" || extra.anim.kind === "lock") {
            armX = T.MathUtils.lerp(-1.92, -0.58, u);
            pcGrip = 1;
          } else if (extra.anim.kind === "mirror") {
            armX = -1.25 * wave;
            armZ = -0.55 * Math.sin(u * Math.PI * 1.5);
            pcGrip = 0.8 * wave;
          } else if (extra.anim.kind === "bell") {
            armX = -1.65 * wave;
            pcGrip = 0.9 * wave;
          } else {
            armX = -1.35 * wave;
            pcGrip = 0.85 * wave;
          }
        }
        arm.rotation.x = T.MathUtils.damp(arm.rotation.x, armX, 18, dt);
        arm.rotation.z = T.MathUtils.damp(arm.rotation.z, armZ, 18, dt);
        const off = 5 + j * stride;
        const tracked = hasHands && pos[off + 7] >= 0;
        arm.visible = !tracked;
        const indexCurl = tracked ? pos[off + 7] : 0;
        const gripCurl = tracked
          ? stride === 10
            ? pos[off + 8]
            : pos[off + 7]
          : 0;
        const thumbCurl = tracked
          ? stride === 10
            ? pos[off + 9]
            : pos[off + 7]
          : 0;
        if (tracked) {
          const showHand = g.visible || !!extra?.localVr;
          vrHand.root.visible = showHand;
          vrHand.posTmp.fromArray(pos, off);
          vrHand.qTmp.fromArray(pos, off + 3).normalize();
          if (extra?.localVr || !vrHand.hasInit) {
            vrHand.root.position.copy(vrHand.posTmp);
            vrHand.root.quaternion.copy(vrHand.qTmp);
            vrHand.hasInit = true;
          } else {
            const k = 1 - Math.exp(-dt * 16);
            vrHand.root.position.lerp(vrHand.posTmp, k);
            vrHand.root.quaternion.slerp(vrHand.qTmp, k);
          }
          vrHand.fingers.forEach(({ prox, dist }, fi) => {
            if (fi === 4) {
              prox.rotation.x = T.MathUtils.damp(prox.rotation.x, -thumbCurl * 0.55, 22, dt);
              prox.rotation.y = T.MathUtils.damp(prox.rotation.y, side * thumbCurl * 0.65, 22, dt);
              dist.rotation.y = T.MathUtils.damp(dist.rotation.y, side * thumbCurl * 0.55, 22, dt);
            } else {
              const c = fi === 0 ? indexCurl : gripCurl;
              prox.rotation.y = T.MathUtils.damp(prox.rotation.y, side * c * 1.15, 22, dt);
              dist.rotation.y = T.MathUtils.damp(dist.rotation.y, side * c * 1.05, 22, dt);
            }
          });
          // Keep glove hidden in VR so only the sleek vrHand + IK arm renders (digits stay synced for tests)
          if (glove.parent !== arm) arm.add(glove);
          glove.visible = false;
          if (showHand) {
            vrHand.root.updateWorldMatrix(true, false);
            vrHand.wristAnchor.getWorldPosition(ikV2);
            if (extra?.localVr && extra.shoulders) {
              solveIkArm(ik, extra.shoulders[j], ikV2, side, extra.bodyQuat, 0.45);
            } else {
              g.updateWorldMatrix(true, false);
              shTmp.set(side * 0.255, 1.22, 0).applyMatrix4(g.matrixWorld);
              g.getWorldQuaternion(bodyQTmp);
              solveIkArm(ik, shTmp, ikV2, side, bodyQTmp, -0.45);
            }
          } else {
            ik.root.visible = false;
          }
        } else {
          vrHand.root.visible = false;
          vrHand.hasInit = false;
          ik.root.visible = false;
          glove.visible = true;
          if (glove.parent !== arm) {
            arm.add(glove);
            glove.position.set(0.027 * side, -0.445, 0.055);
            glove.quaternion.identity();
            glove.scale.set(1, 1, 1);
          }
        }
        // Negative X rotation curls pilot.glb fingers INWARD into the palm
        digits.forEach((d, i) => {
          const targetX = tracked
            ? i === 4
              ? -thumbCurl * 0.55
              : i === 0
                ? -indexCurl * 1.18
                : -gripCurl * 1.24
            : pcGrip > 0
              ? -pcGrip * (i === 4 ? 0.45 : 1.1)
              : -0.14 - 0.05 * Math.sin(t + i);
          const targetZ = tracked && i === 4 ? side * thumbCurl * 0.62 : 0;
          d.rotation.x = T.MathUtils.damp(d.rotation.x, targetX, 22, dt);
          d.rotation.z = T.MathUtils.damp(d.rotation.z, targetZ, 22, dt);
        });
      });
    }
    return { g, head, badge, animate, limbs };
  }

  // PEAK-style 2 first-person fox hands + sleeves for PC & mobile
  const fpFurMat = new T.MeshStandardMaterial({
    color: 0xe07b39,
    flatShading: true,
    roughness: 0.72,
  });
  const fpCreamMat = new T.MeshStandardMaterial({
    color: 0xfff0d4,
    flatShading: true,
    roughness: 0.68,
  });
  const fpCuffMat = new T.MeshStandardMaterial({
    color: 0xffc65c,
    flatShading: true,
    roughness: 0.55,
  });
  const fpSleeveMat = new T.MeshStandardMaterial({
    color: 0x3b7a8c,
    flatShading: true,
    roughness: 0.78,
  });
  const fpHands = [-1, 1].map((side) => {
    const h = group(camera);
    h.position.set(side * 0.28, -0.34, -0.47);
    h.visible = false;
    const palm = new T.Mesh(new T.SphereGeometry(0.048, 10, 8), fpFurMat);
    palm.scale.set(0.84, 0.48, 1.08);
    h.add(palm);
    const pad = new T.Mesh(new T.SphereGeometry(0.034, 8, 8), fpCreamMat);
    pad.scale.set(0.74, 0.3, 0.85);
    pad.position.set(0, -0.014, -0.005);
    h.add(pad);
    const cuff = new T.Mesh(new T.CylinderGeometry(0.034, 0.038, 0.046, 10), fpCuffMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, -0.005, 0.072);
    h.add(cuff);
    const sleeve = new T.Mesh(new T.CylinderGeometry(0.036, 0.046, 0.34, 10), fpSleeveMat);
    sleeve.rotation.x = Math.PI / 2;
    sleeve.position.set(side * 0.018, -0.02, 0.26);
    h.add(sleeve);
    const fingers = Array.from({ length: 5 }, (_, i) => {
      const f = group(h);
      if (i === 4) {
        f.position.set(-side * 0.038, -0.006, -0.012);
        f.rotation.y = side * 0.42;
      } else {
        f.position.set(side * (-0.024 + i * 0.016), 0.002, -0.048);
      }
      const len = i === 4 ? 0.042 : i === 1 || i === 2 ? 0.056 : 0.048;
      const seg = new T.Mesh(new T.CylinderGeometry(0.007, 0.0085, len, 7), fpCreamMat);
      seg.rotation.x = Math.PI / 2;
      seg.position.set(0, 0, -len * 0.5);
      f.add(seg);
      return f;
    });
    return { h, fingers, side };
  });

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
  const hud = panel(camera, 1.32, 0.26, 1180, 232);
  hud.m.position.set(0, -0.45, -1.52);
  hud.m.visible = false;
  hud.m.renderOrder = 9;
  hud.m.material.depthTest = false;
  let vrMenuOpen = false,
    leftMenuHeld = false;
  const vrMenu = panel(camera, 1.24, 0.54, 1080, 470);
  vrMenu.m.position.set(0, 0.02, -1.45);
  vrMenu.m.visible = false;
  vrMenu.m.renderOrder = 10;
  vrMenu.m.material.depthTest = false;

  const cCuffGreen = new T.Color(0x34e87e),
    cCuffGold = new T.Color(0xffd65d),
    cCuffOff = new T.Color(0x000000);
  function drawVrMenu() {
    if (!state || island < 0) return;
    const hearts = "♥".repeat(Math.max(0, state.lives ?? 3));
    vrMenu.bg("#122a3af6", "#ffcf49");
    vrMenu.text(`MENÜ · ${island + 1}/${stages} ${maps[island].name}`, 56, 44, "#ffd65d");
    vrMenu.text(`Can: ${hearts || "0"}`, 124, 38, "#ff7b7b");
    vrMenu.text("Sol Çubuk: Yürü / Bas-Koş · Sağ Çubuk: Dön", 206, 30, "#fff4da");
    vrMenu.text("A: Zıpla · Tetik: Tut ve Çek · Tuşlar: Başparmak", 262, 30, "#fff4da");
    vrMenu.text("Kapatmak için sol X / Menü tuşuna tekrar bas", 356, 30, "#99f4bc");
    vrMenu.text("VR’dan çıkmak için Quest menü tuşunu kullan", 412, 26, "#bde3f2");
  }
  function drawHud(actionLine) {
    if (!state || island < 0) return;
    const hearts = "♥".repeat(Math.max(0, state.lives ?? 3));
    const isLost = !!state.game?.lost;
    hud.bg(isLost ? "#6b1818f5" : "#142f40eb", isLost ? "#ff9e9e" : "#ffe3a9");
    hud.text(
      `${island + 1}/${stages} · ${maps[island].name}   ${hearts}`,
      44,
      38,
      "#ffd65d",
    );
    hud.text(
      isLost ? "KAYBETTİNİZ!" : platform.objective?.(state) || maps[island].task,
      116,
      isLost ? 44 : 33,
      isLost ? "#fff4da" : "#fff1d7",
    );
    hud.text(
      isLost ? "Tekrar başlamak için Tetiğe bas" : actionLine,
      188,
      38,
      isLost ? "#ffd65d" : "#99f4bc",
    );
  }

  function center() {
    const [x, z] = active ? spawn(state.me) : [0, 0];
    jumpY = 0;
    jumpVy = 0;
    fallSeq = null;
    pendingReset = false;
    vrGrab = null;
    vrMenuOpen = false;
    if (state?.me != null && avatars[state.me]) {
      avatars[state.me].g.visible = false;
      avatars[state.me].g.rotation.set(0, 0, 0);
    }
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

  function jump() {
    if (!active || platform.paused?.() || jumpY > 0.01) return;
    jumpVy = 5.4;
  }

  function update(s) {
    state = s;
    const was = active;
    active = !!s && s.level >= 0 && s.level < stages;
    play.visible = active;
    lobby.visible = !active;
    if (s && s.event === "fell" && active) {
      loseUntil = Date.now() + 2800;
    }
    if (s && s.actor != null && s.item != null && active && maps[s.level]) {
      const o = maps[s.level].items[s.item];
      if (o) {
        actorAnims.set(s.actor, { kind: o.kind, at: Date.now() });
        if (o.kind === "bell") bellHits.set(s.item, Date.now());
      }
    }
    if (active && island !== s.level) {
      island = s.level;
      poses.clear();
      livePulls.clear();
      remotePulls.clear();
      actorAnims.clear();
      bellHits.clear();
      vrGrab = null;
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
      const [hueHex, horHex] = themeSky[maps[island].theme] || [0x32afe8, 0xfff4da];
      dome.material.uniforms.hue.value.set(hueHex);
      dome.material.uniforms.horizon.value.set(horHex);
    } else if (!active && was) {
      if (document.pointerLockElement === canvas) document.exitPointerLock?.();
      center();
      resize();
      island = -1;
      action("");
    }
    if (active && s.me != null) {
      fpSleeveMat.color.set(colors[s.me] || "#6ef5ed").multiplyScalar(0.56);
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
        const slots = s?.players.filter((q) => q.on) || [];
        const at =
          slots.findIndex((q) => q.id === i) - (slots.length - 1) * 0.5;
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
      frame(state, 0, poses, camera, { pulls: livePulls, hover: near, bells: bellHits });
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
    const obj = maps[island].items[near];
    let text = obj?.label || "";
    if (obj?.kind === "lever" && s.game.keeper === s.me && s.game.bridge) text = "";
    const hudLine =
      Date.now() < loseUntil
        ? "Suya düştün! Kaybettin — Bölüm yeniden başlıyor"
        : vrGrab
          ? `Kolu aşağı çek · %${Math.round(vrGrab.progress * 100)}`
          : text
            ? obj?.kind === "lever" || obj?.kind === "lock"
              ? "Kavra ve aşağı çek · " + text
              : "Kavra / Tetik · " + text
            : "";
    if (force || text !== label || hudLine !== lastHudMsg) {
      label = text;
      lastHudMsg = hudLine;
      action(text);
      drawHud(hudLine);
    }
  }

  function commitUse(index) {
    if (!active || platform.paused?.() || index < 0) return;
    const o = maps[island]?.items[index];
    if (!o) return;
    fpAnim = { kind: o.kind, at: Date.now(), index };
    if (o.kind === "bell") bellHits.set(index, Date.now());
    send({
      act: "pose",
      level: island,
      pos: [rig.position.x, 1.58 + jumpY, rig.position.z, yaw, pitch],
    });
    send({ act: "use", level: island, index });
  }

  function use() {
    if (!active || platform.paused?.()) return;
    nearest();
    if (near >= 0) commitUse(near);
  }

  update(null);

  // PC Pointer Lock (hide cursor and look freely) with drag fallback for touch/unlocked.
  const isTouch = () => matchMedia("(pointer:coarse)").matches;
  canvas.onpointerdown = (e) => {
    if (!active || platform.paused?.()) return;
    if (!isTouch() && !r.xr.isPresenting && document.pointerLockElement !== canvas) {
      try {
        canvas.requestPointerLock?.();
      } catch {
        // Fallback to drag below
      }
    }
    if (document.pointerLockElement === canvas) {
      if (e.button === 0) use();
      return;
    }
    if (drag) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  canvas.onpointermove = (e) => {
    if (!active || platform.paused?.()) return;
    const f = prefs.sense * 0.00011;
    if (document.pointerLockElement === canvas) {
      yaw -= e.movementX * f * 1.15;
      pitch = T.MathUtils.clamp(
        pitch - e.movementY * f * 1.15 * (prefs.invert ? -1 : 1),
        -1.14,
        1.14,
      );
      return;
    }
    if (!drag || e.pointerId !== drag.id) return;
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
        rad = rect.width / 2;
      const dx = e.clientX - rect.left - rad,
        dy = e.clientY - rect.top - rad,
        k = Math.max(rad * 0.68, Math.hypot(dx, dy));
      stickX = dx / k;
      stickY = dy / k;
      stick.firstElementChild.style.transform =
        "translate(" + stickX * rad * 0.61 + "px," + stickY * rad * 0.61 + "px)";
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
    if (!active || platform.paused?.()) return;
    keys.add(e.code);
    if (e.repeat) return;
    if (e.code === "KeyE") use();
    if (e.code === "KeyR") center();
    if (e.code === "Space") {
      e.preventDefault();
      jump();
    }
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", () => {
    keys.clear();
    stickX = stickY = 0;
    mobileSprint = false;
    drag = null;
  });

  function haptic(src, strength = 0.4, ms = 35) {
    try {
      src?.gamepad?.hapticActuators?.[0]?.pulse(strength, ms);
    } catch {
      // Ignore unsupported haptic actuators
    }
  }

  const grips = [0, 1].map((i) => {
    const grip = r.xr.getControllerGrip(i);
    rig.add(grip);
    grip.addEventListener("connected", (e) => (grip.userData.src = e.data));
    grip.addEventListener("disconnected", () => (grip.userData.src = null));
    return grip;
  });
  const xrHands = [0, 1].map((i) => {
    const h = r.xr.getHand?.(i);
    if (h) rig.add(h);
    return h || null;
  });
  const ctrls = [0, 1].map((i) => {
    const h = r.xr.getController(i);
    rig.add(h);
    h.addEventListener("connected", (e) => (h.userData.src = e.data));
    h.addEventListener("disconnected", () => (h.userData.src = null));
    h.addEventListener("selectstart", () => onVrGrabStart(i));
    h.addEventListener("squeezestart", () => onVrGrabStart(i));
    h.addEventListener("selectend", () => onVrGrabEnd(i));
    h.addEventListener("squeezeend", () => onVrGrabEnd(i));
    return h;
  });

  const handleTmp = vec(),
    handPosTmp = vec();
  function findVrTarget(handIndex) {
    if (!active || !frame || !state) return -1;
    const grip = grips[handIndex];
    const hasPos = grip && grip.visible;
    if (hasPos) grip.getWorldPosition(handPosTmp);
    const pos = [rig.position.x, rig.position.z];
    let best = -1,
      bestDist = Infinity;
    if (state.players.filter((p) => p.on).length >= 2) {
      maps[island].items.forEach((o, i) => {
        if (!usable(state.game, o, i, state.me) || !canReach(island, state.game, pos, o))
          return;
        if (o.kind === "lever" && state.game.keeper === state.me && state.game.bridge)
          return;
        const hp = frame.handlePos(i, handleTmp);
        const d = hasPos && hp ? handPosTmp.distanceTo(hp) : distance(pos, o);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
    }
    return best;
  }

  function onVrGrabStart(handIndex) {
    if (!active || platform.paused?.()) return;
    if (state?.game?.lost) {
      send({ act: "retry" });
      return;
    }
    if (vrMenuOpen) return;
    const idx = findVrTarget(handIndex);
    if (idx < 0) return;
    const o = maps[island].items[idx];
    const src = grips[handIndex]?.userData?.src || ctrls[handIndex]?.userData?.src;
    if (o.kind === "lever" || o.kind === "lock") {
      const startY = grips[handIndex]?.visible
        ? grips[handIndex].getWorldPosition(handPosTmp).y
        : 1.25;
      vrGrab = {
        handIndex,
        itemIndex: idx,
        startY,
        progress: livePulls.get(idx) || 0,
        lastTick: 0,
        startedAt: Date.now(),
      };
      haptic(src, 0.45, 40);
      nearest(true);
    } else {
      haptic(src, 0.5, 45);
      commitUse(idx);
    }
  }

  function onVrGrabEnd(handIndex) {
    if (!vrGrab || vrGrab.handIndex !== handIndex) return;
    const g = vrGrab;
    vrGrab = null;
    const heldMs = Date.now() - g.startedAt;
    // Quick trigger tap (<260ms) still activates the lever smoothly for accessibility.
    if (heldMs < 260 && g.progress < 0.2) {
      commitUse(g.itemIndex);
    } else if (g.progress < 0.82) {
      livePulls.delete(g.itemIndex);
      send({ act: "pull", level: island, index: g.itemIndex, progress: 0 });
    }
    nearest(true);
  }

  function handCurlFromJoints(xrHand, jointName, wristPos) {
    const tip = xrHand?.joints?.[jointName];
    if (!tip || !tip.visible) return 0;
    const d = tip.position.distanceTo(wristPos);
    return T.MathUtils.clamp((0.175 - d) / 0.085, 0, 1);
  }

  r.xr.addEventListener("sessionstart", center);
  r.xr.addEventListener("sessionend", () => {
    vrGrab = null;
    center();
    resize();
  });

  let nextSnapAt = 0,
    resetHeld = false,
    jumpHeld = false;
  const v = vec(),
    q = new T.Quaternion(),
    moveQ = new T.Quaternion(),
    euler = new T.Euler(0, 0, 0, "YXZ"),
    inv = new T.Matrix4();

  r.setAnimationLoop((ms) => {
    const dt = Math.min(0.06, (ms - prev) / 1000);
    prev = ms;
    const xr = r.xr.isPresenting;
    const reduced = prefs.reduced,
      t = reduced ? 0 : ms * 0.001;
    spin(t);
    hud.m.visible = xr && active && !vrMenuOpen;
    vrMenu.m.visible = xr && active && vrMenuOpen;
    const showFp = active && !xr && !fallSeq && !state?.game?.lost;
    fpHands.forEach((fp) => (fp.h.visible = showFp));

    if (active) {
      // Merge remote pull progress into livePulls
      for (const [idx, info] of remotePulls) {
        if (Date.now() - info.at > 1500) remotePulls.delete(idx);
        else if (!vrGrab || vrGrab.itemIndex !== idx) livePulls.set(idx, info.progress);
      }
      frame(state, t, poses, camera, {
        pulls: livePulls,
        hover: vrGrab ? vrGrab.itemIndex : near,
        bells: bellHits,
      });
    }

    for (const a of avatars)
      if (!active || (!a.g.visible && !xr))
        a.animate(reduced ? 0 : ms * 0.001, 0, dt, null);

    if (active) {
      let x = stickX + +keys.has("KeyD") - +keys.has("KeyA"),
        z = stickY + +keys.has("KeyS") - +keys.has("KeyW");
      let sprinting =
        mobileSprint || keys.has("ShiftLeft") || keys.has("ShiftRight");

      if (xr) {
        for (const src of r.xr.getSession().inputSources) {
          const a = src.gamepad?.axes;
          const b = src.gamepad?.buttons;
          if (!a || a.length < 4) continue;
          if (src.handedness === "left") {
            x = Math.abs(a[2]) > 0.18 ? a[2] : 0;
            z = Math.abs(a[3]) > 0.18 ? a[3] : 0;
            if (b?.[3]?.pressed) sprinting = true;
            // Left controller X / Y (menu) toggles the VR menu panel
            const mHeld = !!(b?.[4]?.pressed || b?.[5]?.pressed);
            if (mHeld && !leftMenuHeld) {
              vrMenuOpen = !vrMenuOpen;
              if (vrMenuOpen) drawVrMenu();
            }
            leftMenuHeld = mHeld;
          } else {
            const turnAxis = Math.abs(a[2]) > 0.18 ? a[2] : 0;
            if (prefs.turnMode === "snap") {
              if (Math.abs(turnAxis) > 0.6) {
                if (ms >= nextSnapAt) {
                  yaw -= (Math.sign(turnAxis) * Math.PI * prefs.turn) / 180;
                  nextSnapAt = ms + 260;
                }
              } else {
                nextSnapAt = 0;
              }
            } else if (turnAxis !== 0) {
              // Smooth continuous turn — hold longer to keep turning smoothly
              yaw -= turnAxis * dt * 2.25;
            }
            const jHeld = !!b?.[4]?.pressed;
            if (jHeld && !jumpHeld) jump();
            jumpHeld = jHeld;
          }
        }
      }
      if (platform.paused?.() || vrMenuOpen || state?.game?.lost) {
        x = z = 0;
        sprinting = false;
        if (platform.paused?.()) keys.clear();
      }
      if (keys.has("ArrowLeft")) yaw += dt * 2.2;
      if (keys.has("ArrowRight")) yaw -= dt * 2.2;
      rig.rotation.y = yaw;
      if (!xr && !fallSeq) {
        camera.position.set(0, 1.58, 0);
        camera.rotation.set(pitch, 0, 0);
        const moving = Math.hypot(x, z) > 0.1;
        const targetFov = sprinting && moving ? 77 : 72;
        if (Math.abs(camera.fov - targetFov) > 0.05) {
          camera.fov = T.MathUtils.damp(camera.fov, targetFov, 10, dt);
          camera.updateProjectionMatrix();
        }
      }

      // Dramatic external-camera fall sequence (water/lava pool or sky void)
      if (fallSeq) {
        const elapsed = Math.min(2.2, (Date.now() - fallSeq.at) / 1000);
        const meAv = avatars[state.me];
        const dropY = fallSeq.isVoid
          ? fallSeq.y - 5.6 * elapsed * elapsed
          : Math.max(-1.4, fallSeq.y - 3.2 * elapsed * elapsed);
        if (meAv) {
          meAv.g.visible = true;
          meAv.g.position.set(fallSeq.x, dropY, fallSeq.z);
          meAv.g.rotation.set(
            elapsed * (fallSeq.isVoid ? 1.8 : 0.7),
            fallSeq.yaw + Math.PI + elapsed * (fallSeq.isVoid ? 2.4 : 1.1),
            elapsed * (fallSeq.isVoid ? 1.1 : 0.4),
          );
          meAv.animate(ms * 0.001, 0, dt, null, { falling: true });
        }
        if (!xr) {
          // Pull camera outside & above looking down at your falling fox
          rig.rotation.y = 0;
          rig.position.set(fallSeq.x, 0, fallSeq.z);
          const orbit = fallSeq.yaw + elapsed * 0.45;
          camera.position.set(
            Math.sin(orbit) * 3.1,
            2.65,
            Math.cos(orbit) * 3.1,
          );
          camera.lookAt(fallSeq.x, Math.max(-5.5, dropY + 0.6), fallSeq.z);
        }
      } else if (!state?.game?.lost) {
        if (jumpY > 0 || jumpVy !== 0) {
          jumpY += jumpVy * dt;
          jumpVy -= 15.5 * dt;
          if (jumpY <= 0) {
            jumpY = 0;
            jumpVy = 0;
          }
        }
        rig.position.y = jumpY;

        const pos = rig.position;
        const baseSpeed = xr ? 2.85 : 4.65;
        const moveSpeed = baseSpeed * (sprinting ? 1.55 : 1);
        // In VR, move along the HEAD's horizontal facing direction so turning your head steers movement!
        if (xr) {
          camera.getWorldQuaternion(q);
          euler.setFromQuaternion(q, "YXZ");
          moveQ.setFromAxisAngle(ikUp, euler.y);
        } else {
          moveQ.copy(rig.quaternion);
        }
        v.set(x, 0, z)
          .clampLength(0, 1)
          .applyQuaternion(moveQ)
          .multiplyScalar(dt * moveSpeed);
        const canStep = (nx, nz) => {
          const outOfIsland = Math.abs(nx) > 12.6 || Math.abs(nz) > 12.6;
          if (outOfIsland) {
            // Allow jumping over the perimeter railing/edge into the sky void!
            return jumpY > 0.25 || Math.abs(pos.x) > 12.55 || Math.abs(pos.z) > 12.55;
          }
          return (
            walkable(island, state.game, nx, nz) ||
            inWater(island, state.game, nx, nz)
          );
        };
        if (canStep(pos.x + v.x, pos.z)) pos.x += v.x;
        if (canStep(pos.x, pos.z + v.z)) pos.z += v.z;
        const fellVoid = inVoid(pos.x, pos.z);
        const fellWater = !fellVoid && inWater(island, state.game, pos.x, pos.z) && jumpY < 0.12;
        if (fellVoid || fellWater) {
          fallSeq = {
            at: Date.now(),
            x: pos.x,
            z: pos.z,
            y: jumpY,
            yaw,
            isVoid: fellVoid,
          };
          loseUntil = fallSeq.at + 2800;
          send({ act: "fall", level: island, reason: fellVoid ? "void" : "water" });
        } else if (!canStep(pos.x, pos.z)) {
          center(true);
        }
      }

      // Update active VR physical lever pull
      if (xr && vrGrab) {
        const grip = grips[vrGrab.handIndex];
        const src = grip?.userData?.src || ctrls[vrGrab.handIndex]?.userData?.src;
        if (grip?.visible) {
          const curY = grip.getWorldPosition(handPosTmp).y;
          const p = T.MathUtils.clamp((vrGrab.startY - curY) / 0.28, 0, 1);
          vrGrab.progress = Math.max(vrGrab.progress, p);
          livePulls.set(vrGrab.itemIndex, vrGrab.progress);
          const tick = Math.floor(vrGrab.progress * 4);
          if (tick > vrGrab.lastTick) {
            vrGrab.lastTick = tick;
            haptic(src, 0.35 + tick * 0.12, 30);
          }
          if (ms - lastPullSent > 50) {
            send({
              act: "pull",
              level: island,
              index: vrGrab.itemIndex,
              progress: vrGrab.progress,
            });
            lastPullSent = ms;
          }
          if (vrGrab.progress >= 0.82) {
            haptic(src, 0.9, 90);
            const doneIdx = vrGrab.itemIndex;
            vrGrab = null;
            livePulls.delete(doneIdx);
            commitUse(doneIdx);
          }
        }
      }

      nearest();
      camera.updateWorldMatrix(true, false);
      inv.copy(camera.matrixWorld).invert();

      // Animate PEAK-style 2 first-person fox hands on PC & mobile
      if (showFp) {
        const moving = Math.hypot(x, z) > 0.1;
        const carrying = state?.game?.carried?.[state?.me] != null;
        const freq = sprinting ? 14 : 9;
        fpHands.forEach(({ h, fingers, side }) => {
          const phase = side < 0 ? 0 : Math.PI;
          const bobY = moving ? Math.sin(t * freq + phase) * 0.022 : Math.sin(t * 2.2 + phase) * 0.004;
          const bobZ = moving ? Math.cos(t * freq + phase) * 0.018 : 0;
          let px = side * (carrying ? 0.21 : 0.28),
            py = (carrying ? -0.28 : -0.34) + bobY + Math.min(0.08, jumpY * 0.045),
            pz = (carrying ? -0.56 : -0.47) + bobZ,
            rx = carrying ? 0.18 : 0.06,
            rz = -side * (carrying ? 0.24 : 0.14),
            gripAmt = carrying ? 0.85 : 0.18;
          if (side > 0 && fpAnim) {
            const age = (Date.now() - fpAnim.at) / 1000;
            if (age > 0.52) fpAnim = null;
            else {
              const u = age / 0.52;
              const wave = Math.sin(u * Math.PI);
              if (fpAnim.kind === "lever" || fpAnim.kind === "lock") {
                pz = -0.47 - 0.28 * wave;
                py = T.MathUtils.lerp(-0.16, -0.44, u);
                rx = T.MathUtils.lerp(0.35, -0.5, u);
                gripAmt = 1;
              } else if (fpAnim.kind === "mirror") {
                pz = -0.47 - 0.22 * wave;
                rz = -0.55 * Math.sin(u * Math.PI * 1.5);
                gripAmt = 0.85;
              } else {
                pz = -0.47 - 0.26 * wave;
                rx = -0.34 * wave;
                gripAmt = 0.9;
              }
            }
          }
          h.position.set(px, py, pz);
          h.rotation.set(rx, side * 0.12, rz);
          fingers.forEach((f, i) => {
            f.rotation.x = T.MathUtils.damp(
              f.rotation.x,
              -gripAmt * (i === 4 ? 0.45 : 1.1),
              20,
              dt,
            );
          });
        });
      }

      // VR hand pose + 3-channel finger curl (trigger=grab, grip=extra, buttons=thumb) + 2-bone IK arms
      const data = [];
      if (xr) {
        for (const [si, side] of ["left", "right"].entries()) {
          const grip = grips.find(
            (h) => h.userData.src?.handedness === side && h.visible,
          );
          const xrHand = xrHands[si];
          const wrist = xrHand?.joints?.["wrist"];
          if (grip) {
            const btns = grip.userData.src.gamepad?.buttons || [];
            const trig = btns[0]?.value ?? 0;
            const squeeze = btns[1]?.value ?? 0;
            const indexCurl = trig;
            // Trigger alone is enough to grab cleanly; grip also curls remaining fingers
            const gripCurl = Math.max(squeeze, trig * 0.92);
            // Face buttons (A/B/X/Y) & thumbstick touch/press control the thumb
            const thumbPressed =
              btns[3]?.pressed || btns[4]?.pressed || btns[5]?.pressed;
            const thumbTouched =
              btns[3]?.touched || btns[4]?.touched || btns[5]?.touched;
            const thumbCurl = thumbPressed ? 1 : thumbTouched ? 0.72 : 0;
            data.push(
              ...grip.getWorldPosition(v).toArray(),
              ...grip.getWorldQuaternion(q).toArray(),
              indexCurl,
              gripCurl,
              thumbCurl,
            );
            // Glow the hand's own wrist cuff (no floating rings left behind!)
            const vrCuff = avatars[state.me]?.limbs[si]?.vrHand;
            if (vrCuff) {
              const gIdx = grips.indexOf(grip);
              const isGrabbing = vrGrab && vrGrab.handIndex === gIdx;
              const hasTarget = findVrTarget(gIdx) >= 0;
              vrCuff.cuffMat.color.copy(
                isGrabbing
                  ? cCuffGreen
                  : hasTarget
                    ? cCuffGold
                    : vrCuff.baseColor,
              );
              vrCuff.cuffMat.emissive.copy(
                isGrabbing ? cCuffGreen : hasTarget ? cCuffGold : cCuffOff,
              );
              vrCuff.cuffMat.emissiveIntensity = isGrabbing ? 0.7 : hasTarget ? 0.4 : 0;
            }
          } else if (wrist && wrist.visible) {
            wrist.getWorldPosition(v);
            wrist.getWorldQuaternion(q);
            const indexCurl = handCurlFromJoints(xrHand, "index-finger-tip", v);
            const gripCurl = handCurlFromJoints(xrHand, "middle-finger-tip", v);
            const thumbCurl = handCurlFromJoints(xrHand, "thumb-tip", v);
            data.push(...v.toArray(), ...q.toArray(), indexCurl, gripCurl, thumbCurl);
          } else {
            data.push(0, 0, 0, 0, 0, 0, 1, -1, 0, 0);
          }
        }
        // Compute local VR shoulder anchors in camera horizontal frame (left=-X, right=+X, back=+Z)
        camera.getWorldPosition(ikV1);
        camera.getWorldQuaternion(bodyQTmp);
        euler.setFromQuaternion(bodyQTmp, "YXZ");
        bodyQTmp.setFromAxisAngle(ikUp, euler.y);
        const shL = shTmp.set(-0.21, -0.27, 0.1).applyQuaternion(bodyQTmp).add(ikV1);
        const shR = wrTmp.set(0.21, -0.27, 0.1).applyQuaternion(bodyQTmp).add(ikV1);
        const a = avatars[state.me];
        a.animate(ms * 0.001, 0, dt, [0, 0, 0, 0, 0, ...data], {
          localVr: true,
          shoulders: [shL, shR],
          bodyQuat: bodyQTmp,
        });
      } else {
        avatars[state.me]?.limbs.forEach((l) => {
          l.ik.root.visible = false;
          l.vrHand.root.visible = false;
        });
      }

      if (ms - last > 80) {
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

      const now = Date.now();
      avatars.forEach(({ g, head, animate, badge }, i) => {
        if (!g.visible) return;
        const pos = poses.get(i);
        if (pos) {
          const [px, py, pz, ry, rx] = pos;
          const isVrRemote = pos.length > 5;
          const jumpOff = isVrRemote ? 0 : Math.max(0, py - 1.58);
          v.set(px, jumpOff, pz);
          const speed = Math.min(1, Math.hypot(g.position.x - px, g.position.z - pz) * 4);
          g.position.lerp(v, 1 - Math.exp(-dt * 12));
          g.rotation.y = ry + Math.PI;
          head.rotation.y = 0;
          head.rotation.x = -rx;
          head.position.y = 1.61;
          g.scale.setScalar(
            isVrRemote ? T.MathUtils.clamp(py / 1.61, 0.82, 1.14) : 0.98,
          );
          const anim = actorAnims.get(i);
          const animAge = anim ? (now - anim.at) / 1000 : 99;
          let pullProg = null;
          for (const info of remotePulls.values()) {
            if (info.id === i && now - info.at < 900) pullProg = info.progress;
          }
          animate(ms * 0.001, speed, dt, pos, {
            carrying: state.game.carried[i] != null,
            pull: pullProg,
            anim: animAge < 0.55 ? { kind: anim.kind, age: animAge } : null,
          });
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
    jump,
    setSprint: (on) => (mobileSprint = !!on),
    pose: (m) => poses.set(m.id, m.pos),
    pull: (m) => {
      if (m.level !== island) return;
      if (m.progress <= 0) {
        remotePulls.delete(m.index);
        livePulls.delete(m.index);
      } else {
        remotePulls.set(m.index, { id: m.id, progress: m.progress, at: Date.now() });
      }
    },
    resize,
    use,
    get session() {
      return r.xr.getSession();
    },
    enter: async () => {
      const session = await navigator.xr.requestSession("immersive-vr", {
        optionalFeatures: ["local-floor", "hand-tracking"],
      });
      await r.xr.setSession(session);
    },
  };
}
