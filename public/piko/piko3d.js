/* ═══════════════════════════════════════════════════════════════
   Piko'nun 3D modeli. Çizim PaketSoft panelindeki Piko ile aynı:
   turuncu yuvarlak kafa, koyu ekran, şeftali rengi gözler, anten ve
   ucunda yanıp sönen ampul. Yüz bir tuval dokusu; göz kırpma, ruh
   hâli ve bakış yönü o tuvale çizilir.
   eymen.akts.tr ve akts.tr aynı dosyayı kullanır. WebGL yoksa çağıran
   taraf bu dosyayı hiç yüklemez.
   ═══════════════════════════════════════════════════════════════ */
import * as THREE from "./vendor/three.module.min.js";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";

const TURUNCU = 0xf27625, SEFTALI = "#ffb27a", EKRAN = "#1d1712";
const sinir = (v, a, b) => v < a ? a : v > b ? b : v;
const yumusak = t => t * t * (3 - 2 * t);

// Kafa: köşeleri çok yuvarlak bir kutu (süperelipsoid). PaketSoft
// çiziminde kafa 36×31, köşe yarıçapı neredeyse yarı yükseklik.
const A = .62, B = .53, C = .47, N = 3.4;
const yuzey = (x, y) => C * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x / A), N) - Math.pow(Math.abs(y / B), N)), 1 / N);

function kafaGeo() {
  const g = new THREE.SphereGeometry(1, 96, 64), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const r = Math.pow(Math.pow(Math.abs(v.x / A), N) + Math.pow(Math.abs(v.y / B), N) + Math.pow(Math.abs(v.z / C), N), -1 / N);
    p.setXYZ(i, v.x * r, v.y * r, v.z * r);
  }
  g.computeVertexNormals();
  return g;
}

// Ekran: kafanın ön yüzeyine oturan bükülmüş yama; biçimini dokunun alfası veriyor.
const EG = .9, EY = .58, EYK = .03;
function ekranGeo() {
  const g = new THREE.PlaneGeometry(EG, EY, 56, 36), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i) + EYK;
    p.setXYZ(i, x, y, yuzey(x, y) + .004);
  }
  g.computeVertexNormals();
  return g;
}

export function piko3d(canvas) {
  let r;
  try { r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" }); }
  catch { return null; }
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.NeutralToneMapping;
  r.setClearColor(0x000000, 0);

  const sahne = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r);
  sahne.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
  const ana = new THREE.DirectionalLight(0xffffff, 1.6); ana.position.set(2.5, 4, 5); sahne.add(ana);
  const arka = new THREE.DirectionalLight(0xffd2b0, 1.1); arka.position.set(-3, 2, -4); sahne.add(arka);

  const cam = new THREE.PerspectiveCamera(28, 1, .1, 30);
  cam.position.set(0, .12, 4.6); cam.lookAt(0, .08, 0);

  // ── model ──
  const kok = new THREE.Group(); sahne.add(kok);        // konum ve zıplama
  const govde = new THREE.Group(); kok.add(govde);       // dönüş ve numaralar
  const kafaMal = new THREE.MeshPhysicalMaterial({ color: TURUNCU, roughness: .36, clearcoat: .9, clearcoatRoughness: .14, sheen: .3, sheenColor: new THREE.Color(0xffc49a) });
  govde.add(new THREE.Mesh(kafaGeo(), kafaMal));

  // yüz dokusu
  const tuv = document.createElement("canvas"); tuv.width = 512; tuv.height = Math.round(512 * EY / EG);
  const c = tuv.getContext("2d");
  const doku = new THREE.CanvasTexture(tuv); doku.colorSpace = THREE.SRGBColorSpace; doku.anisotropy = 4;
  const ekranMal = new THREE.MeshPhysicalMaterial({
    map: doku, emissiveMap: doku, emissive: 0xffffff, emissiveIntensity: .85, transparent: true, alphaTest: .02,
    roughness: .12, metalness: 0, clearcoat: 1, clearcoatRoughness: .05,
  });
  const ekran = new THREE.Mesh(ekranGeo(), ekranMal); govde.add(ekran);

  // anten ve ampul
  const antenMal = new THREE.MeshPhysicalMaterial({ color: 0xe0661a, roughness: .4, clearcoat: .6 });
  const anten = new THREE.Mesh(new THREE.CylinderGeometry(.026, .036, .25, 20), antenMal);
  anten.position.y = B + .1; govde.add(anten);
  const ampulMal = new THREE.MeshStandardMaterial({ color: 0xffb27a, emissive: 0xffb27a, emissiveIntensity: 1, roughness: .25 });
  const ampul = new THREE.Mesh(new THREE.SphereGeometry(.088, 32, 24), ampulMal);
  ampul.position.y = B + .25; govde.add(ampul);
  // ampulün ışıltısı
  const pt = document.createElement("canvas"); pt.width = pt.height = 64;
  const pc = pt.getContext("2d"), gr = pc.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,190,140,.9)"); gr.addColorStop(.35, "rgba(255,150,80,.35)"); gr.addColorStop(1, "rgba(255,120,40,0)");
  pc.fillStyle = gr; pc.fillRect(0, 0, 64, 64);
  const isilti = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(pt), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  isilti.position.copy(ampul.position); isilti.scale.setScalar(.42); govde.add(isilti);

  // ── yüz çizimi ──
  const PX = tuv.width / EG;                 // dünya birimi → piksel
  const U = 1.24 / 36 * PX;                  // PaketSoft çiziminin bir birimi
  const OX = tuv.width / 2, OY = tuv.height / 2;
  const yuz = { ruh: "normal", kirp: 0, bx: 0, by: 0, gez: 0 };
  let sonCizim = "";
  function yuzCiz() {
    const anahtar = `${yuz.ruh}|${yuz.kirp.toFixed(2)}|${yuz.bx.toFixed(2)}|${yuz.by.toFixed(2)}`;
    if (anahtar === sonCizim) return;
    sonCizim = anahtar;
    const W = tuv.width, H = tuv.height;
    c.clearRect(0, 0, W, H);
    // ekran: hap biçimli koyu cam
    const rr = (H - 4) / 2;
    c.beginPath(); c.moveTo(2 + rr, 2); c.lineTo(W - 2 - rr, 2); c.arc(W - 2 - rr, H / 2, rr, -Math.PI / 2, Math.PI / 2);
    c.lineTo(2 + rr, H - 2); c.arc(2 + rr, H / 2, rr, Math.PI / 2, Math.PI * 1.5); c.closePath();
    const z = c.createLinearGradient(0, 0, 0, H);
    z.addColorStop(0, "#2a211a"); z.addColorStop(.55, EKRAN); z.addColorStop(1, "#140f0b");
    c.fillStyle = z; c.fill();
    c.lineWidth = 3; c.strokeStyle = "rgba(255,178,122,.10)"; c.stroke();

    const dx = yuz.bx * 1.9 * U, dy = yuz.by * 1.4 * U - .5 * U;
    const gozX = 5.5 * U, ust = OY + dy;
    c.save();
    c.shadowColor = "rgba(255,150,80,.85)"; c.shadowBlur = 26;
    c.fillStyle = SEFTALI; c.strokeStyle = SEFTALI; c.lineCap = "round"; c.lineJoin = "round";
    const gulen = x => { c.beginPath(); c.moveTo(x - 2.5 * U, ust + 1 * U); c.quadraticCurveTo(x, ust - 2.6 * U, x + 2.5 * U, ust + 1 * U); c.lineWidth = 1.7 * U; c.stroke(); };
    const goz = x => { c.beginPath(); c.ellipse(x, ust, 2.5 * U, Math.max(.25, 3.3 * (1 - yuz.kirp)) * U, 0, 0, Math.PI * 2); c.fill(); };
    if (yuz.ruh === "happy") { gulen(OX - gozX + dx); gulen(OX + gozX + dx); }
    else if (yuz.ruh === "wink") { goz(OX - gozX + dx); gulen(OX + gozX + dx); }
    else { goz(OX - gozX + dx); goz(OX + gozX + dx); }

    // ağız
    const ay = OY + 5.1 * U + dy * .35, ax = OX + dx * .35;
    if (yuz.ruh === "happy") {
      c.beginPath(); c.moveTo(ax - 4 * U, ay - 1 * U); c.bezierCurveTo(ax - 1.6 * U, ay + 1.8 * U, ax + 1.6 * U, ay + 1.8 * U, ax + 4 * U, ay - 1 * U); c.closePath(); c.fill();
    } else if (yuz.ruh === "think") {
      c.beginPath(); c.arc(ax + .2 * U, ay + .6 * U, 1.5 * U, 0, Math.PI * 2); c.fill();
    } else {
      c.beginPath(); c.moveTo(ax - 3 * U, ay); c.bezierCurveTo(ax - 1.2 * U, ay + 1.2 * U, ax + 1.2 * U, ay + 1.2 * U, ax + 3 * U, ay); c.lineWidth = 1.5 * U; c.stroke();
    }
    c.restore();
    // yanaklar: sevinince kızarır
    if (yuz.ruh === "happy" || yuz.ruh === "wink") {
      c.fillStyle = "rgba(242,118,37,.9)";
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(OX + s * 9.5 * U + dx * .3, OY + 5 * U, 2.2 * U, 1.3 * U, 0, 0, Math.PI * 2); c.fill(); }
    }
    doku.needsUpdate = true;
  }
  yuzCiz();

  // ── boyut ──
  const boyut = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  };
  new ResizeObserver(boyut).observe(canvas); boyut();

  // ── durum ──
  const hedef = { bakX: 0, bakY: 0, egimX: 0, egimZ: 0 };
  const simdi = { bakX: 0, bakY: 0, egimX: 0, egimZ: 0 };
  let numara = null, numaraT = 0, kirpZaman = 1.5, dusun = false, t0 = performance.now();
  const SURE = { takla: .95, don: 1.0, zipla: .7, salla: 1.3, sasir: 1.5, el: 1.2 };

  let raf = 0, son = performance.now(), calis = true;
  const kare = now => {
    raf = 0;
    const dt = Math.min(.05, (now - son) / 1000); son = now;
    const t = (now - t0) / 1000;
    const k = 1 - Math.exp(-dt * 7);
    for (const a in hedef) simdi[a] += (hedef[a] - simdi[a]) * k;

    // göz kırpma
    kirpZaman -= dt;
    let kirp = 0;
    if (kirpZaman < 0) { const p = -kirpZaman / .16; kirp = p < 1 ? Math.sin(p * Math.PI) : 0; if (p >= 1) kirpZaman = 2.4 + Math.random() * 3; }
    yuz.kirp = kirp;
    // düşünürken gözler gezinir
    if (dusun) { yuz.bx = Math.sin(t * 4.4) * .8; yuz.by = -.6 + Math.cos(t * 3.1) * .3; }
    else { yuz.bx = simdi.bakX; yuz.by = simdi.bakY; }
    yuzCiz();

    // ampul nefes alır
    const nabiz = (Math.sin(t * (dusun ? 9 : 2.6)) + 1) / 2;
    ampulMal.emissiveIntensity = .7 + nabiz * 1.1;
    isilti.scale.setScalar(.36 + nabiz * .16);

    // süzülme
    let y = Math.sin(t * 2.1) * .045, rx = simdi.bakY * .28 + simdi.egimX, ry = simdi.bakX * .55, rz = simdi.egimZ, sx = 1, sy = 1;
    if (numara) {
      numaraT += dt;
      const p = sinir(numaraT / SURE[numara], 0, 1), e = yumusak(p);
      if (numara === "takla") { y += Math.sin(p * Math.PI) * .55; rx += e * Math.PI * 2; }
      else if (numara === "don") { ry += e * Math.PI * 2; y += Math.sin(p * Math.PI) * .15; }
      else if (numara === "zipla") { const b = Math.sin(p * Math.PI); y += b * .35; sy = 1 + Math.sin(p * Math.PI * 2) * .08; sx = 2 - sy; }
      else if (numara === "salla" || numara === "el") { rz += Math.sin(p * Math.PI * 5) * .28 * (1 - p); }
      else if (numara === "sasir") { rz += Math.sin(p * Math.PI * 6) * .35 * (1 - p); ry += Math.sin(p * Math.PI * 4) * .4 * (1 - p); }
      if (p >= 1) numara = null;
    }
    kok.position.y = y - .06;
    govde.rotation.set(rx, ry, rz);
    govde.scale.set(sx, sy, 2 - (sx + sy) / 2);
    r.render(sahne, cam);
    if (calis) raf = requestAnimationFrame(kare);
  };
  const basla = () => { if (!raf && calis) { son = performance.now(); raf = requestAnimationFrame(kare); } };
  document.addEventListener("visibilitychange", () => { calis = !document.hidden; if (calis) basla(); });
  basla();

  return {
    // bakış: -1..1 (sağa/aşağı pozitif)
    bak(x, y) { hedef.bakX = sinir(x, -1, 1); hedef.bakY = sinir(y, -1, 1); },
    // hareket yönüne eğilme: vx, vy px/sn
    egil(vx, vy) { hedef.egimZ = sinir(-vx / 1600, -.5, .5); hedef.egimX = sinir(vy / 2400, -.35, .35); },
    ruh(m) { yuz.ruh = m; dusun = m === "think"; },
    numara(n) { if (SURE[n] && !numara) { numara = n; numaraT = 0; } },
  };
}
