import { chapter } from "./voyage.mjs";
import { flightGuide } from "./flight.mjs";
import { guidance } from "./migration.mjs";
import { finery } from "./finery.js";
import { locationOf } from "./expedition.mjs";
import { skyline, boardwalk } from "./archipelago.js";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { colorHex } from "./cosmetics.mjs";
import {
  maps,
  stageFor,
  stages,
  spawn,
  walkable,
  elevation,
  inWater,
  inVoid,
  itemPos,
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
    mobileCrouch = false,
    mobileFlyUp = false,
    mobilePtt = false,
    crouchAmt = 0,
    myStandingY = 1.62,
    activeSlot = 0,
    brace = false,
    slotPrevHeld = false,
    slotNextHeld = false,
    jumpY = 0,
    jumpVy = 0,
    fallSeq = null,
    loseUntil = 0,
    vrGrab = null,
    lastHudMsg = "",
    localPreviewStyle = { color: "aqua", hat: "goggles", back: "none" },
    wardrobeOpen = false,
    wardrobeMix = 0,
    wardrobeSpin = 0,
    wardrobeDrag = null;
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
  const [gate, pilot, pawModel] = await Promise.all(
    ["gate", "pilot", "paw"].map(
      async (id) => (await loader.loadAsync(id + ".glb")).scene,
    ),
  );
  // Bake world transforms into jaw & mouth so their pivots are exact and centered at x=0.
  pilot.updateMatrixWorld(true);
  for (const name of ["jaw", "mouth"]) {
    const part = pilot.getObjectByName(name);
    part.geometry = part.geometry.clone();
    part.geometry.applyMatrix4(part.matrixWorld);
    part.position.set(0, 0, 0);
    part.rotation.set(0, 0, 0);
    part.scale.set(1, 1, 1);
    part.geometry.computeBoundingBox();
    const box = part.geometry.boundingBox;
    const pivot = box.getCenter(new T.Vector3());
    if (name === "jaw") {
      // Hinge the jaw from its back-top center (x=0) so it swings open naturally without shifting sideways
      pivot.set(0, box.max.y - 0.012, box.min.z + 0.01);
    } else {
      pivot.x = 0;
    }
    part.geometry.translate(-pivot.x, -pivot.y, -pivot.z);
    part.position.copy(pivot);
  }
  const ikUpperGeo = new T.CylinderGeometry(0.062, 0.054, 1, 10);
  ikUpperGeo.translate(0, 0.5, 0);
  ikUpperGeo.rotateX(Math.PI / 2);
  const ikForeGeo = new T.CylinderGeometry(0.054, 0.044, 1, 10);
  ikForeGeo.translate(0, 0.5, 0);
  ikForeGeo.rotateX(Math.PI / 2);
  const ikElbowGeo = new T.SphereGeometry(0.056, 10, 8);
  // 3D cartoon splash / lava / cloud-void particle burst pool
  const splashGeo = new T.DodecahedronGeometry(0.11, 0);
  const splashPool = Array.from({ length: 28 }, () => {
    const m = new T.Mesh(
      splashGeo,
      new T.MeshBasicMaterial({
        color: 0x7df3ff,
        transparent: true,
        opacity: 0.92,
      }),
    );
    m.visible = false;
    scene.add(m);
    return { m, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.9 };
  });
  function spawnSplash(x, y, z, theme, isVoid) {
    const palette = isVoid
      ? [0xfffcf0, 0xd8f1ff]
      : theme === "volcano" || theme === "red"
        ? [0xff6b2b, 0xffd24c]
        : [0x29d4f2, 0xe8fdff];
    splashPool.forEach((p, i) => {
      const ang = (i / splashPool.length) * Math.PI * 2 + (i % 3) * 0.23;
      const spd = 1.4 + (i % 5) * 0.55;
      p.m.position.set(x, Math.max(0.05, y), z);
      p.m.material.color.setHex(palette[i % palette.length]);
      p.m.scale.setScalar(0.6 + (i % 4) * 0.35);
      p.m.visible = true;
      p.vx = Math.cos(ang) * spd;
      p.vy = 2.6 + (i % 6) * 0.55;
      p.vz = Math.sin(ang) * spd;
      p.maxLife = 0.75 + (i % 4) * 0.16;
      p.life = p.maxLife;
    });
  }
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
  // Rig a sculpted paw.glb instance (3 fingers + thumb, 2 phalanges each, team sleeve + brass bracer)
  function buildSculptedPaw(side, colorHex) {
    const root = new T.Group();
    const holder = group(root);
    if (side < 0) holder.scale.x = -1;
    const meshRoot = pawModel.clone(true);
    holder.add(meshRoot);
    meshRoot.updateMatrixWorld(true);
    const sleeveMesh = meshRoot.getObjectByName("sleeve");
    let cuffMat = null;
    if (sleeveMesh) {
      cuffMat = sleeveMesh.material.clone();
      cuffMat.color.set(colorHex).multiplyScalar(0.58);
      sleeveMesh.material = cuffMat;
    }
    const rim1 = meshRoot.getObjectByName("rim1");
    let rimMat = null;
    if (rim1) {
      rimMat = rim1.material.clone();
      rim1.material = rimMat;
    }
    const rigFinger = (nameA, nameB, tag) => {
      const mA = meshRoot.getObjectByName(nameA);
      const mB = meshRoot.getObjectByName(nameB);
      const prox = new T.Group();
      const dist = new T.Group();
      if (mA) {
        const bA = new T.Box3().setFromObject(mA);
        const cA = bA.getCenter(new T.Vector3());
        // Knuckle pivot sits at the back-most Z (closest to palm, max.z since fingers point -Z)
        prox.position.set(cA.x, cA.y, bA.max.z);
        meshRoot.add(prox);
        prox.updateWorldMatrix(true, false);
        prox.attach(mA);
        if (tag) mA.name = tag;
        if (mB) {
          const bB = new T.Box3().setFromObject(mB);
          const cB = bB.getCenter(new T.Vector3());
          dist.position.set(
            cB.x - prox.position.x,
            cB.y - prox.position.y,
            bB.max.z - prox.position.z,
          );
          prox.add(dist);
          dist.updateWorldMatrix(true, false);
          dist.attach(mB);
        }
      }
      return { prox, dist };
    };
    const fingers = [
      rigFinger("f0a", "f0b", "vrFinger0" + (side < 0 ? "L" : "R")),
      rigFinger("f1a", "f1b", null),
      rigFinger("f2a", "f2b", null),
      rigFinger("thA", "thB", null),
    ];
    const wristAnchor = group(root);
    wristAnchor.position.set(0, 0, 0.095);
    return {
      root,
      fingers,
      cuffMat: rimMat || cuffMat,
      sleeveMat: cuffMat,
      wristAnchor,
      baseColor: rimMat ? rimMat.color.clone() : new T.Color(colorHex),
      posTmp: vec(),
      qTmp: new T.Quaternion(),
      hasInit: false,
    };
  }
  function makeVrHand(side, colorHex) {
    const paw = buildSculptedPaw(side, colorHex);
    paw.root.visible = false;
    scene.add(paw.root);
    return paw;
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
    const stretch =
      rawDist > maxReach * 0.96
        ? Math.min(1.85, rawDist / (maxReach * 0.96))
        : 1;
    const L1 = baseL1 * stretch,
      L2 = baseL2 * stretch;
    const d = Math.min(rawDist, L1 + L2 - 0.002);
    const cosA = T.MathUtils.clamp(
      (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d),
      -1,
      1,
    );
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    // Natural outward + downward + slightly backward elbow pole (clears torso cleanly)
    ikPole
      .set(side * 0.94, -0.46, backZ)
      .applyQuaternion(bodyQuat)
      .normalize();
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
    modes = new Map(),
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
    const ghostMat = new T.MeshStandardMaterial({
      color: 0x7ef7ff,
      emissive: 0x22b8cf,
      emissiveIntensity: 0.65,
      transparent: true,
      opacity: 0.42,
      flatShading: true,
      roughness: 0.35,
      depthWrite: false,
    });
    const origMats = new Map();
    let isGhostLook = false;
    function setGhostLook(on) {
      if (on === isGhostLook) return;
      isGhostLook = on;
      for (const o of parts) {
        if (on) {
          if (!origMats.has(o)) origMats.set(o, o.material);
          o.material = ghostMat;
        } else if (origMats.has(o)) {
          o.material = origMats.get(o);
        }
      }
      shadow.visible = !on;
    }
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
    const outfitParts = [];
    for (const o of parts) {
      const n = o.name;
      if (/^(cape|scarf|arm)/.test(n)) {
        o.material = o.material.clone();
        const mult = n === "cape" ? 0.38 : 0.56;
        o.material.color.set(colors[id]).multiplyScalar(mult);
        outfitParts.push({ o, mult });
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
    const jawRestY = jaw.position.y;
    const mouthRestY = mouth.position.y;
    // Subtle left & right mouth corners tucked cleanly at the muzzle edges
    const lipCornerMat = new T.MeshStandardMaterial({
      color: 0x3b1e1a,
      flatShading: true,
      roughness: 0.72,
    });
    const lipSides = [-1, 1].map((side) => {
      const corner = group(head);
      corner.position.set(side * 0.068, mouthRestY + 0.002, 0.202);
      const dark = new T.Mesh(new T.SphereGeometry(0.012, 8, 6), lipCornerMat);
      dark.scale.set(0.85, 0.65, 1.15);
      corner.add(dark);
      return { corner, side, baseX: side * 0.068, baseY: mouthRestY + 0.002 };
    });
    const eyes = parts.filter((o) => /^(eye|glint)/.test(o.name));
    const earPivots = [-1, 1].map((side) => {
      const eg = group(head);
      eg.position.set(side * 0.115, 0.055, -0.035);
      const suf = side < 0 ? "L" : "R";
      for (const o of parts) {
        if (
          o.name === "ear" + suf ||
          o.name === "inner" + suf ||
          o.name === "tuft" + suf
        ) {
          parent(o, eg);
        }
      }
      return { eg, side };
    });
    const goggleGroup = group(head);
    for (const o of parts) {
      if (/^(goggle|bridge|shine|light)/.test(o.name)) {
        parent(o, goggleGroup);
      }
    }
    const cloak = parts.filter((o) => /^(cape|border|edge)/.test(o.name));
    // 3D Cartoon Head Cosmetics (snugly fitted to pilot.glb head: y=0.11 x=±0.150, y=0.16 x=±0.083)
    const hatGoldMat = new T.MeshStandardMaterial({
      color: 0xffd24c,
      emissive: 0x6b4400,
      emissiveIntensity: 0.22,
      metalness: 0.45,
      roughness: 0.32,
      flatShading: true,
    });
    const hatCrown = group(head);
    hatCrown.position.set(0, 0.19, -0.018);
    hatCrown.rotation.x = -0.08;
    hatCrown.scale.setScalar(1.35);
    const crownBand = new T.Mesh(
      new T.CylinderGeometry(0.095, 0.086, 0.062, 10),
      hatGoldMat,
    );
    hatCrown.add(crownBand);
    for (let ci = 0; ci < 5; ci++) {
      const a = (ci / 5) * Math.PI * 2;
      const tip = new T.Mesh(new T.ConeGeometry(0.026, 0.075, 4), hatGoldMat);
      tip.position.set(Math.sin(a) * 0.084, 0.056, Math.cos(a) * 0.084);
      hatCrown.add(tip);
    }
    const crownGem = new T.Mesh(
      new T.OctahedronGeometry(0.022, 0),
      new T.MeshBasicMaterial({ color: 0xff4d6d }),
    );
    crownGem.position.set(0, 0.008, 0.096);
    hatCrown.add(crownGem);

    const hatWizard = group(head);
    hatWizard.position.set(0, 0.135, -0.025);
    hatWizard.rotation.x = -0.12;
    hatWizard.scale.setScalar(1.34);
    const wizMat = new T.MeshStandardMaterial({
      color: 0x3b358c,
      roughness: 0.72,
      flatShading: true,
    });
    const wizBrim = new T.Mesh(
      new T.CylinderGeometry(0.215, 0.228, 0.026, 16),
      wizMat,
    );
    const wizCone = new T.Mesh(new T.ConeGeometry(0.138, 0.31, 12), wizMat);
    wizCone.position.y = 0.15;
    const wizBand = new T.Mesh(
      new T.CylinderGeometry(0.138, 0.144, 0.04, 12),
      hatGoldMat,
    );
    wizBand.position.y = 0.026;
    hatWizard.add(wizBrim, wizCone, wizBand);

    const hatPirate = group(head);
    hatPirate.position.set(0, 0.132, -0.02);
    hatPirate.rotation.x = -0.08;
    hatPirate.scale.setScalar(1.32);
    const pirMat = new T.MeshStandardMaterial({
      color: 0x1d2b3a,
      roughness: 0.75,
      flatShading: true,
    });
    const pirTrim = new T.MeshStandardMaterial({
      color: 0xd9383a,
      roughness: 0.65,
      flatShading: true,
    });
    const pirBase = new T.Mesh(new T.BoxGeometry(0.31, 0.105, 0.145), pirMat);
    pirBase.position.y = 0.04;
    const pirCrest = new T.Mesh(
      new T.CylinderGeometry(0.105, 0.145, 0.105, 10),
      pirMat,
    );
    pirCrest.position.y = 0.085;
    const pirStripe = new T.Mesh(
      new T.BoxGeometry(0.32, 0.026, 0.152),
      pirTrim,
    );
    pirStripe.position.y = 0.002;
    const pirEmblem = new T.Mesh(new T.OctahedronGeometry(0.03, 0), hatGoldMat);
    pirEmblem.position.set(0, 0.055, 0.082);
    hatPirate.add(pirBase, pirCrest, pirStripe, pirEmblem);

    const hatHalo = group(head);
    hatHalo.position.set(0, 0.39, -0.02);
    hatHalo.scale.setScalar(1.18);
    const haloRing = new T.Mesh(
      new T.TorusGeometry(0.13, 0.02, 8, 22),
      new T.MeshBasicMaterial({ color: 0xffe066 }),
    );
    haloRing.rotation.x = Math.PI / 2;
    hatHalo.add(haloRing);

    const hatCrystal = group(head);
    hatCrystal.position.set(0, 0.2, -0.005);
    hatCrystal.rotation.x = -0.08;
    hatCrystal.scale.setScalar(1.32);
    const crysMat = new T.MeshStandardMaterial({
      color: 0x6ef5ed,
      emissive: 0x1ba8b8,
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.3,
      flatShading: true,
    });
    const crysBand = new T.Mesh(
      new T.TorusGeometry(0.082, 0.011, 6, 14, Math.PI),
      hatGoldMat,
    );
    crysBand.rotation.x = Math.PI / 2;
    crysBand.rotation.z = Math.PI;
    crysBand.position.set(0, -0.01, -0.02);
    hatCrystal.add(crysBand);
    [-0.058, 0, 0.058].forEach((cx, ci) => {
      const gem = new T.Mesh(
        new T.OctahedronGeometry(ci === 1 ? 0.042 : 0.028, 0),
        crysMat,
      );
      gem.scale.set(0.85, 1.45, 0.85);
      gem.position.set(cx, ci === 1 ? 0.024 : 0.006, ci === 1 ? 0.018 : 0);
      hatCrystal.add(gem);
    });

    const hatExplorer = group(head);
    hatExplorer.position.set(0, 0.088, -0.015);
    hatExplorer.rotation.x = -0.06;
    hatExplorer.scale.setScalar(1.24);
    const expMat = new T.MeshStandardMaterial({
      color: 0xc9894c,
      roughness: 0.78,
      flatShading: true,
    });
    const expDome = new T.Mesh(
      new T.SphereGeometry(0.162, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      expMat,
    );
    const expVisor = new T.Mesh(
      new T.BoxGeometry(0.2, 0.022, 0.12),
      new T.MeshStandardMaterial({
        color: 0x7c4824,
        roughness: 0.8,
        flatShading: true,
      }),
    );
    expVisor.position.set(0, 0.055, 0.16);
    expVisor.rotation.x = 0.08;
    const expBadge = new T.Mesh(
      new T.CylinderGeometry(0.028, 0.028, 0.014, 8),
      hatGoldMat,
    );
    expBadge.rotation.x = Math.PI / 2;
    expBadge.position.set(0, 0.095, 0.145);
    hatExplorer.add(expDome, expVisor, expBadge);

    const hatFlower = group(head);
    hatFlower.position.set(0, 0.18, -0.018);
    hatFlower.rotation.x = -0.1;
    hatFlower.scale.setScalar(1.35);
    const vineMat = new T.MeshStandardMaterial({
      color: 0x4bbf6b,
      roughness: 0.75,
      flatShading: true,
    });
    const vine = new T.Mesh(new T.TorusGeometry(0.088, 0.014, 6, 16), vineMat);
    vine.rotation.x = Math.PI / 2;
    hatFlower.add(vine);
    const flowerColors = [
      0xff7eb6, 0xffe066, 0xff9f68, 0xc5a0ff, 0x7ef2ff, 0xff7eb6,
    ];
    for (let fi = 0; fi < 6; fi++) {
      const a = (fi / 6) * Math.PI * 2;
      const fl = new T.Mesh(
        new T.DodecahedronGeometry(0.028, 0),
        new T.MeshStandardMaterial({
          color: flowerColors[fi],
          roughness: 0.6,
          flatShading: true,
        }),
      );
      fl.position.set(Math.sin(a) * 0.092, 0.016, Math.cos(a) * 0.092);
      hatFlower.add(fl);
    }

    const hatViking = group(head);
    hatViking.position.set(0, 0.085, -0.015);
    hatViking.rotation.x = -0.05;
    hatViking.scale.setScalar(1.26);
    const ironMat = new T.MeshStandardMaterial({
      color: 0x78889a,
      metalness: 0.5,
      roughness: 0.42,
      flatShading: true,
    });
    const hornMat = new T.MeshStandardMaterial({
      color: 0xfff0d4,
      roughness: 0.6,
      flatShading: true,
    });
    const vikDome = new T.Mesh(
      new T.SphereGeometry(0.164, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      ironMat,
    );
    const vikBand = new T.Mesh(
      new T.CylinderGeometry(0.168, 0.168, 0.032, 12),
      hatGoldMat,
    );
    vikBand.position.y = 0.018;
    hatViking.add(vikDome, vikBand);
    for (const hs of [-1, 1]) {
      const h1 = new T.Mesh(new T.ConeGeometry(0.032, 0.16, 7), hornMat);
      h1.position.set(hs * 0.18, 0.095, 0.01);
      h1.rotation.z = -hs * 0.85;
      hatViking.add(h1);
    }

    const hatAstro = group(head);
    hatAstro.position.set(0, 0.045, 0.0);
    const astroBubble = new T.Mesh(
      new T.SphereGeometry(0.275, 18, 14),
      new T.MeshStandardMaterial({
        color: 0x9ef4ff,
        emissive: 0x1b6b85,
        emissiveIntensity: 0.18,
        transparent: true,
        opacity: 0.3,
        roughness: 0.1,
        metalness: 0.2,
        depthWrite: false,
      }),
    );
    const astroCollar = new T.Mesh(
      new T.TorusGeometry(0.185, 0.024, 8, 16),
      hatGoldMat,
    );
    astroCollar.rotation.x = Math.PI / 2;
    astroCollar.position.y = -0.18;
    hatAstro.add(astroBubble, astroCollar);

    const extras = finery(head, body, g);
    const hats = {
      ...extras.hat,
      goggles: goggleGroup,
      explorer: hatExplorer,
      crown: hatCrown,
      flower: hatFlower,
      wizard: hatWizard,
      pirate: hatPirate,
      viking: hatViking,
      halo: hatHalo,
      crystal: hatCrystal,
      astro: hatAstro,
    };
    Object.values(hats).forEach((h) => (h.visible = false));
    goggleGroup.visible = true;

    // 3D Cartoon Back Accessories (positioned outside pilot.glb cape slope z∈[-0.27,-0.34] at y∈[0.95,1.2])
    const backPack = group(body);
    backPack.position.set(0, 1.05, -0.37);
    backPack.rotation.x = 0.25;
    const packMat = new T.MeshStandardMaterial({
      color: 0x8f5633,
      roughness: 0.82,
      flatShading: true,
    });
    const packMain = new T.Mesh(new T.BoxGeometry(0.28, 0.34, 0.15), packMat);
    const packFlap = new T.Mesh(
      new T.BoxGeometry(0.3, 0.11, 0.165),
      new T.MeshStandardMaterial({
        color: 0xb87544,
        roughness: 0.78,
        flatShading: true,
      }),
    );
    packFlap.position.set(0, 0.13, -0.005);
    const packBuckle = new T.Mesh(
      new T.BoxGeometry(0.06, 0.055, 0.03),
      hatGoldMat,
    );
    packBuckle.position.set(0, 0.075, -0.088);
    const packRoll = new T.Mesh(
      new T.CylinderGeometry(0.055, 0.055, 0.32, 8),
      new T.MeshStandardMaterial({
        color: 0x4ca87b,
        roughness: 0.8,
        flatShading: true,
      }),
    );
    packRoll.rotation.z = Math.PI / 2;
    packRoll.position.set(0, 0.21, 0);
    backPack.add(packMain, packFlap, packBuckle, packRoll);

    const backLantern = group(body);
    backLantern.position.set(0.22, 1.16, -0.32);
    const lanRod = new T.Mesh(
      new T.CylinderGeometry(0.015, 0.015, 0.36, 6),
      hatGoldMat,
    );
    lanRod.position.set(-0.04, 0.1, 0);
    lanRod.rotation.z = -0.25;
    const lanGlow = new T.Mesh(
      new T.OctahedronGeometry(0.085, 0),
      new T.MeshBasicMaterial({ color: 0xffe478 }),
    );
    lanGlow.position.set(0.03, 0.26, -0.03);
    const lanCap = new T.Mesh(new T.ConeGeometry(0.09, 0.07, 6), hatGoldMat);
    lanCap.position.set(0.03, 0.35, -0.03);
    backLantern.add(lanRod, lanGlow, lanCap);

    const backStar = group(body);
    backStar.position.set(0, 1.1, -0.35);
    backStar.rotation.x = 0.24;
    const starCore = new T.Mesh(new T.OctahedronGeometry(0.14, 0), hatGoldMat);
    starCore.scale.set(1.15, 1.15, 0.45);
    const starRing = new T.Mesh(
      new T.TorusGeometry(0.19, 0.022, 6, 16),
      crysMat,
    );
    backStar.add(starCore, starRing);

    const backWings = group(body);
    backWings.position.set(0, 1.15, -0.32);
    const wingMat = new T.MeshStandardMaterial({
      color: 0xffe07d,
      emissive: 0x805400,
      emissiveIntensity: 0.24,
      roughness: 0.36,
      flatShading: true,
    });
    const wingParts = [-1, 1].map((ws) => {
      const wg = group(backWings);
      wg.position.set(ws * 0.09, 0.02, 0);
      const f1 = new T.Mesh(new T.BoxGeometry(0.38, 0.13, 0.03), wingMat);
      f1.position.set(ws * 0.19, 0.08, -0.02);
      f1.rotation.z = ws * 0.34;
      const f2 = new T.Mesh(new T.BoxGeometry(0.32, 0.11, 0.028), wingMat);
      f2.position.set(ws * 0.16, -0.03, -0.01);
      f2.rotation.z = ws * 0.12;
      const f3 = new T.Mesh(new T.BoxGeometry(0.24, 0.09, 0.026), wingMat);
      f3.position.set(ws * 0.12, -0.13, 0);
      f3.rotation.z = -ws * 0.12;
      wg.add(f1, f2, f3);
      return { wg, ws };
    });

    const backJetpack = group(body);
    backJetpack.position.set(0, 1.07, -0.37);
    backJetpack.rotation.x = 0.24;
    const jetMat = new T.MeshStandardMaterial({
      color: 0xe35449,
      roughness: 0.45,
      metalness: 0.35,
      flatShading: true,
    });
    const jetFlameMat = new T.MeshBasicMaterial({ color: 0x56f0ff });
    for (const js of [-1, 1]) {
      const tank = new T.Mesh(
        new T.CylinderGeometry(0.068, 0.072, 0.34, 9),
        jetMat,
      );
      tank.position.set(js * 0.095, 0, 0);
      const cap = new T.Mesh(new T.ConeGeometry(0.068, 0.09, 9), hatGoldMat);
      cap.position.set(js * 0.095, 0.21, 0);
      const flame = new T.Mesh(new T.ConeGeometry(0.052, 0.16, 7), jetFlameMat);
      flame.rotation.x = Math.PI;
      flame.position.set(js * 0.095, -0.24, 0);
      backJetpack.add(tank, cap, flame);
    }

    const backs = {
      ...extras.back,
      pack: backPack,
      lantern: backLantern,
      star: backStar,
      wings: backWings,
      jetpack: backJetpack,
    };
    Object.values(backs).forEach((b) => (b.visible = false));

    function setStyle(style) {
      const hex = colorHex(style?.color, id);
      for (const { o, mult } of outfitParts) {
        o.material.color.set(hex).multiplyScalar(mult);
      }
      for (const l of limbs) {
        l.ik.upper.material.color.set(hex).multiplyScalar(0.56);
        if (l.vrHand.sleeveMat) {
          l.vrHand.sleeveMat.color.set(hex).multiplyScalar(0.58);
        }
      }
      const hatId = style?.hat || "goggles";
      for (const [k, mesh] of Object.entries(hats)) {
        mesh.visible = k === hatId;
      }
      // Keep fox ears ALWAYS visible — fold them cutely outward under full-sized hats so zero baldness & zero clipping!
      const foldEars =
        hatId === "aviator" ||
        hatId === "cap" ||
        hatId === "captain" ||
        hatId === "explorer" ||
        hatId === "wizard" ||
        hatId === "pirate" ||
        hatId === "viking";
      const tiltEars =
        hatId === "crown" || hatId === "flower" || hatId === "crystal";
      const shrinkEars = hatId === "astro";
      for (const { eg, side } of earPivots) {
        eg.rotation.z = foldEars
          ? -side * 0.72
          : tiltEars
            ? -side * 0.34
            : shrinkEars
              ? -side * 0.24
              : 0;
        eg.position.set(
          side * (foldEars ? 0.155 : tiltEars ? 0.13 : 0.115),
          foldEars ? 0.005 : tiltEars ? 0.04 : 0.055,
          -0.035,
        );
        eg.scale.setScalar(shrinkEars ? 0.72 : 1);
      }
      for (const [k, model] of Object.entries(extras.pet))
        model.visible = k === style?.pet;
      const backId = style?.back || "none";
      for (const [k, mesh] of Object.entries(backs)) {
        mesh.visible = k === backId;
      }
    }
    function animate(t, speed, dt, pos, extra = null) {
      extras.animate(t, speed);
      const amp = voice.volume(id);
      const blinkCycle = (t + id * 1.7) % 4.6;
      const blinkScale =
        blinkCycle > 4.44
          ? Math.max(0.08, Math.abs(blinkCycle - 4.52) / 0.08)
          : 1;
      for (const e of eyes) e.scale.y = blinkScale;
      // Centered, hinged cartoon jaw with sculpted left/right mouth corners
      jaw.position.y = T.MathUtils.damp(
        jaw.position.y,
        jawRestY - amp * 0.01,
        22,
        dt,
      );
      jaw.rotation.x = T.MathUtils.damp(jaw.rotation.x, amp * 0.28, 22, dt);
      mouth.scale.y = T.MathUtils.damp(mouth.scale.y, 1 + amp * 0.42, 22, dt);
      mouth.scale.x = T.MathUtils.damp(mouth.scale.x, 1 - amp * 0.06, 22, dt);
      mouth.position.y = mouthRestY - amp * 0.009;
      for (const { corner, side, baseX, baseY } of lipSides) {
        corner.position.x = T.MathUtils.damp(
          corner.position.x,
          baseX + side * amp * 0.008,
          22,
          dt,
        );
        corner.position.y = T.MathUtils.damp(
          corner.position.y,
          baseY - amp * 0.006,
          22,
          dt,
        );
        corner.rotation.z = T.MathUtils.damp(
          corner.rotation.z,
          -side * amp * 0.22,
          22,
          dt,
        );
      }
      if (!active) {
        const targetHeadY =
          wardrobeMix > 0.05
            ? T.MathUtils.lerp(
                0.15 * Math.sin(t * 1.4 + id),
                0.14 * Math.sin(t * 0.9),
                wardrobeMix,
              )
            : 0.15 * Math.sin(t * 1.4 + id);
        head.rotation.y = T.MathUtils.damp(head.rotation.y, targetHeadY, 8, dt);
        head.position.y = 1.61 + 0.009 * Math.sin(t * 2 + id);
      }
      for (const c of cloak)
        c.rotation.x = 0.023 * Math.sin(t * 2.5 + id) + 0.07 * speed;
      if (hatHalo.visible) {
        hatHalo.position.y = 0.39 + 0.016 * Math.sin(t * 3.1 + id);
        hatHalo.rotation.y = t * 0.9;
      }
      if (hatCrystal.visible) {
        hatCrystal.position.y = 0.2 + 0.008 * Math.sin(t * 2.7 + id);
      }
      if (backWings.visible) {
        for (const { wg, ws } of wingParts) {
          wg.rotation.y = -ws * (0.28 + 0.14 * Math.sin(t * 3.4 + id));
        }
      }
      if (backStar.visible) {
        starRing.rotation.z = t * 1.1;
      }
      if (backLantern.visible) {
        lanGlow.position.y = 0.26 + 0.016 * Math.sin(t * 2.8 + id);
      }
      const stride = pos?.length === 25 ? 10 : 8;
      const hasHands = pos?.length === 21 || pos?.length === 25;
      const crouch = extra?.crouch || 0;
      body.rotation.x = T.MathUtils.damp(
        body.rotation.x,
        crouch * 0.16,
        16,
        dt,
      );
      limbs.forEach(({ leg, arm, glove, digits, side, ik, vrHand }, j) => {
        const swing = Math.sin(t * 9) * side * speed;
        // Real kneeling / crouching leg pose (left leg tucked forward, right knee bent back) instead of squashing!
        const kneelLeg =
          crouch > 0.05 ? (j === 0 ? -crouch * 0.88 : crouch * 0.72) : 0;
        leg.rotation.x = T.MathUtils.damp(
          leg.rotation.x,
          kneelLeg + swing * (0.59 - crouch * 0.25),
          16,
          dt,
        );
        let armX = -swing * 0.52 + 0.04 * Math.sin(t * 1.8 + id);
        let armZ = 0;
        let pcGrip = 0;
        if (extra?.falling) {
          armX = -2.4 + 0.35 * Math.sin(t * 16 + j * 2);
          armZ = side * 0.42;
          leg.rotation.x = 0.55 * Math.sin(t * 15 + j * 2);
        } else if (extra?.carrying && (j === 1 || extra.both)) {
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
          if (
            extra?.localVr &&
            extra.snapHand &&
            extra.snapHand.handIndex === j
          ) {
            // Magnetically lock the grabbing VR hand directly onto the moving lever knob!
            vrHand.root.position.copy(extra.snapHand.target);
            vrHand.root.quaternion.copy(vrHand.qTmp);
            vrHand.hasInit = true;
          } else if (extra?.localVr || !vrHand.hasInit) {
            vrHand.root.position.copy(vrHand.posTmp);
            vrHand.root.quaternion.copy(vrHand.qTmp);
            vrHand.hasInit = true;
          } else {
            // Anchor remote VR hands directly to synced headPos (no double-lerp drift!) + match crouched/standing eye height
            if (extra?.vrScale) {
              const { headPos, armScale, eyeY } = extra.vrScale;
              vrHand.posTmp.x =
                headPos[0] + (vrHand.posTmp.x - headPos[0]) * armScale;
              vrHand.posTmp.y =
                eyeY + (vrHand.posTmp.y - headPos[1]) * armScale;
              vrHand.posTmp.z =
                headPos[2] + (vrHand.posTmp.z - headPos[2]) * armScale;
            }
            // Keep remote VR hands cleanly outside the fox's plump torso when held near the waist
            const dx = vrHand.posTmp.x - g.position.x;
            const dz = vrHand.posTmp.z - g.position.z;
            const dy = vrHand.posTmp.y - g.position.y;
            const rad = Math.hypot(dx, dz);
            if (dy > 0.45 && dy < 1.38 && rad < 0.28) {
              const push = rad > 0.01 ? 0.28 / rad : 1;
              vrHand.posTmp.x =
                g.position.x + (rad > 0.01 ? dx * push : -side * 0.28);
              vrHand.posTmp.z = g.position.z + (rad > 0.01 ? dz * push : 0.14);
            }
            const k = 1 - Math.exp(-dt * 28);
            vrHand.root.position.lerp(vrHand.posTmp, k);
            vrHand.root.quaternion.slerp(vrHand.qTmp, k);
          }
          vrHand.fingers.forEach(({ prox, dist }, fi) => {
            // Note: holder mirrors left hand (scale.x = -1), so positive local rotation.y curls INWARD on both hands!
            if (fi === 3) {
              prox.rotation.x = T.MathUtils.damp(
                prox.rotation.x,
                -thumbCurl * 0.52,
                22,
                dt,
              );
              prox.rotation.y = T.MathUtils.damp(
                prox.rotation.y,
                thumbCurl * 0.62,
                22,
                dt,
              );
              dist.rotation.y = T.MathUtils.damp(
                dist.rotation.y,
                thumbCurl * 0.52,
                22,
                dt,
              );
            } else {
              const c = fi === 0 ? indexCurl : gripCurl;
              prox.rotation.y = T.MathUtils.damp(
                prox.rotation.y,
                c * 1.12,
                22,
                dt,
              );
              dist.rotation.y = T.MathUtils.damp(
                dist.rotation.y,
                c * 1.02,
                22,
                dt,
              );
            }
          });
          // Keep glove hidden in VR so only the sleek vrHand + IK arm renders (digits stay synced for tests)
          if (glove.parent !== arm) arm.add(glove);
          glove.visible = false;
          if (showHand) {
            vrHand.root.updateWorldMatrix(true, false);
            vrHand.wristAnchor.getWorldPosition(ikV2);
            if (extra?.localVr && extra.shoulders) {
              solveIkArm(
                ik,
                extra.shoulders[j],
                ikV2,
                side,
                extra.bodyQuat,
                0.45,
              );
            } else {
              // pilot.glb faces +Z, so character's LEFT shoulder is +X (-side) and RIGHT shoulder is -X (-side)
              g.updateWorldMatrix(true, false);
              shTmp.set(-side * 0.255, 1.22, 0).applyMatrix4(g.matrixWorld);
              g.getWorldQuaternion(bodyQTmp);
              solveIkArm(ik, shTmp, ikV2, -side, bodyQTmp, -0.45);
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
    return {
      g,
      head,
      badge,
      animate,
      limbs,
      setGhostLook,
      setStyle,
      hats,
      pets: extras.pet,
      backs,
    };
  }

  // Gleaming 3D colored key prop for inventory holding (ring lies flat in the same plane as shaft & teeth!)
  function makeHeldKey() {
    const k = new T.Group();
    const mat = new T.MeshStandardMaterial({
      color: 0xffd038,
      emissive: 0x6b3f00,
      emissiveIntensity: 0.28,
      metalness: 0.52,
      roughness: 0.28,
      flatShading: true,
    });
    const bow = new T.Mesh(new T.TorusGeometry(0.032, 0.009, 8, 16), mat);
    bow.rotation.x = Math.PI / 2;
    bow.position.set(0, 0, -0.025);
    k.add(bow);
    const shaft = new T.Mesh(new T.BoxGeometry(0.014, 0.012, 0.125), mat);
    shaft.position.set(0, 0, -0.115);
    k.add(shaft);
    const t1 = new T.Mesh(new T.BoxGeometry(0.034, 0.012, 0.016), mat);
    t1.position.set(0.018, 0, -0.162);
    k.add(t1);
    const t2 = new T.Mesh(new T.BoxGeometry(0.026, 0.012, 0.015), mat);
    t2.position.set(0.014, 0, -0.136);
    k.add(t2);
    k.userData.mat = mat;
    k.visible = false;
    return k;
  }
  const heldKeyPc = makeHeldKey();
  const heldKeyVr = makeHeldKey();
  const snapTmp = vec(),
    loads = new Map(),
    anchors = new Map(),
    iceVelocity = vec(),
    loadTarget = vec();
  const buttons = [new Set(), new Set()];
  const loadRotation = new T.Quaternion(),
    centre = new T.Vector3(0, 0.545, 0);
  const handRotation = (i) => grips[i].getWorldQuaternion(new T.Quaternion());
  const handPoint = (i) => grips[i].getWorldPosition(vec());
  function bindWrist(i, point) {
    return { point, relative: handRotation(i).invert().multiply(loadRotation) };
  }
  const screenGrip = vec(),
    gripBounds = new T.Box3(
      new T.Vector3(-0.55, 0, -0.55),
      new T.Vector3(0.55, 1.09, 0.55),
    );
  function aimGrip(index) {
    const ray = new T.Ray(
      camera.getWorldPosition(vec()).sub(frame.crate(index)),
      camera.getWorldDirection(vec()),
    );
    if (!ray.intersectBox(gripBounds, screenGrip)) {
      ray.direction.set(0, 0.78, 0).sub(ray.origin).normalize();
      if (!ray.intersectBox(gripBounds, screenGrip))
        screenGrip.set(0.2, 0.78, 0.55);
    }
  }
  function resetLoad() {
    anchors.clear();
    loadRotation.identity();
    brace = false;
    platform.brace?.(false);
  }
  function toggleBrace() {
    if (state?.game?.carried?.[state.me] == null || r.xr.isPresenting) return;
    brace = !brace;
    platform.brace?.(brace);
  }
  function attach(hand, index) {
    if (!grips[hand]?.visible) return false;
    // Store the controller contact in crate coordinates, not the other hand's midpoint.
    if (!anchors.size) loadRotation.identity();
    const local = handPoint(hand)
      .sub(frame.crate(index))
      .sub(centre)
      .applyQuaternion(loadRotation.clone().invert())
      .add(centre);
    const point = gripBounds.clampPoint(local, vec());
    if (local.distanceTo(point) > 0.18) return false;
    anchors.set(hand, bindWrist(hand, point.sub(centre)));
    return true;
  }
  function moveLoad(index, xr, dt) {
    const at = frame.crate(index);
    if (xr) {
      if (!anchors.size) return at;
      for (const hand of anchors.keys()) if (!grips[hand].visible) return at;
      const [primary, secondary] = anchors.keys();
      const first = anchors.get(primary);
      const rotation = handRotation(primary).multiply(first.relative);
      if (secondary != null) {
        const span = anchors
          .get(secondary)
          .point.clone()
          .sub(first.point)
          .applyQuaternion(rotation);
        const hands = handPoint(secondary).sub(handPoint(primary));
        if (span.lengthSq() > 0.0025 && hands.lengthSq() > 0.0025)
          rotation.premultiply(
            new T.Quaternion().setFromUnitVectors(
              span.normalize(),
              hands.normalize(),
            ),
          );
      }
      loadTarget.set(0, 0, 0);
      for (const [hand, anchor] of anchors)
        loadTarget.add(
          handPoint(hand).sub(anchor.point.clone().applyQuaternion(rotation)),
        );
      loadTarget.multiplyScalar(1 / anchors.size).sub(centre);
      const up = vec().set(0, 1, 0).applyQuaternion(rotation.clone().invert());
      const floor =
        0.55 * (Math.abs(up.x) + Math.abs(up.y) + Math.abs(up.z) - 1);
      loadTarget.y = T.MathUtils.clamp(loadTarget.y, floor, 3);
      const pos = [rig.position.x, rig.position.z];
      if (
        !walkable(island, state.game, loadTarget.x, loadTarget.z) ||
        !canReach(island, state.game, pos, loadTarget)
      )
        return at;
      loadRotation.copy(rotation);
      return loadTarget;
    } else {
      camera.getWorldPosition(loadTarget);
      loadTarget.x -= 0.89 * Math.sin(yaw);
      loadTarget.z -= 0.89 * Math.cos(yaw);
      loadTarget.y += -0.54 + Math.sin(pitch) * 0.74;
      loadTarget.sub(screenGrip);
      const delta = vec().subVectors(loadTarget, rig.position);
      delta.y = 0;
      if (delta.length() < 1.17) {
        loadTarget.x = rig.position.x - 1.17 * Math.sin(yaw);
        loadTarget.z = rig.position.z - 1.17 * Math.cos(yaw);
      }
    }
    loadTarget.y = T.MathUtils.clamp(loadTarget.y, 0, 3);
    const next = at.clone().lerp(loadTarget, 1 - Math.exp(-dt * 13));
    const pos = [rig.position.x, rig.position.z];
    if (
      !walkable(island, state.game, next.x, next.z) ||
      !canReach(island, state.game, pos, next)
    )
      return at;
    return next;
  }
  // PEAK-style 2 first-person sculpted fox-explorer hands (paw.glb) for PC & mobile
  const fpHands = [-1, 1].map((side) => {
    const paw = buildSculptedPaw(side, "#6ef5ed");
    const h = paw.root;
    h.scale.setScalar(1.25);
    h.position.set(side * 0.28, -0.34, -0.47);
    h.visible = false;
    camera.add(h);
    if (side > 0) {
      heldKeyPc.position.set(-0.02, 0.01, -0.06);
      h.add(heldKeyPc);
    }
    const fore = new T.Mesh(ikForeGeo, paw.sleeveMat);
    fore.visible = false;
    camera.add(fore);
    return { h, fore, fingers: paw.fingers, sleeveMat: paw.sleeveMat, side };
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
  // PC-style VR HUD: top-left stage+loot+task, top-right 3 cartoon hearts, bottom action prompt
  const vrHudL = panel(camera, 0.74, 0.24, 720, 232);
  vrHudL.m.position.set(-0.5, 0.34, -1.44);
  vrHudL.m.rotation.y = 0.22;
  vrHudL.m.visible = false;
  vrHudL.m.renderOrder = 9;
  vrHudL.m.material.depthTest = false;

  const vrHudR = panel(camera, 0.32, 0.11, 320, 110);
  vrHudR.m.position.set(0.54, 0.38, -1.44);
  vrHudR.m.rotation.y = -0.22;
  vrHudR.m.visible = false;
  vrHudR.m.renderOrder = 9;
  vrHudR.m.material.depthTest = false;

  const vrAction = panel(camera, 0.78, 0.13, 760, 128);
  vrAction.m.position.set(0, -0.49, -1.44);
  vrAction.m.visible = false;
  vrAction.m.renderOrder = 9;
  vrAction.m.material.depthTest = false;

  // Compact 4-slot VR Wrist Inventory Hotbar (floats right above your left hand, never high up on your face!)
  const vrHotbar = panel(scene, 0.3, 0.075, 620, 140);
  vrHotbar.m.visible = false;
  vrHotbar.m.renderOrder = 9;
  vrHotbar.m.material.depthTest = false;

  // Interactive 3D VR Menu (opened via left X/Y button) & VR Kaybettiniz screen + Laser Pointer
  let vrMenuOpen = false,
    leftMenuHeld = false,
    vrHoverBtn = -1,
    respawnSafeUntil = 0;
  const vrModal = panel(camera, 1.0, 0.76, 920, 700);
  vrModal.m.position.set(0, 0.02, -1.35);
  vrModal.m.visible = false;
  vrModal.m.renderOrder = 10;
  vrModal.m.material.depthTest = false;

  const vrRayGeo = new T.CylinderGeometry(0.0035, 0.0035, 1, 6);
  vrRayGeo.translate(0, 0.5, 0);
  vrRayGeo.rotateX(-Math.PI / 2);
  const vrRay = new T.Mesh(
    vrRayGeo,
    new T.MeshBasicMaterial({
      color: 0xffd65d,
      transparent: true,
      opacity: 0.92,
    }),
  );
  vrRay.visible = false;
  vrRay.renderOrder = 11;
  scene.add(vrRay);
  const vrDot = new T.Mesh(
    new T.SphereGeometry(0.015, 8, 8),
    new T.MeshBasicMaterial({ color: 0x4eff99 }),
  );
  vrDot.visible = false;
  vrDot.renderOrder = 12;
  scene.add(vrDot);
  const vrRaycaster = new T.Raycaster();
  const vrRayMat = new T.Matrix4();

  const cCuffGreen = new T.Color(0x34e87e),
    cCuffGold = new T.Color(0xffd65d),
    cCuffOff = new T.Color(0x000000);

  function getModalButtons() {
    if (state?.game?.lost) {
      return [{ id: "retry", label: "Tekrar başla", y: 540, primary: true }];
    }
    return [
      {
        id: "mic",
        label: "Mikrofon: " + (voice.isMicOn?.() ? "Açık" : "Kapalı"),
        y: 215,
      },
      {
        id: "ptt",
        label: "Konuşma: " + (prefs.ptt ? "Bas-Konuş (Sol Kavra)" : "Serbest"),
        y: 300,
      },
      {
        id: "turnMode",
        label:
          "VR Dönüş: " +
          (prefs.turnMode === "snap" ? "Adımlı (Anlık)" : "Akıcı (Basılı Tut)"),
        y: 385,
      },
      { id: "calibrateHeight", label: "Boy sıfırla (Ayakta)", y: 470 },
      { id: "resume", label: "Devam et", y: 555, primary: true },
      { id: "exitVr", label: "VR’dan çık", y: 638 },
    ];
  }

  function drawVrModal() {
    if (!state || island < 0) return;
    const isLost = !!state.game?.lost;
    const ctx = vrModal.m.material.map.image.getContext("2d");
    const W = 920;
    vrModal.bg("#fff4daf7", "#19354b");
    if (isLost) {
      const lost = state.game.lost;
      const who = state.players.find((p) => p.id === lost.actor);
      const isLava =
        stageFor(island, state.game).theme === "volcano" &&
        lost.reason !== "void";
      const cause =
        lost.reason === "pulse"
          ? "dalgaya yakalandı!"
          : lost.reason === "void"
            ? "boşluğa düştü!"
            : isLava
              ? "lava düştü!"
              : "suya düştü!";
      const line =
        lost.reason === "pulse" && lost.actor === state.me
          ? "Dalgaya yakalandın!"
          : lost.actor === state.me
            ? lost.reason === "void"
              ? "Boşluğa düştün!"
              : isLava
                ? "Lava düştün!"
                : "Suya düştün!"
            : `${who?.name || "Bir oyuncu"} ${cause}`;
      vrModal.text("KAYBETTİNİZ!", 110, 64, "#c92d20");
      vrModal.text(line, 210, 40, "#19354b");
      const hearts =
        "♥".repeat(Math.max(0, state.lives ?? 3)) +
        "♡".repeat(Math.max(0, 3 - (state.lives ?? 3)));
      vrModal.text(hearts, 325, 68, "#ff4c4c");
      vrModal.text("Nişan alıp tetiğe bas", 435, 30, "#3e5566");
    } else {
      vrModal.text(
        `AYARLAR & MENÜ · ${chapter(state.room, island, maps)}`,
        68,
        40,
        "#19354b",
      );
      vrModal.text(
        "Sol X: Menü · A: Zıpla · Tetik: Tut & Çek · Tuşlar: Başparmak",
        130,
        24,
        "#3e5566",
      );
    }
    const btns = getModalButtons();
    btns.forEach((b, idx) => {
      const hovered = vrHoverBtn === idx;
      const bw = 660,
        bh = 68,
        bx = (W - bw) / 2,
        by = b.y - bh / 2;
      ctx.fillStyle = hovered ? "#4eff99" : b.primary ? "#ffca43" : "#fffdf4";
      ctx.strokeStyle = "#19354b";
      ctx.lineWidth = hovered ? 7 : 5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 20);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#19354b";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "bold 32px system-ui";
      ctx.fillText(b.label, W / 2, b.y, bw * 0.9);
    });
    vrModal.m.material.map.needsUpdate = true;
  }

  function clickVrModal() {
    const btns = getModalButtons();
    const b = btns[vrHoverBtn >= 0 ? vrHoverBtn : 0];
    if (!b) return;
    if (b.id === "retry") {
      respawnSafeUntil = Date.now() + 1800;
      send({ act: "retry" });
    } else if (b.id === "mic") {
      Promise.resolve(platform.toggleMic?.()).then(() => drawVrModal());
    } else if (b.id === "ptt") {
      prefs.ptt = !prefs.ptt;
      platform.savePrefs?.();
      drawVrModal();
    } else if (b.id === "turnMode") {
      prefs.turnMode = prefs.turnMode === "snap" ? "smooth" : "snap";
      platform.savePrefs?.();
      drawVrModal();
    } else if (b.id === "calibrateHeight") {
      camera.getWorldPosition(ikV1);
      myStandingY = T.MathUtils.clamp(ikV1.y - rig.position.y, 1.05, 2.05);
      vrMenuOpen = false;
    } else if (b.id === "resume") {
      vrMenuOpen = false;
    } else if (b.id === "exitVr") {
      vrMenuOpen = false;
      r.xr
        .getSession()
        ?.end()
        .catch(() => {});
    }
  }

  function drawHud(actionLine) {
    if (!state || island < 0) return;
    // Top-left cartoon HUD (matches PC)
    vrHudL.bg("#fff4daef", "#19354b");
    vrHudL.text(chapter(state.room, island, maps), 44, 34, "#19354b");
    const loot = platform.lootSummary?.(state) || "";
    vrHudL.text(
      state.game.foe?.hp
        ? bow
          ? "B · Kılıç   /   Sağ kavra, çek, bırak"
          : "B · Yay   /   Sol eli kaldır · Kalkan"
        : loot || "Hazır",
      112,
      32,
      "#c76818",
    );
    vrHudL.text(
      platform.objective?.(state) || stageFor(island, state.game).task,
      182,
      26,
      "#1f3e52",
    );

    // Top-right cartoon hearts
    vrHudR.bg("#fff4daef", "#19354b");
    const lives = Math.max(0, Math.min(3, state.lives ?? 3));
    vrHudR.text("♥".repeat(lives) + "♡".repeat(3 - lives), 56, 52, "#ff4c4c");

    // Bottom action prompt (only shown when near interactable)
    vrAction.m.userData.hasText = !!actionLine;
    if (actionLine) {
      vrAction.bg("#ffca43f2", "#19354b");
      vrAction.text(actionLine, 64, 38, "#19354b");
    }
    // Bottom 4-slot VR inventory hotbar
    const hCtx = vrHotbar.m.material.map.image.getContext("2d");
    hCtx.clearRect(0, 0, 620, 140);
    const myInv = state.game?.inv?.[state.me] || [];
    const carrying = state.game?.carried?.[state.me] != null;
    for (let i = 0; i < 4; i++) {
      const sx = 30 + i * 145,
        sy = 16,
        sw = 122,
        sh = 108;
      const sel = i === activeSlot;
      hCtx.fillStyle = sel ? "#ffcf49f2" : "#fff4dad9";
      hCtx.strokeStyle = "#19354b";
      hCtx.lineWidth = sel ? 7 : 5;
      hCtx.beginPath();
      hCtx.roundRect(sx, sy, sw, sh, 22);
      hCtx.fill();
      hCtx.stroke();
      hCtx.fillStyle = "#19354b";
      hCtx.textAlign = "left";
      hCtx.textBaseline = "top";
      hCtx.font = "bold 22px system-ui";
      hCtx.fillText(String(i + 1), sx + 12, sy + 8);
      const entry = myInv[i];
      if (entry?.startsWith("key:")) {
        const ki = Number(entry.slice(4));
        const kc = stageFor(island, state.game)?.items?.[ki]?.color || 0xffd038;
        hCtx.fillStyle = "#" + kc.toString(16).padStart(6, "0");
        hCtx.beginPath();
        hCtx.arc(sx + sw / 2, sy + sh / 2 + 6, 22, 0, Math.PI * 2);
        hCtx.fill();
        hCtx.stroke();
        hCtx.fillStyle = "#19354b";
        hCtx.textAlign = "center";
        hCtx.textBaseline = "middle";
        hCtx.font = "bold 28px system-ui";
        hCtx.fillText("🔑", sx + sw / 2, sy + sh / 2 + 8);
      } else if (i === 0 && carrying) {
        hCtx.textAlign = "center";
        hCtx.textBaseline = "middle";
        hCtx.font = "bold 40px system-ui";
        hCtx.fillText("📦", sx + sw / 2, sy + sh / 2 + 6);
      }
    }
    vrHotbar.m.material.map.needsUpdate = true;
    if (vrMenuOpen || state.game?.lost) drawVrModal();
  }

  function center() {
    const [x, z] = active ? spawn(state.me) : [0, 0];
    jumpY = 0;
    jumpVy = 0;
    fallSeq = null;
    iceVelocity.set(0, 0, 0);
    vrGrab = null;
    vrMenuOpen = false;
    respawnSafeUntil = Date.now() + 1600;
    if (state?.me != null && avatars[state.me]) {
      avatars[state.me].g.visible = false;
      avatars[state.me].g.rotation.set(0, 0, 0);
    }
    avatars.forEach((a) => a.g.rotation.set(0, 0, 0));
    rig.position.set(x, 0, z);
    const lever =
      active &&
      stageFor(state.level, state.game).water &&
      !state.game.bridge &&
      stageFor(state.level, state.game).items[0];
    yaw =
      lever && camera.aspect < 0.92 && !r.xr.isPresenting
        ? Math.atan2(x - lever.x, z - lever.z)
        : 0;
    if (active && !r.xr.isPresenting) {
      const map = stageFor(state.level, state.game);
      if (map.trial === "migration" && camera.aspect < 0.92) {
        const rank = state.players.filter(
          (p) => p.on && p.id < state.me,
        ).length;
        yaw = Math.atan2(x - (rank - (map.slots - 1) / 2) * 2.25, 4.2);
      }
      if (map.trial === "loom") yaw = 0.43;
      if (map.trial === "crane") yaw = state.me === 0 ? 0.96 : -0.37;
      else if (map.gates) yaw = state.me % 2 === 0 ? 0.98 : -0.92;
      if (map.light) yaw = 0.39;
      if (map.items[0].kind === "crate")
        yaw = state.me % 2 && map.items[1].kind === "crate" ? -0.92 : 1.06;
    }
    pitch = active
      ? stageFor(state.level, state.game)?.trial === "migration"
        ? -0.24
        : -0.1
      : 0;
    rig.rotation.set(0, yaw, 0);
    camera.rotation.order = "YXZ";
    camera.position.set(0, active && !r.xr.isPresenting ? 1.58 : 0, 0);
    camera.rotation.set(pitch, 0, 0);
  }

  function jump() {
    if (!active || platform.paused?.() || jumpY > 0.01) return;
    jumpVy = 5.4;
  }

  const vrBaseY = new Map();
  function update(s) {
    const prevLost = state?.game?.lost;
    if (
      state?.game?.carried?.[state.me] != null &&
      s?.game?.carried?.[s.me] == null
    )
      resetLoad();
    const oldSize = state?.game?.size;
    state = s;
    const was = active;
    active = !!s && s.level >= 0 && s.level < stages;
    play.visible = active;
    lobby.visible = !active;
    if (active && prevLost && !s.game.lost) {
      // Immediately snap back to spawn on retry so the next frame never re-triggers water fall!
      center();
    }
    if (s && s.event === "hurt" && active) {
      const actor = s.actor;
      const isVoid = s.item === -1;
      const pPos =
        actor === s.me
          ? [rig.position.x, jumpY, rig.position.z]
          : poses.get(actor);
      const fx = pPos ? pPos[0] : spawn(actor)[0];
      const fz = pPos ? pPos[2] : spawn(actor)[1];
      spawnSplash(fx, 0.15, fz, stageFor(s.level, s.game).theme, isVoid);
      if (actor === s.me) {
        if (fallSeq) {
          fallSeq.personal = true;
        } else {
          fallSeq = {
            at: Date.now(),
            actor,
            x: fx,
            z: fz,
            y: jumpY,
            yaw,
            isVoid,
            personal: true,
          };
        }
      }
    }
    if (
      s &&
      s.game?.lost &&
      s.game.lost.reason !== "pulse" &&
      !prevLost &&
      active
    ) {
      loseUntil = Date.now() + 2800;
      const actor = s.game.lost.actor;
      const isVoid = s.game.lost.reason === "void";
      const pPos =
        actor === s.me
          ? [rig.position.x, jumpY, rig.position.z]
          : poses.get(actor);
      const fx = pPos ? pPos[0] : spawn(actor)[0];
      const fz = pPos ? pPos[2] : spawn(actor)[1];
      const fy = pPos && actor === s.me ? jumpY : 0.2;
      if (!fallSeq) {
        fallSeq = {
          at: Date.now(),
          actor,
          x: fx,
          z: fz,
          y: fy,
          yaw: actor === s.me ? yaw : pPos?.[3] || 0,
          isVoid,
        };
      }
      spawnSplash(
        fx,
        Math.max(0.08, fy),
        fz,
        stageFor(s.level, s.game).theme,
        isVoid,
      );
    }
    if (
      s &&
      s.actor != null &&
      s.item != null &&
      active &&
      stageFor(s.level, s.game)
    ) {
      const o = stageFor(s.level, s.game).items[s.item];
      if (o) {
        actorAnims.set(s.actor, { kind: o.kind, at: Date.now() });
        if (o.kind === "bell") bellHits.set(s.item, Date.now());
      }
    }
    if (prevLost && !s?.game?.lost) {
      wardRound = -1;
      drawn = false;
      swung = -2000;
    }
    if (active && (island !== s.level || oldSize !== s.game.size)) {
      island = s.level;
      modes.clear();
      poses.clear();
      loads.clear();
      resetLoad();
      iceVelocity.set(0, 0, 0);
      livePulls.clear();
      remotePulls.clear();
      actorAnims.clear();
      bellHits.clear();
      vrGrab = null;
      swung = -2000;
      bow = false;
      drawn = false;
      wardRound = -1;
      if (terrain) {
        terrain.traverse((m) => {
          if (m.isReflector) {
            m.dispose();
            m.geometry.dispose();
          }
          if (m.isInstancedMesh) m.dispose();
          if (m.userData.private) m.material.dispose();
        });
        play.remove(terrain);
      }
      terrain = group(play);
      frame = boardwalk(terrain, island, gate, s.game);
      center();
      resize();
      const [hueHex, horHex] = themeSky[stageFor(island, state.game).theme] || [
        0x32afe8, 0xfff4da,
      ];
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
      const mePlayer = s.players.find((x) => x.id === s.me);
      const myHex = colorHex(mePlayer?.style?.color, s.me);
      fpHands.forEach((fp) => {
        if (fp.sleeveMat) fp.sleeveMat.color.set(myHex).multiplyScalar(0.58);
      });
    }
    const amGhost = !!s?.ghosts?.includes(s?.me);
    if (active && s?.event === "ghost" && s.actor === s.me) {
      // Transition into flying ghost mode after brief splash
      fallSeq = null;
      if (avatars[s.me]) {
        avatars[s.me].g.visible = false;
        avatars[s.me].g.rotation.set(0, 0, 0);
      }
      rig.position.y = Math.max(2.2, rig.position.y + 1.8);
      jumpY = rig.position.y;
      jumpVy = 0;
    }
    avatars.forEach(
      ({ g, head, badge, animate, setGhostLook, setStyle }, i) => {
        const p = s?.players.find((x) => x.id === i && x.on);
        const focusIdx = s ? s.me : 0;
        setStyle(
          wardrobeOpen && i === focusIdx
            ? localPreviewStyle
            : s
              ? p?.style
              : i === 0
                ? localPreviewStyle
                : null,
        );
        const targetGhost = !!s?.ghosts?.includes(i);
        // Living players CANNOT see ghosts; ghosts see other ghosts as translucent hollow spirits!
        const canSee = active
          ? !!p && i !== s.me && (!targetGhost || amGhost)
          : wardrobeOpen
            ? i === focusIdx
            : s
              ? !!p
              : i === 0;
        g.visible = canSee;
        setGhostLook(active && targetGhost);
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
          g.scale.setScalar(
            wardrobeOpen ? 1.04 : s ? (slots.length > 3 ? 0.57 : 0.73) : 1,
          );
          g.position.set(
            wardrobeOpen ? 0 : s ? at * (slots.length > 3 ? 0.69 : 0.87) : 0,
            0,
            0,
          );
          g.rotation.y = wardrobeOpen ? -0.34 + wardrobeSpin : s ? 0 : -0.23;
        } else {
          scene.add(g);
          g.getObjectByName("contact").rotation.x = -Math.PI / 2;
          g.scale.setScalar(0.98);
          if (!poses.has(i)) {
            const [x, z] = spawn(i);
            g.position.set(x, 0, z);
          }
        }
        badge.m.visible = !!p && !wardrobeOpen;
        if (p) {
          // Cartoon cream explorer nametag with dark ink border & colored team dot
          const bCtx = badge.m.material.map.image.getContext("2d");
          const bW = 384,
            bH = 88;
          bCtx.clearRect(0, 0, bW, bH);
          bCtx.fillStyle = "#19354b";
          bCtx.beginPath();
          bCtx.roundRect(6, 10, bW - 12, bH - 12, 26);
          bCtx.fill();
          bCtx.fillStyle = "#fff4da";
          bCtx.strokeStyle = "#19354b";
          bCtx.lineWidth = 7;
          bCtx.beginPath();
          bCtx.roundRect(6, 4, bW - 12, bH - 16, 24);
          bCtx.fill();
          bCtx.stroke();
          bCtx.fillStyle = colorHex(p.style?.color, i);
          bCtx.beginPath();
          bCtx.arc(42, bH / 2 - 4, 15, 0, Math.PI * 2);
          bCtx.fill();
          bCtx.lineWidth = 4;
          bCtx.stroke();
          bCtx.fillStyle = "#19354b";
          bCtx.textAlign = "left";
          bCtx.textBaseline = "middle";
          bCtx.font = "800 34px system-ui";
          bCtx.fillText(p.name, 70, bH / 2 - 3, bW - 92);
          badge.m.material.map.needsUpdate = true;
        }
      },
    );
    if (active) {
      nearest(true);
      frame(state, 0, poses, camera, {
        pulls: livePulls,
        hover: near,
        bells: bellHits,
      });
    }
  }

  function nearest(force = false) {
    const pos = [rig.position.x, rig.position.z],
      s = state;
    near = -1;
    let best = Infinity;
    const amGhost = !!s?.ghosts?.includes(s?.me);
    if (!amGhost && s.players.filter((p) => p.on).length >= 2)
      stageFor(island, state.game).items.forEach((o, i) => {
        if (o.kind === "exit") return; // Exit gate is now automatic zone — no need to press!
        if (!usable(s.game, o, i, s.me) || !canReach(island, s.game, pos, o, i))
          return;
        const d = distance(pos, itemPos(s.game, o, i));
        if (d < best) {
          near = i;
          best = d;
        }
      });
    const obj = stageFor(island, state.game).items[near];
    let text = obj?.label || "";
    if (obj?.kind === "lever" && s.game.keeper === s.me && s.game.bridge)
      text = "";
    const carrying = s.game.carried[s.me] != null;
    const hudLine =
      Date.now() < loseUntil
        ? "Kaybettin!"
        : vrGrab
          ? `Kolu aşağı çek · %${Math.round(vrGrab.progress * 100)}`
          : carrying
            ? "İkinci elle kavra · Plaka üzerinde bırak"
            : text
              ? obj?.kind === "lever" || obj?.kind === "lock"
                ? "Tetikle tut ve aşağı çek · " + text
                : "Tetik · " + text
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
    const o = stageFor(island, state.game)?.items[index];
    if (!o) return;
    if (o.kind === "crate" && !r.xr.isPresenting) aimGrip(index);
    fpAnim = { kind: o.kind, at: Date.now(), index };
    if (o.kind === "bell") bellHits.set(index, Date.now());
    send({
      act: "pose",
      level: island,
      pos: [rig.position.x, 1.58 + rig.position.y, rig.position.z, yaw, pitch],
    });
    send({ act: "use", level: island, index });
  }

  function drop() {
    if (!active || state?.game?.carried?.[state?.me] == null) return;
    const box = frame.crate(state.game.carried[state.me]);
    send({ act: "drop", level: island, pos: [box.x, box.z], height: box.y });
  }
  function setSlot(idx) {
    activeSlot = ((idx % 4) + 4) % 4;
    platform.onSlot?.(activeSlot);
    if (active) drawHud(lastHudMsg);
  }

  let swung = -2000,
    bow = false,
    drawn = false,
    wardRound = -1;
  function drawHudGear() {
    if (r.xr.isPresenting) drawHud();
  }
  function toggleBow() {
    if (!state?.game?.foe?.hp || vrMenuOpen || platform.paused?.()) return;
    bow = !bow;
    drawn = false;
    drawHudGear();
    platform.message?.(bow ? "Işık yayı · Çekirdeğe yönel" : "Kılıç ve kalkan");
    return bow;
  }
  function protect() {
    const f = state?.game?.foe;
    if (
      !active ||
      !f?.hp ||
      state.game.lost ||
      platform.paused?.() ||
      vrMenuOpen ||
      fallSeq
    )
      return;
    if (!f.targets.length) {
      platform.message?.("Kırmızı uyarıda kalkanı kaldır.");
      return;
    }
    if (wardRound === f.round) return;
    bow = false;
    drawn = false;
    wardRound = f.round;
    send({ act: "ward", level: island });
  }
  function strike(point) {
    if (
      !active ||
      !state.game.foe?.hp ||
      state.game.lost ||
      platform.paused?.() ||
      vrMenuOpen ||
      fallSeq ||
      prev - swung < (bow ? 1450 : 410)
    )
      return;
    swung = prev;
    const at = locationOf(
      stageFor(island, state.game),
      state.game.foe,
      Date.now() + (state.clockOffset || 0),
    );
    const origin = camera.getWorldPosition(vec());
    if (!point) {
      const dir = vec().fromArray(at).sub(origin);
      if (
        Math.hypot(dir.x, dir.z) > (bow ? 12 : 2.55) ||
        camera.getWorldDirection(vec()).dot(dir.normalize()) <
          (bow ? 0.88 : 0.25)
      ) {
        platform.message?.("Parlayan çekirdeğe dön ve yaklaş.");
        return;
      }
    }
    if (!r.xr.isPresenting)
      send({
        act: "pose",
        bow,
        level: island,
        pos: [origin.x, origin.y, origin.z, yaw, pitch],
      });
    send({
      act: bow ? "star" : "strike",
      level: island,
      point: point ? point.toArray() : at,
    });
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
    if (!active && wardrobeOpen) {
      wardrobeDrag = { x: e.clientX, id: e.pointerId };
      canvas.setPointerCapture(e.pointerId);
      return;
    }
    if (!active || platform.paused?.()) return;
    if (
      !isTouch() &&
      !r.xr.isPresenting &&
      document.pointerLockElement !== canvas
    ) {
      try {
        canvas.requestPointerLock?.();
      } catch {
        // Fallback to drag below
      }
    }
    if (document.pointerLockElement === canvas) {
      if (e.button === 0) state.game.foe?.hp ? strike() : use();
      return;
    }
    if (drag) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  canvas.onpointermove = (e) => {
    if (
      !active &&
      wardrobeOpen &&
      wardrobeDrag &&
      e.pointerId === wardrobeDrag.id
    ) {
      wardrobeSpin += (e.clientX - wardrobeDrag.x) * 0.011;
      wardrobeDrag.x = e.clientX;
      return;
    }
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
  canvas.onlostpointercapture = () => {
    drag = null;
    wardrobeDrag = null;
  };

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
        "translate(" +
        stickX * rad * 0.61 +
        "px," +
        stickY * rad * 0.61 +
        "px)";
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
    if (e.code === "KeyE") {
      if (platform.onInteractKey) platform.onInteractKey();
      else use();
    }
    if (e.code === "KeyB") toggleBow();
    if (e.code === "KeyH") protect();
    if (e.code === "KeyF") state.game.foe?.hp ? strike() : toggleBrace();
    if (e.code === "KeyG" || e.code === "KeyQ") drop();
    if (e.code === "KeyR") {
      drop();
      center();
    }
    if (e.code === "Digit1") setSlot(0);
    if (e.code === "Digit2") setSlot(1);
    if (e.code === "Digit3") setSlot(2);
    if (e.code === "Digit4") setSlot(3);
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
    for (const key of ["select", "squeeze"]) {
      h.addEventListener(key + "start", () => {
        if (
          key === "squeeze" &&
          bow &&
          state.game.foe?.hp &&
          h.userData.src?.handedness === "right"
        )
          return;
        buttons[i].add(key);
        if (buttons[i].size === 1) onVrGrabStart(i);
      });
      h.addEventListener(key + "end", () => {
        buttons[i].delete(key);
        if (!buttons[i].size) onVrGrabEnd(i);
      });
    }
    h.addEventListener("disconnected", () => {
      buttons[i].clear();
      onVrGrabEnd(i);
    });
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
      stageFor(island, state.game).items.forEach((o, i) => {
        if (o.kind === "exit") return;
        if (
          !usable(state.game, o, i, state.me) ||
          !canReach(island, state.game, pos, o, i)
        )
          return;
        if (
          o.kind === "lever" &&
          state.game.keeper === state.me &&
          state.game.bridge
        )
          return;
        const hp = frame.handlePos(i, handleTmp);
        const d =
          hasPos && hp
            ? handPosTmp.distanceTo(hp)
            : distance(pos, itemPos(state.game, o, i));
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
    if (vrMenuOpen || state?.game?.lost) {
      haptic(grips[handIndex]?.userData?.src, 0.45, 35);
      clickVrModal();
      return;
    }
    const ci = state.game.carried[state.me];
    if (ci != null) {
      if (attach(handIndex, ci)) haptic(grips[handIndex].userData.src, 0.5, 40);
      return;
    }
    const idx = findVrTarget(handIndex);
    if (idx < 0) return;
    const o = stageFor(island, state.game).items[idx];
    const src =
      grips[handIndex]?.userData?.src || ctrls[handIndex]?.userData?.src;
    if (o.kind === "lever" || o.kind === "lock") {
      const startPos = grips[handIndex]?.visible
        ? grips[handIndex].getWorldPosition(handPosTmp).clone()
        : new T.Vector3(o.x, 1.25, o.z);
      vrGrab = {
        handIndex,
        itemIndex: idx,
        startPos,
        progress: livePulls.get(idx) || 0,
        lastTick: 0,
        startedAt: Date.now(),
      };
      haptic(src, 0.45, 40);
      nearest(true);
    } else if (o.kind === "crate") {
      if (!attach(handIndex, idx)) return;
      haptic(src, 0.55, 50);
      commitUse(idx);
    } else {
      haptic(src, 0.5, 45);
      commitUse(idx);
    }
  }

  function onVrGrabEnd(handIndex) {
    if (anchors.delete(handIndex)) {
      if (!anchors.size) drop();
      else {
        const [remaining] = anchors.keys();
        const idx = state.game.carried[state.me];
        if (idx != null) {
          const point = handPoint(remaining)
            .sub(frame.crate(idx))
            .sub(centre)
            .applyQuaternion(loadRotation.clone().invert());
          anchors.set(remaining, bindWrist(remaining, point));
        }
      }
      return;
    }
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

  r.xr.addEventListener("sessionstart", () => {
    drop();
    center();
  });
  r.xr.addEventListener("sessionend", () => {
    drop();
    vrGrab = null;
    center();
    resize();
  });

  let nextSnapAt = 0,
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
    const modalActive = xr && active && (vrMenuOpen || !!state?.game?.lost);
    vrHudL.m.visible = xr && active && !modalActive;
    vrHudR.m.visible = xr && active && !modalActive;
    vrHotbar.m.visible = xr && active && !modalActive;
    vrAction.m.visible =
      xr && active && !modalActive && !!vrAction.m.userData.hasText;
    vrModal.m.visible = modalActive;
    // Update 3D splash / lava / cloud-void particles
    for (const p of splashPool) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.m.visible = false;
      } else {
        p.m.position.x += p.vx * dt;
        p.m.position.y += p.vy * dt;
        p.m.position.z += p.vz * dt;
        p.vy -= 9.8 * dt;
        p.m.rotation.x += dt * 4;
        p.m.rotation.y += dt * 3;
        p.m.material.opacity = Math.max(0, p.life / p.maxLife);
      }
    }
    // VR laser pointer when menu or Kaybettiniz modal is open
    if (modalActive) {
      const aimCtrl =
        ctrls.find(
          (c) => c.userData.src?.handedness === "right" && c.visible,
        ) || ctrls.find((c) => c.visible);
      if (aimCtrl) {
        aimCtrl.updateWorldMatrix(true, false);
        vrRayMat.identity().extractRotation(aimCtrl.matrixWorld);
        vrRaycaster.ray.origin.setFromMatrixPosition(aimCtrl.matrixWorld);
        vrRaycaster.ray.direction.set(0, 0, -1).applyMatrix4(vrRayMat);
        const hits = vrRaycaster.intersectObject(vrModal.m, false);
        vrRay.visible = true;
        vrRay.position.copy(vrRaycaster.ray.origin);
        vrRay.quaternion.setFromRotationMatrix(vrRayMat);
        if (hits.length && hits[0].uv) {
          vrRay.scale.set(1, 1, hits[0].distance);
          vrDot.visible = true;
          vrDot.position.copy(hits[0].point);
          const py = (1 - hits[0].uv.y) * 700;
          const btns = getModalButtons();
          let hitIdx = -1;
          btns.forEach((b, idx) => {
            if (Math.abs(py - b.y) < 38) hitIdx = idx;
          });
          if (hitIdx !== vrHoverBtn) {
            vrHoverBtn = hitIdx;
            drawVrModal();
          }
        } else {
          vrRay.scale.set(1, 1, 2.2);
          vrDot.visible = false;
          if (vrHoverBtn !== -1) {
            vrHoverBtn = -1;
            drawVrModal();
          }
        }
      } else {
        vrRay.visible = false;
        vrDot.visible = false;
      }
    } else {
      vrRay.visible = false;
      vrDot.visible = false;
    }
    const showFp = active && !xr && !fallSeq && !state?.game?.lost;
    fpHands.forEach((fp) => (fp.h.visible = showFp));

    if (active) {
      // Merge remote pull progress into livePulls
      for (const [idx, info] of remotePulls) {
        if (Date.now() - info.at > 1500) remotePulls.delete(idx);
        else if (!vrGrab || vrGrab.itemIndex !== idx)
          livePulls.set(idx, info.progress);
      }
      const ci = state.game.carried[state.me];
      if (ci == null && anchors.size && Date.now() - fpAnim?.at > 1500)
        anchors.clear();
      const carryPos = ci == null ? null : moveLoad(ci, xr, dt);
      if (xr && ci != null && !anchors.size && ms - last > 80) drop();
      frame(state, t, poses, camera, {
        pulls: livePulls,
        hover: vrGrab ? vrGrab.itemIndex : near,
        bells: bellHits,
        carryPos,
        loadRotation,
        loads,
      });
    }

    for (const a of avatars)
      if (!active || (!a.g.visible && !xr))
        a.animate(reduced ? 0 : ms * 0.001, 0, dt, null);

    // Smooth camera pan to left & fox turn-to-camera when Wardrobe showcase is active
    if (!active && !xr) {
      wardrobeMix = T.MathUtils.damp(
        wardrobeMix,
        wardrobeOpen ? 1 : 0,
        7.5,
        dt,
      );
      const tall = camera.aspect <= 1;
      const short = !tall && innerHeight <= 530;
      rig.position.set(
        tall ? 0 : (1.92 - 1.97 * camera.aspect) * wardrobeMix,
        (tall ? -0.097 : short ? -0.42 : 0.04) * wardrobeMix,
        -1.18 * wardrobeMix,
      );
      rig.rotation.set(0, 0, 0);
      camera.rotation.set(0, tall ? 0 : -0.18 * wardrobeMix, 0);
      const focusIdx = state ? state.me : 0;
      const focusAv = avatars[focusIdx];
      if (focusAv && focusAv.g.visible) {
        if (wardrobeOpen) {
          const fit = tall
            ? Math.min(1.04, 1.065 / lobby.scale.x)
            : short
              ? 0.87
              : 1.015;
          focusAv.g.scale.setScalar(fit);
        }
        const targetRot = wardrobeOpen
          ? (tall ? 0 : -0.44) + wardrobeSpin
          : state
            ? 0
            : -0.23;
        focusAv.g.rotation.y = T.MathUtils.damp(
          focusAv.g.rotation.y,
          targetRot,
          8.5,
          dt,
        );
      }
    }

    if (active) {
      let x = stickX + +keys.has("KeyD") - +keys.has("KeyA"),
        z = stickY + +keys.has("KeyS") - +keys.has("KeyW");
      let sprinting =
        mobileSprint || keys.has("ShiftLeft") || keys.has("ShiftRight");

      const amGhost = !!state?.ghosts?.includes(state?.me);
      let vrPtt = false;
      if (xr) {
        for (const src of r.xr.getSession().inputSources) {
          const a = src.gamepad?.axes;
          const b = src.gamepad?.buttons;
          if (!a || a.length < 4) continue;
          if (src.handedness === "left") {
            x = Math.abs(a[2]) > 0.18 ? a[2] : 0;
            z = Math.abs(a[3]) > 0.18 ? a[3] : 0;
            if (b?.[3]?.pressed) sprinting = true;
            if (b?.[1]?.pressed) vrPtt = true;
            // Left controller X (buttons[4]) toggles VR Menu; Y (buttons[5]) = previous inventory slot
            const mHeld = !!b?.[4]?.pressed;
            if (mHeld && !leftMenuHeld) {
              vrMenuOpen = !vrMenuOpen;
              vrHoverBtn = -1;
              if (vrMenuOpen) drawVrModal();
            }
            leftMenuHeld = mHeld;
            const prevS = !!b?.[5]?.pressed;
            if (prevS && !slotPrevHeld) setSlot(activeSlot - 1);
            slotPrevHeld = prevS;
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
            if (jHeld && !jumpHeld && !amGhost) jump();
            jumpHeld = jHeld;
            // Right controller B (buttons[5]) = next inventory slot
            const nextS = !!b?.[5]?.pressed;
            if (nextS && !slotNextHeld)
              state.game.foe?.hp ? toggleBow() : setSlot(activeSlot + 1);
            slotNextHeld = nextS;
          }
        }
      }
      if (prefs.ptt && voice.setPttTalking) {
        voice.setPttTalking(vrPtt || keys.has("KeyV") || mobilePtt);
      }
      if (platform.paused?.() || vrMenuOpen || state?.game?.lost) {
        x = z = 0;
        sprinting = false;
        if (platform.paused?.()) keys.clear();
      }
      if (keys.has("ArrowLeft")) yaw += dt * 2.2;
      if (keys.has("ArrowRight")) yaw -= dt * 2.2;
      const pcCrouchTarget =
        !xr &&
        !amGhost &&
        (mobileCrouch || keys.has("ControlLeft") || keys.has("KeyC"))
          ? 1
          : 0;
      crouchAmt = T.MathUtils.damp(crouchAmt, pcCrouchTarget, 14, dt);
      rig.rotation.set(0, yaw, 0);
      if (!xr && !fallSeq) {
        camera.rotation.order = "YXZ";
        camera.position.set(0, 1.58 - crouchAmt * 0.58, 0);
        camera.rotation.set(pitch, 0, 0);
        const moving = Math.hypot(x, z) > 0.1;
        const targetFov = sprinting && moving ? 77 : 72;
        if (Math.abs(camera.fov - targetFov) > 0.05) {
          camera.fov = T.MathUtils.damp(camera.fov, targetFov, 10, dt);
          camera.updateProjectionMatrix();
        }
      }

      // Dramatic fall sequence: PC/mobile gets orbiting external camera; VR gets an elevated 360-degree free-look vantage point!
      if (fallSeq) {
        const elapsed = Math.min(2.4, (Date.now() - fallSeq.at) / 1000);
        const victimAv = avatars[fallSeq.actor ?? state.me];
        const dropY = fallSeq.isVoid
          ? fallSeq.y - 5.6 * elapsed * elapsed
          : Math.max(-1.4, fallSeq.y - 3.2 * elapsed * elapsed);
        if (victimAv) {
          victimAv.g.visible = true;
          victimAv.g.position.set(fallSeq.x, dropY, fallSeq.z);
          victimAv.g.rotation.set(
            elapsed * (fallSeq.isVoid ? 1.8 : 0.7),
            fallSeq.yaw + Math.PI + elapsed * (fallSeq.isVoid ? 2.4 : 1.1),
            elapsed * (fallSeq.isVoid ? 1.1 : 0.4),
          );
          victimAv.animate(ms * 0.001, 0, dt, null, { falling: true });
        }
        if (xr) {
          // Place VR rig at a steady elevated vantage point so the player can freely look 360°!
          if (!fallSeq.vrMoved) {
            fallSeq.vrMoved = true;
            rig.position.set(
              fallSeq.x + Math.sin(fallSeq.yaw) * 2.4,
              2.1,
              fallSeq.z + Math.cos(fallSeq.yaw) * 2.4,
            );
          }
        } else {
          rig.rotation.set(0, 0, 0);
          rig.position.set(fallSeq.x, 0, fallSeq.z);
          const orbit = fallSeq.yaw + elapsed * 0.45;
          camera.position.set(
            Math.sin(orbit) * 3.1,
            2.65,
            Math.cos(orbit) * 3.1,
          );
          camera.lookAt(fallSeq.x, Math.max(-5.5, dropY + 0.6), fallSeq.z);
        }
        // If only 1 personal heart was lost (not full team game over), respawn at start after 1.35s (with 2.1s safety fallback)!
        if (
          !state?.game?.lost &&
          ((fallSeq.personal && elapsed >= 1.35) || elapsed >= 2.1)
        ) {
          center();
        }
      } else if (amGhost && !state?.game?.lost) {
        // Free 3D Ghost Flight! VR flies along 3D look direction; PC/Mobile flies Minecraft-style (Space up, Shift/C down)
        const pos = rig.position;
        const flySpeed = (xr ? 4.4 : 6.4) * (sprinting && !xr ? 1.4 : 1);
        if (xr) {
          camera.getWorldQuaternion(q);
          v.set(x, 0, z)
            .clampLength(0, 1)
            .applyQuaternion(q)
            .multiplyScalar(dt * flySpeed);
          pos.add(v);
        } else {
          const flyUp =
            +keys.has("Space") +
            +mobileFlyUp -
            +(
              keys.has("ShiftLeft") ||
              keys.has("ShiftRight") ||
              keys.has("KeyC")
            );
          v.set(x, 0, z)
            .clampLength(0, 1)
            .applyQuaternion(rig.quaternion)
            .multiplyScalar(dt * flySpeed);
          pos.x += v.x;
          pos.z += v.z;
          pos.y += flyUp * dt * 4.8;
        }
        pos.x = T.MathUtils.clamp(pos.x, -22, 22);
        pos.z = T.MathUtils.clamp(pos.z, -22, 22);
        pos.y = T.MathUtils.clamp(pos.y, 0.35, 14);
        jumpY = pos.y;
      } else if (!state?.game?.lost) {
        if (jumpY > 0 || jumpVy !== 0) {
          jumpY += jumpVy * dt;
          jumpVy -= 15.5 * dt;
          if (jumpY <= 0) {
            jumpY = 0;
            jumpVy = 0;
          }
        }
        rig.position.y =
          jumpY +
          elevation(
            stageFor(island, state.game),
            rig.position.x,
            rig.position.z,
          );

        const pos = rig.position;
        const carryingHeavy = state?.game?.carried?.[state?.me] != null;
        const baseSpeed = xr ? 2.85 : 4.65;
        const moveSpeed =
          baseSpeed *
          (sprinting && crouchAmt < 0.3 && !carryingHeavy ? 1.55 : 1) *
          (1 - crouchAmt * 0.38) *
          (carryingHeavy
            ? (xr ? anchors.size === 2 : brace)
              ? 0.78
              : 0.115
            : 1);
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
        if (stageFor(island, state.game).slip && dt > 0) {
          iceVelocity.lerp(v.multiplyScalar(1 / dt), 1 - Math.exp(-dt * 2.4));
          v.copy(iceVelocity).multiplyScalar(dt);
        }
        if (stageFor(island, state.game).wind && Math.abs(pos.z) < 8)
          v.x += Math.cos(t * 1.3) * stageFor(island, state.game).wind * dt;
        const canStep = (nx, nz) => {
          const outOfIsland = Math.abs(nx) > 12.6 || Math.abs(nz) > 12.6;
          if (outOfIsland && stageFor(island, state.game).gates) return false;
          if (outOfIsland) {
            // Allow jumping or stepping over the perimeter edge into the sky/ocean void!
            return (
              jumpY > 0.04 || Math.abs(pos.x) > 12.38 || Math.abs(pos.z) > 12.38
            );
          }
          return (
            walkable(island, state.game, nx, nz) ||
            inWater(island, state.game, nx, nz)
          );
        };
        const box = carryingHeavy
          ? frame.crate(state.game.carried[state.me])
          : null;
        if (
          box &&
          !canReach(island, state.game, [pos.x + v.x, pos.z + v.z], box)
        )
          v.set(0, 0, 0);
        if (canStep(pos.x + v.x, pos.z)) pos.x += v.x;
        if (canStep(pos.x, pos.z + v.z)) pos.z += v.z;

        const fellVoid = inVoid(pos.x, pos.z);
        const fellWater =
          !fellVoid &&
          inWater(island, state.game, pos.x, pos.z) &&
          jumpY < 0.22;
        if ((fellVoid || fellWater) && Date.now() > respawnSafeUntil) {
          fallSeq = {
            at: Date.now(),
            actor: state.me,
            x: pos.x,
            z: pos.z,
            y: jumpY,
            yaw,
            isVoid: fellVoid,
          };
          loseUntil = fallSeq.at + 2800;
          spawnSplash(
            pos.x,
            Math.max(0.08, jumpY),
            pos.z,
            stageFor(island, state.game).theme,
            fellVoid,
          );
          send({
            act: "fall",
            level: island,
            reason: fellVoid ? "void" : "water",
          });
        } else if (!canStep(pos.x, pos.z)) {
          center();
        }
      }

      // Update active VR physical lever pull along the lever's actual 3D swing direction!
      if (xr && vrGrab) {
        const grip = grips[vrGrab.handIndex];
        const src =
          grip?.userData?.src || ctrls[vrGrab.handIndex]?.userData?.src;
        if (grip?.visible) {
          grip.getWorldPosition(handPosTmp);
          const pullDir = frame.pullDir(vrGrab.itemIndex, ikDir);
          const proj = handPosTmp.sub(vrGrab.startPos).dot(pullDir);
          const p = T.MathUtils.clamp(proj / 0.28, 0, 1);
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

      // Show 3D colored key in hand when active inventory slot holds a key!
      const myInv = state?.game?.inv?.[state?.me] || [];
      const slotItem = myInv[activeSlot];
      const holdingKey =
        !!slotItem?.startsWith("key:") &&
        state?.game?.carried?.[state?.me] == null &&
        !amGhost;
      if (holdingKey) {
        const ki = Number(slotItem.slice(4));
        const kc = stageFor(island, state.game)?.items?.[ki]?.color || 0xffd038;
        heldKeyPc.userData.mat.color.setHex(kc);
        heldKeyVr.userData.mat.color.setHex(kc);
      }
      heldKeyPc.visible = showFp && holdingKey;

      // Animate PEAK-style 2 first-person fox hands: barely peeking when looking ahead, fully visible when looking down!
      if (showFp) {
        const moving = Math.hypot(x, z) > 0.1;
        const lookDown = T.MathUtils.clamp(-pitch / 0.85, 0, 1);
        const freq = sprinting ? 14 : 9;
        fpHands.forEach(({ h, fingers, side }) => {
          const carrying =
            state.game.carried[state.me] != null && (side > 0 || brace);
          const phase = side < 0 ? 0 : Math.PI;
          const bobY = moving
            ? Math.sin(t * freq + phase) * 0.02
            : Math.sin(t * 2.2 + phase) * 0.004;
          const bobZ = moving ? Math.cos(t * freq + phase) * 0.016 : 0;
          const restY = T.MathUtils.lerp(-0.45, -0.26, lookDown);
          const restZ = T.MathUtils.lerp(-0.35, -0.49, lookDown);
          let px = side * (carrying ? 0.21 : 0.28),
            py =
              (carrying ? -0.28 : restY) + bobY + Math.min(0.08, jumpY * 0.045),
            pz = (carrying ? -0.56 : restZ) + bobZ,
            rx = carrying ? 0.18 : T.MathUtils.lerp(-0.18, 0.16, lookDown),
            rz = -side * (carrying ? 0.24 : 0.14),
            gripAmt = carrying ? 0.85 : 0.18;
          if (state.game.foe?.hp && !carrying) {
            const swing = Math.sin(Math.min(1, (ms - swung) / 400) * Math.PI);
            const block =
              state.game.foe.targets.length &&
              wardRound === state.game.foe.round;
            px = side * (bow ? 0.18 : 0.295);
            py = -0.24 + bobY;
            pz = -0.61 + bobZ;
            gripAmt = 1;
            if (bow) {
              pz = side < 0 ? -0.61 : -0.32 - 0.11 * swing;
              py = side < 0 ? -0.11 : -0.16;
            } else if (side > 0) {
              px -= 0.43 * swing;
              py += 0.09 * swing;
              rz = -0.81 + 1.7 * swing;
              rx = -0.49 + 0.37 * swing;
            } else if (block) {
              px = -0.09;
              py = -0.09;
              pz = -0.54;
            } else {
              py = -0.33;
              px = -0.42;
            }
            px *= Math.min(1, camera.aspect * 1.2);
          } else if (side > 0 && fpAnim) {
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
          if (carrying) {
            const box = frame.crate(state.game.carried[state.me]);
            const point = snapTmp.copy(screenGrip);
            if (side < 0) {
              point.x -= 0.48 * Math.cos(yaw);
              point.z += 0.48 * Math.sin(yaw);
              gripBounds.clampPoint(point, point);
            }
            h.position.copy(camera.worldToLocal(point.add(box)));
            h.position.z += 0.07;
          } else h.position.set(px, py, pz);
          h.rotation.set(rx, side * 0.12, rz + side * 0.42);
          fingers.forEach(({ prox, dist }, i) => {
            const c = i === 3 ? gripAmt * 0.55 : gripAmt;
            prox.rotation.y = T.MathUtils.damp(
              prox.rotation.y,
              c * 1.05,
              20,
              dt,
            );
            dist.rotation.y = T.MathUtils.damp(
              dist.rotation.y,
              c * 0.95,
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
              state.game.foe?.hp ? Math.max(0.8, indexCurl) : indexCurl,
              state.game.foe?.hp ? Math.max(0.9, gripCurl) : gripCurl,
              state.game.foe?.hp ? Math.max(0.65, thumbCurl) : thumbCurl,
            );
            // Glow the hand's own wrist cuff (no floating rings left behind!)
            const vrCuff = avatars[state.me]?.limbs[si]?.vrHand;
            if (vrCuff) {
              const gIdx = grips.indexOf(grip);
              const isGrabbing =
                anchors.has(gIdx) || (vrGrab && vrGrab.handIndex === gIdx);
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
              vrCuff.cuffMat.emissiveIntensity = isGrabbing
                ? 0.7
                : hasTarget
                  ? 0.4
                  : 0;
            }
          } else if (wrist && wrist.visible) {
            wrist.getWorldPosition(v);
            wrist.getWorldQuaternion(q);
            const indexCurl = handCurlFromJoints(xrHand, "index-finger-tip", v);
            const gripCurl = handCurlFromJoints(xrHand, "middle-finger-tip", v);
            const thumbCurl = handCurlFromJoints(xrHand, "thumb-tip", v);
            data.push(
              ...v.toArray(),
              ...q.toArray(),
              state.game.foe?.hp ? Math.max(0.8, indexCurl) : indexCurl,
              state.game.foe?.hp ? Math.max(0.9, gripCurl) : gripCurl,
              state.game.foe?.hp ? Math.max(0.65, thumbCurl) : thumbCurl,
            );
          } else {
            data.push(0, 0, 0, 0, 0, 0, 1, -1, 0, 0);
          }
        }
        // Compute local VR shoulder anchors in camera horizontal frame (left=-X, right=+X, back=+Z)
        camera.getWorldPosition(ikV1);
        const curEyeH = ikV1.y - rig.position.y;
        if (jumpY < 0.05 && curEyeH > myStandingY && curEyeH < 2.05) {
          myStandingY = T.MathUtils.lerp(myStandingY, curEyeH, 0.05);
        }
        camera.getWorldQuaternion(bodyQTmp);
        euler.setFromQuaternion(bodyQTmp, "YXZ");
        bodyQTmp.setFromAxisAngle(ikUp, euler.y);
        const shL = shTmp
          .set(-0.21, -0.27, 0.1)
          .applyQuaternion(bodyQTmp)
          .add(ikV1);
        const shR = wrTmp
          .set(0.21, -0.27, 0.1)
          .applyQuaternion(bodyQTmp)
          .add(ikV1);
        const a = avatars[state.me];
        const vrLeftPaw = a?.limbs?.[0]?.vrHand?.root;
        if (vrHotbar.m.visible) {
          if (vrLeftPaw && vrLeftPaw.visible) {
            vrHotbar.m.position.copy(vrLeftPaw.position);
            vrHotbar.m.position.y += 0.11;
            vrHotbar.m.lookAt(ikV1);
          } else {
            camera.getWorldPosition(vrHotbar.m.position);
            camera.getWorldQuaternion(vrHotbar.m.quaternion);
            vrHotbar.m.position.add(
              v.set(0, -0.52, -1.35).applyQuaternion(vrHotbar.m.quaternion),
            );
          }
        }
        const vrRightPaw = a?.limbs?.[1]?.vrHand?.root;
        if (vrRightPaw) {
          if (heldKeyVr.parent !== vrRightPaw) {
            heldKeyVr.position.set(-0.015, 0.01, -0.055);
            vrRightPaw.add(heldKeyVr);
          }
          heldKeyVr.visible = holdingKey && vrRightPaw.visible;
        }
        let snapHand = null;
        if (vrGrab && frame) {
          const hp = frame.handlePos(vrGrab.itemIndex, snapTmp);
          const gripSrc = grips[vrGrab.handIndex]?.userData?.src;
          const handSlot = gripSrc?.handedness === "left" ? 0 : 1;
          if (hp) snapHand = { handIndex: handSlot, target: hp };
        }
        a.animate(ms * 0.001, 0, dt, [0, 0, 0, 0, 0, ...data], {
          localVr: true,
          shoulders: [shL, shR],
          bodyQuat: bodyQTmp,
          snapHand,
        });
      } else {
        avatars[state.me]?.limbs.forEach((l) => {
          l.ik.root.visible = false;
          l.vrHand.root.visible = false;
        });
      }

      if (!fallSeq && !state.game.lost && ms - last > 80) {
        camera.getWorldPosition(v);
        camera.getWorldQuaternion(q);
        euler.setFromQuaternion(q);
        send({
          act: "pose",
          level: island,
          bow: bow && !!state.game.foe?.hp,
          airborne: jumpY > 0.22,
          load:
            state.game.carried[state.me] != null
              ? frame.crate(state.game.carried[state.me]).toArray()
              : null,
          rotation: anchors.size ? loadRotation.toArray() : null,
          both: xr ? anchors.size === 2 : brace,
          pos: [v.x, v.y, v.z, euler.y, euler.x, ...data].map(
            (n) => +n.toFixed(3),
          ),
        });
        last = ms;
      }

      const now = Date.now();
      avatars.forEach(({ g, head, animate, badge }, i) => {
        if (!g.visible || (fallSeq && fallSeq.actor === i)) return;
        const pos = poses.get(i);
        if (pos) {
          const [px, py, pz, ry, rx] = pos;
          const isVrRemote = pos.length > 5;
          let jumpOff = 0;
          let remoteCrouch = 0;
          let vrScale = null;
          if (isVrRemote) {
            const prevBase =
              vrBaseY.get(i) ??
              T.MathUtils.clamp(
                py - elevation(stageFor(island, state.game), px, pz),
                1.15,
                1.75,
              );
            const nextBase =
              py > prevBase && py < 2.0
                ? T.MathUtils.lerp(prevBase, py, 0.05)
                : prevBase;
            vrBaseY.set(i, nextBase);
            jumpOff = Math.max(0, py - nextBase - 0.06);
            remoteCrouch = T.MathUtils.clamp(
              (nextBase - py - 0.18) / 0.45,
              0,
              1,
            );
            vrScale = {
              headPos: [px, py, pz],
              armScale: T.MathUtils.clamp(1.58 / nextBase, 0.85, 1.15),
            };
          } else {
            jumpOff = Math.max(0, py - 1.58);
            remoteCrouch = T.MathUtils.clamp((1.55 - py) / 0.55, 0, 1);
          }
          const backX = isVrRemote ? Math.sin(ry) * 0.08 : 0;
          const backZ = isVrRemote ? Math.cos(ry) * 0.08 : 0;
          const crouchDrop = remoteCrouch * 0.34;
          const ghostBob = state?.ghosts?.includes(i)
            ? 0.12 * Math.sin(t * 2.5 + i)
            : 0;
          if (vrScale) vrScale.eyeY = 1.58 + jumpOff - crouchDrop;
          v.set(px + backX, jumpOff - crouchDrop + ghostBob, pz + backZ);
          const speed = Math.min(
            1,
            Math.hypot(g.position.x - v.x, g.position.z - v.z) * 4,
          );
          g.position.lerp(v, 1 - Math.exp(-dt * 22));
          g.rotation.set(0, ry + Math.PI, 0);
          head.rotation.y = 0;
          head.rotation.x = -rx;
          head.position.y = 1.61 - remoteCrouch * 0.04;
          // NEVER squash the fox on crouch — keep uniform 0.98 scale and use real kneel/crouch pose!
          g.scale.setScalar(0.98);
          const anim = actorAnims.get(i);
          const animAge = anim ? (now - anim.at) / 1000 : 99;
          let pullProg = null;
          for (const info of remotePulls.values()) {
            if (info.id === i && now - info.at < 900) pullProg = info.progress;
          }
          animate(ms * 0.001, speed, dt, pos, {
            carrying: state.game.carried[i] != null,
            both: loads.get(i)?.both,
            pull: pullProg,
            crouch: remoteCrouch,
            vrScale,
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
    if (active && frame.blade) {
      const right = grips.find(
        (g) => g.visible && g.userData.src?.handedness === "right",
      );
      const paws = xr
        ? avatars[state.me]?.limbs.map((l) => l.vrHand.root)
        : fpHands.map((p) => p.h);
      const held = !!right?.userData.src.gamepad?.buttons?.[1]?.pressed;
      const valid =
        !modalActive &&
        !fallSeq &&
        !state.game.lost &&
        state.game.foe?.hp &&
        state.game.carried[state.me] == null;
      frame.blade(
        state,
        camera,
        paws,
        Date.now() + (state.clockOffset || 0),
        ms,
        {
          avatars,
          modes,
          xr,
          bow,
          held,
          release: drawn && !held && !!right,
          valid,
          protect,
          fire: (point) => {
            if (ms - swung >= (bow ? 1450 : 410)) {
              strike(point);
              haptic(right?.userData.src, 0.45, 45);
            }
          },
        },
      );
      drawn = !!(valid && bow && held);
    }
    for (const { h, fore, side } of fpHands) {
      fore.visible = !!(
        active &&
        h.visible &&
        state.game.foe?.hp &&
        !state.game.lost &&
        !modalActive
      );
      if (!fore.visible) continue;
      fore.position
        .set(0, 0, 0.104)
        .applyQuaternion(h.quaternion)
        .add(h.position);
      const direction = ikV1.set(side * 0.29, -0.39, 0.04).sub(fore.position);
      fore.scale.z = direction.length();
      fore.quaternion.setFromUnitVectors(
        ikV2.set(0, 0, 1),
        direction.normalize(),
      );
    }
    r.render(scene, camera);
  });
  return {
    update,
    center,
    jump,
    drop,
    setSlot,
    setSprint: (on) => (mobileSprint = !!on),
    setCrouch: (on) => (mobileCrouch = !!on),
    setFlyUp: (on) => (mobileFlyUp = !!on),
    setPtt: (on) => (mobilePtt = !!on),
    setPreviewStyle: (style) => {
      localPreviewStyle = style || {
        color: "aqua",
        hat: "goggles",
        back: "none",
      };
      const focusIdx = state ? state.me : 0;
      if (!active) avatars[focusIdx]?.setStyle(localPreviewStyle);
    },
    faceSlot: (slot) => {
      wardrobeSpin = slot === "back" ? Math.PI : slot === "pet" ? 0.24 : 0;
    },
    setWardrobe: (open) => {
      wardrobeOpen = !!open;
      if (!wardrobeOpen) {
        wardrobeSpin = 0;
        wardrobeDrag = null;
      }
      if (!active) update(state);
    },
    getThumbs: (() => {
      let cache = null;
      return (slot) => {
        cache ??= {};
        if (slot === "color" || cache[slot + ":loaded"]) return cache;
        if (typeof document === "undefined" || !r.readRenderTargetPixels)
          return cache;
        const size = 128;
        const rt = new T.WebGLRenderTarget(size, size);
        const tScene = new T.Scene();
        tScene.add(new T.HemisphereLight(0xfff5e4, 0xa8c2d8, 2.0));
        const key = new T.DirectionalLight(0xffe0ad, 2.2);
        key.position.set(2.5, 3.2, 3.0);
        tScene.add(key);
        const rim = new T.DirectionalLight(0x88dcff, 1.1);
        rim.position.set(-2.5, 1.5, -2.5);
        tScene.add(rim);
        const tCam = new T.PerspectiveCamera(34, 1, 0.05, 10);
        tCam.position.set(0, 0.12, 2.15);
        tCam.lookAt(0, 0, 0);
        const px = new Uint8Array(size * size * 4);
        const c2d = document.createElement("canvas");
        c2d.width = c2d.height = size;
        const ctx2d = c2d.getContext("2d");
        const imgData = ctx2d.createImageData(size, size);
        const prevTarget = r.getRenderTarget();
        const prevColor = r.getClearColor(new T.Color());
        const prevAlpha = r.getClearAlpha();
        const renderGroup = (src, isBack) => {
          const pivot = new T.Group();
          const clone = src.clone(true);
          clone.visible = true;
          clone.position.set(0, 0, 0);
          clone.rotation.set(0, 0, 0);
          clone.scale.setScalar(1);
          clone.updateMatrixWorld(true);
          const box = new T.Box3().setFromObject(clone);
          const center = box.getCenter(new T.Vector3());
          const dim = box.getSize(new T.Vector3());
          const maxDim = Math.max(dim.x, dim.y, dim.z, 0.001);
          clone.position.sub(center);
          pivot.add(clone);
          pivot.scale.setScalar(0.95 / maxDim);
          pivot.rotation.set(0.24, isBack ? Math.PI - 0.52 : 0.48, 0);
          tScene.add(pivot);
          r.setRenderTarget(rt);
          r.setClearColor(0x000000, 0);
          r.clear();
          r.render(tScene, tCam);
          r.readRenderTargetPixels(rt, 0, 0, size, size, px);
          tScene.remove(pivot);
          // Flip Y from WebGL bottom-up to 2D canvas top-down
          for (let y = 0; y < size; y++) {
            const srcOff = (size - 1 - y) * size * 4;
            const dstOff = y * size * 4;
            imgData.data.set(px.subarray(srcOff, srcOff + size * 4), dstOff);
          }
          ctx2d.putImageData(imgData, 0, 0);
          return c2d.toDataURL("image/png");
        };
        const av0 = avatars[0];
        if (slot === "hat" && av0?.hats) {
          for (const [k, grp] of Object.entries(av0.hats)) {
            cache["hat:" + k] = renderGroup(grp, false);
          }
        }
        if (slot === "pet")
          for (const [k, grp] of Object.entries(av0.pets))
            cache["pet:" + k] = renderGroup(grp, false);
        cache[slot + ":loaded"] = true;
        if (slot === "back" && av0?.backs) {
          for (const [k, grp] of Object.entries(av0.backs)) {
            cache["back:" + k] = renderGroup(grp, true);
          }
        }
        r.setRenderTarget(prevTarget);
        r.setClearColor(prevColor, prevAlpha);
        rt.dispose();
        return cache;
      };
    })(),
    getNear: () => {
      if (!active || island < 0) return null;
      nearest();
      return near >= 0
        ? { index: near, item: stageFor(island, state.game).items[near] }
        : null;
    },
    sendPull: (index, progress) => {
      if (!active || island < 0) return;
      if (progress <= 0) livePulls.delete(index);
      else livePulls.set(index, progress);
      send({ act: "pull", level: island, index, progress });
    },
    commit: (index) => commitUse(index),
    guide: () => {
      const map = stageFor(island, state?.game);
      if (
        !active ||
        !["migration", "flight"].includes(map?.trial) ||
        state.game.open
      )
        return "";
      const members = state.players.filter((p) => p.on);
      if (members.length < state.game.size)
        return "Ekibin yeniden toplanmasını bekle.";
      camera.getWorldPosition(ikV1);
      const x = ikV1.x,
        z = ikV1.z;
      if (map.trial === "flight") {
        camera.getWorldDirection(ikV2);
        return flightGuide(
          map,
          state.game,
          members.map((p) => {
            if (p.id === state.me) return [x, z];
            const position = poses.get(p.id);
            return position ? [position[0], position[2]] : null;
          }),
          members.findIndex((p) => p.id === state.me),
          Math.atan2(-ikV2.x, -ikV2.z),
          state.room.hints,
        );
      }
      const rank = members.filter((p) => {
        if (p.id === state.me) return false;
        const other = poses.get(p.id)?.[0] ?? spawn(p.id)[0];
        return other < x || (other === x && p.id < state.me);
      }).length;
      camera.getWorldDirection(ikV2);
      return guidance(
        map,
        state.game,
        rank,
        x,
        z,
        Math.atan2(-ikV2.x, -ikV2.z),
      );
    },
    refreshHud: () => {
      if (active) drawHud(lastHudMsg);
    },
    strike,
    toggleBow,
    protect,
    usingBow: () => bow,
    toggleBrace,
    pose: (m) => {
      modes.set(m.id, m.bow);
      poses.set(m.id, m.pos);
      if (m.load) {
        const v = vec().fromArray(m.load);
        v.both = m.both;
        v.rotation = m.rotation
          ? new T.Quaternion().fromArray(m.rotation)
          : null;
        loads.set(m.id, v);
      } else loads.delete(m.id);
    },
    pull: (m) => {
      if (m.level !== island) return;
      if (m.progress <= 0) {
        remotePulls.delete(m.index);
        livePulls.delete(m.index);
      } else {
        remotePulls.set(m.index, {
          id: m.id,
          progress: m.progress,
          at: Date.now(),
        });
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
