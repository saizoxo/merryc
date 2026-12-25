import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createWishModel, createBonusModel, makeMesh } from './models.js';

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeBack = (t) => {
  const c1 = 1.28;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const TOP_Y = 2.42;
const MID_Y = 0.42;
const BOTTOM_Y = -2.12;
const TOP_X = 4.28;
const MID_XS = [-4.1, -2.46, -0.82, 0.82, 2.46, 4.1];

const SPOTS = {
  snowglobe: { x: -TOP_X, y: TOP_Y, z: -0.12, scale: 1.34, rotY: 0.14, phase: 0.2 },
  musicbox: { x: TOP_X, y: TOP_Y, z: -0.12, scale: 1.32, rotY: -0.16, phase: 1.1 },
  star: { x: MID_XS[0], y: MID_Y, z: -0.12, scale: 1.76, rotY: -0.14, phase: 0.4 },
  flame: { x: MID_XS[1], y: MID_Y, z: -0.1, scale: 1.66, rotY: 0.08, phase: 1.7 },
  key: { x: MID_XS[2], y: MID_Y, z: -0.1, scale: 1.62, rotY: 0.12, phase: 2.3 },
  bell: { x: MID_XS[3], y: MID_Y, z: -0.1, scale: 1.78, rotY: -0.1, phase: 3.1 },
  snowflake: { x: MID_XS[4], y: MID_Y, z: -0.1, scale: 1.58, rotY: 0.06, phase: 4.2 },
  gift: { x: MID_XS[5], y: MID_Y, z: -0.1, scale: 1.7, rotY: -0.12, phase: 5.0 },
  heart: { x: 0, y: BOTTOM_Y, z: -0.26, scale: 1.72, rotY: 0, phase: 0.9 },
};

const WISH_IDS = ['star', 'flame', 'heart', 'key', 'bell', 'snowflake', 'gift'];
const BONUS_IDS = ['snowglobe', 'musicbox'];

function canvasOf(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function makeWoodTexture(light, mid, dark, seed = 1) {
  const c = canvasOf(512, 128);
  const ctx = c.getContext('2d');
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, light);
  grad.addColorStop(0.42, mid);
  grad.addColorStop(1, dark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 42; i += 1) {
    const y0 = rand() * 128;
    const amp = 1.5 + rand() * 4.5;
    const freq = 0.008 + rand() * 0.02;
    const phase = rand() * TAU;
    ctx.strokeStyle = rand() > 0.5 ? `rgba(255, 224, 180, ${0.04 + rand() * 0.08})` : `rgba(28, 13, 5, ${0.06 + rand() * 0.12})`;
    ctx.lineWidth = 0.6 + rand() * 1.6;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 8) {
      const y = y0 + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.7 + phase * 1.7) * amp * 0.35;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 3; i += 1) {
    const kx = 80 + rand() * 350;
    const ky = 20 + rand() * 88;
    const rx = 10 + rand() * 20;
    const ry = 4 + rand() * 6;
    const g = ctx.createRadialGradient(kx, ky, 1, kx, ky, rx);
    g.addColorStop(0, 'rgba(30, 14, 6, 0.34)');
    g.addColorStop(1, 'rgba(30, 14, 6, 0)');
    ctx.fillStyle = g;
    ctx.save();
    ctx.translate(kx, ky);
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeBackdropTexture() {
  const c = canvasOf(768, 512);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#0e2a24');
  g.addColorStop(0.45, '#081b17');
  g.addColorStop(1, '#040d0b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 768, 512);
  const warm = ctx.createRadialGradient(384, 250, 20, 384, 250, 340);
  warm.addColorStop(0, 'rgba(255, 184, 96, 0.32)');
  warm.addColorStop(0.55, 'rgba(255, 168, 80, 0.1)');
  warm.addColorStop(1, 'rgba(255, 168, 80, 0)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, 768, 512);
  let s = 77;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < 130; i += 1) {
    const x = rand() * 768;
    const y = rand() * 512;
    const r = 0.7 + rand() * 2.2;
    ctx.globalAlpha = 0.08 + rand() * 0.32;
    ctx.fillStyle = rand() > 0.35 ? '#fff1cc' : '#ffc46c';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const vg = ctx.createRadialGradient(384, 230, 120, 384, 230, 470);
  vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vg.addColorStop(1, 'rgba(1, 7, 6, 0.72)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, 768, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePlaqueTexture() {
  const c = canvasOf(768, 180);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 768, 180);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 214, 144, 0.9)';
  ctx.font = 'italic 500 64px "Fraunces Variable", Georgia, serif';
  ctx.fillText('for you, always', 384, 92);
  ctx.strokeStyle = 'rgba(228, 181, 102, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(180, 118);
  ctx.quadraticCurveTo(384, 138, 588, 118);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 220, 158, 0.9)';
  const star = (cx, cy, r) => {
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU - Math.PI / 2;
      const rr = i % 2 === 0 ? r : r * 0.36;
      if (i === 0) ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      else ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
  };
  star(210, 52, 13);
  star(558, 52, 13);
  star(384, 148, 9);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlowTexture() {
  const c = canvasOf(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 1, 64, 64, 64);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.25, 'rgba(255, 240, 210, 0.62)');
  g.addColorStop(0.6, 'rgba(255, 214, 140, 0.18)');
  g.addColorStop(1, 'rgba(255, 200, 120, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeShadowTexture() {
  const c = canvasOf(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.62)');
  g.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

export function createShelf(canvas, handlers = {}) {
  const onPick = handlers.onPick || (() => {});
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  renderer.setClearColor(0x06110f, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 90);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.62;
  pmrem.dispose();

  const hemi = new THREE.HemisphereLight(0xb9d8d4, 0x2c180d, 0.82);
  scene.add(hemi);
  const keyLight = new THREE.DirectionalLight(0xffe1b4, 2.35);
  keyLight.position.set(-4.5, 7.5, 10);
  scene.add(keyLight);
  const coolLight = new THREE.DirectionalLight(0x8fc4d8, 0.75);
  coolLight.position.set(6, 2, 7);
  scene.add(coolLight);
  const warmTop = new THREE.PointLight(0xffc36e, 16, 15, 1.8);
  warmTop.position.set(0, 4.6, 3.2);
  scene.add(warmTop);

  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 30),
    new THREE.MeshBasicMaterial({ map: makeBackdropTexture(), depthWrite: false, toneMapped: false })
  );
  backdrop.position.set(0, 0.2, -7.8);
  scene.add(backdrop);

  const woodShelfTex = makeWoodTexture('#b67a45', '#8a542c', '#5b341b', 7);
  const woodDarkTex = makeWoodTexture('#6a4226', '#4a2a17', '#2a170d', 19);
  const woodBackTex = makeWoodTexture('#4f3320', '#3a2315', '#24130b', 31);
  const woodShelfMat = new THREE.MeshStandardMaterial({ map: woodShelfTex, roughness: 0.56, metalness: 0.05, envMapIntensity: 0.45 });
  const woodDarkMat = new THREE.MeshStandardMaterial({ map: woodDarkTex, roughness: 0.62, metalness: 0.06, envMapIntensity: 0.42 });
  const woodBackMat = new THREE.MeshStandardMaterial({ map: woodBackTex, roughness: 0.72, metalness: 0.04, envMapIntensity: 0.3 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf0c370, metalness: 0.86, roughness: 0.24, emissive: 0x6a430c, emissiveIntensity: 0.36, envMapIntensity: 1.6 });
  const goldSoftMat = new THREE.MeshStandardMaterial({ color: 0xc59448, metalness: 0.8, roughness: 0.32, emissive: 0x3a2406, emissiveIntensity: 0.3, envMapIntensity: 1.3 });
  const velvetMat = new THREE.MeshStandardMaterial({ color: 0x123b3a, roughness: 0.85, metalness: 0.02 });
  const glowTex = makeGlowTexture();
  const shadowTex = makeShadowTexture();

  const shelf = new THREE.Group();
  scene.add(shelf);

  const back = makeMesh(shelf, new THREE.BoxGeometry(12.5, 9.35, 0.36), woodBackMat, 0, 0.12, -1.55);
  back.receiveShadow = true;
  makeMesh(shelf, new THREE.BoxGeometry(11.7, 8.6, 0.08), velvetMat, 0, 0.12, -1.34);
  for (const [x, y, w, h] of [[0, 4.72, 12.2, 0.09], [0, -4.48, 12.2, 0.09], [-6.06, 0.12, 0.09, 9.1], [6.06, 0.12, 0.09, 9.1]]) {
    makeMesh(shelf, new THREE.BoxGeometry(w, h, 0.12), goldSoftMat, x, y, -1.31);
  }
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      makeMesh(shelf, new THREE.SphereGeometry(0.13, 12, 10), goldMat, sx * 6.02, 0.12 + sy * 4.52, -1.26);
      makeMesh(shelf, new THREE.TorusGeometry(0.2, 0.035, 8, 20), goldSoftMat, sx * 6.02, 0.12 + sy * 4.52, -1.34);
    }
  }
  const arch = makeMesh(shelf, new THREE.TorusGeometry(2.6, 0.055, 10, 42, Math.PI), goldSoftMat, 0, 1.68, -1.29);
  arch.scale.set(1.35, 0.72, 1);
  makeMesh(shelf, new THREE.BoxGeometry(6.8, 0.07, 0.08), goldSoftMat, 0, 1.68, -1.28);
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 0.78), new THREE.MeshBasicMaterial({ map: makePlaqueTexture(), transparent: true, depthWrite: false, toneMapped: false }));
  plaque.position.set(0, 3.62, -1.22);
  shelf.add(plaque);

  function curvedPlankShape(w, d, bulge, pinch = 0.08) {
    const hw = w / 2;
    const hd = d / 2;
    const s = new THREE.Shape();
    s.moveTo(-hw * (1 - pinch), -hd);
    s.quadraticCurveTo(0, -hd - 0.05, hw * (1 - pinch), -hd);
    s.quadraticCurveTo(hw + 0.04, -hd, hw + 0.05, -hd * 0.25);
    s.quadraticCurveTo(hw + 0.12, hd * 0.45, hw * 0.88, hd);
    s.quadraticCurveTo(0, hd + bulge, -hw * 0.88, hd);
    s.quadraticCurveTo(-hw - 0.12, hd * 0.45, -hw - 0.05, -hd * 0.25);
    s.quadraticCurveTo(-hw - 0.04, -hd, -hw * (1 - pinch), -hd);
    return s;
  }

  function addPlank(shape, y, thickness, material, z = -0.48, x = 0) {
    const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.045, bevelSegments: 2, curveSegments: 12 });
    geo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    shelf.add(mesh);
    return mesh;
  }

  function addCorbel(x, y, z, flip = 1, scale = 1) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(0.72 * scale, 0);
    shape.quadraticCurveTo(0.2 * scale, -0.18 * scale, 0.1 * scale, -0.68 * scale);
    shape.lineTo(0, -0.68 * scale);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.13, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 1, curveSegments: 8 });
    const mesh = new THREE.Mesh(geo, woodDarkMat);
    mesh.position.set(x, y, z);
    if (flip < 0) mesh.scale.x = -1;
    shelf.add(mesh);
    const cap = makeMesh(shelf, new THREE.SphereGeometry(0.085, 10, 8), goldSoftMat, x, y - 0.04, z + 0.07);
    cap.scale.setScalar(scale);
    return mesh;
  }

  const topShape = curvedPlankShape(2.5, 1.55, 0.2, 0.14);
  const topTrimShape = curvedPlankShape(2.62, 1.64, 0.22, 0.14);
  for (const sx of [-1, 1]) {
    addPlank(topTrimShape, TOP_Y - 0.1, 0.11, goldSoftMat, -0.37, sx * TOP_X);
    addPlank(topShape, TOP_Y, 0.2, woodShelfMat, -0.34, sx * TOP_X);
    makeMesh(shelf, new THREE.TorusGeometry(0.16, 0.04, 8, 20), goldMat, sx * TOP_X, TOP_Y - 0.22, 0.55);
    makeMesh(shelf, new THREE.SphereGeometry(0.075, 10, 8), goldMat, sx * TOP_X, TOP_Y - 0.3, 0.58);
    addCorbel(sx * TOP_X - sx * 0.86, TOP_Y - 0.27, -0.98, sx, 0.86);
  }

  const midShape = curvedPlankShape(11.15, 1.95, 0.32, 0.055);
  addPlank(curvedPlankShape(11.3, 2.04, 0.34, 0.055), MID_Y - 0.14, 0.12, goldSoftMat, -0.45);
  addPlank(midShape, MID_Y, 0.3, woodShelfMat, -0.42);
  for (const x of [-4.9, -2.85, 2.85, 4.9]) addCorbel(x, MID_Y - 0.42, -1.05, 1, 1.1);
  makeMesh(shelf, new THREE.BoxGeometry(10.2, 0.075, 0.09), goldMat, 0, MID_Y - 0.055, 0.72);
  for (const sx of [-1, 1]) {
    makeMesh(shelf, new THREE.TorusGeometry(0.25, 0.055, 8, 22), goldMat, sx * 5.62, MID_Y - 0.16, 0.3, { rx: Math.PI / 2 });
    makeMesh(shelf, new THREE.SphereGeometry(0.11, 12, 10), goldMat, sx * 5.72, MID_Y - 0.1, 0.56);
  }
  for (let i = 0; i < 7; i += 1) {
    makeMesh(shelf, new THREE.SphereGeometry(0.045, 8, 6), goldMat, -3.9 + i * 1.3, MID_Y - 0.09, 0.76);
  }

  const bottomHeart = new THREE.Shape();
  bottomHeart.moveTo(0, -0.95);
  bottomHeart.bezierCurveTo(-1.1, -0.25, -1.15, 0.72, -0.52, 0.86);
  bottomHeart.bezierCurveTo(-0.18, 0.92, 0, 0.72, 0, 0.5);
  bottomHeart.bezierCurveTo(0.18, 0.72, 0.52, 0.92, 0.86, 0.72);
  bottomHeart.bezierCurveTo(1.15, 0.72, 1.1, -0.25, 0, -0.95);
  const heartGeo = new THREE.ExtrudeGeometry(bottomHeart, { depth: 0.26, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 20 });
  heartGeo.rotateX(Math.PI / 2);
  const heartPlank = new THREE.Mesh(heartGeo, woodShelfMat);
  heartPlank.scale.set(1.58, 1, 1.56);
  heartPlank.position.set(0, BOTTOM_Y, -0.35);
  heartPlank.rotation.y = Math.PI;
  shelf.add(heartPlank);
  const heartRimGeo = new THREE.ExtrudeGeometry(bottomHeart, { depth: 0.12, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.07, bevelSegments: 2, curveSegments: 20 });
  heartRimGeo.rotateX(Math.PI / 2);
  const heartRim = new THREE.Mesh(heartRimGeo, goldSoftMat);
  heartRim.scale.set(1.7, 1, 1.68);
  heartRim.position.set(0, BOTTOM_Y - 0.12, -0.35);
  heartRim.rotation.y = Math.PI;
  shelf.add(heartRim);
  makeMesh(shelf, new THREE.SphereGeometry(0.12, 12, 10), goldMat, 0, BOTTOM_Y - 0.38, -0.18);
  makeMesh(shelf, new THREE.TorusGeometry(0.24, 0.05, 8, 20), goldMat, 0, BOTTOM_Y - 0.33, -0.25, { rx: Math.PI / 2 });
  for (const sx of [-1, 1]) addCorbel(sx * 0.7, BOTTOM_Y - 0.26, -1.02, sx, 0.72);

  const lights = new THREE.Group();
  shelf.add(lights);
  const lightSpecs = [];
  for (let i = 0; i < 11; i += 1) {
    const x = -5 + i * 1;
    const y = 4.35 - Math.pow(Math.abs(x) / 5.6, 2) * 0.22 + Math.sin(i * 1.8) * 0.05;
    const z = -0.95;
    const bulbMat = new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xfff0c4 : 0xffc66e, toneMapped: false });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), bulbMat);
    bulb.position.set(x, y, z);
    lights.add(bulb);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: i % 3 === 0 ? 0xffe6b0 : 0xffbd66, transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    glow.position.set(x, y, z + 0.03);
    glow.scale.set(0.95, 0.95, 1);
    lights.add(glow);
    lightSpecs.push({ bulb, glow, phase: i * 1.31 });
  }
  const topStarMat = new THREE.MeshBasicMaterial({ color: 0xffdf9a, toneMapped: false });
  const topStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), goldMat);
  topStar.position.set(0, 4.86, -1.2);
  shelf.add(topStar);
  const topStarGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffd27a, transparent: true, opacity: 0.65, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  topStarGlow.position.set(0, 4.86, -1.14);
  topStarGlow.scale.set(1.9, 1.9, 1);
  shelf.add(topStarGlow);

  const motesCount = 90;
  const motePos = new Float32Array(motesCount * 3);
  const motePhase = new Float32Array(motesCount);
  for (let i = 0; i < motesCount; i += 1) {
    motePos[i * 3] = (Math.random() * 2 - 1) * 7.6;
    motePos[i * 3 + 1] = (Math.random() * 2 - 1) * 5.2;
    motePos[i * 3 + 2] = 0.4 + Math.random() * 3.2;
    motePhase[i] = Math.random() * TAU;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ size: 0.085, map: glowTex, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe5b4, sizeAttenuation: true, toneMapped: false }));
  scene.add(motes);

  const flameWorld = new THREE.Vector3(SPOTS.flame.x, MID_Y + 0.75, 0.55);
  const lanternLight = new THREE.PointLight(0xffa14c, 26, 9.5, 1.9);
  lanternLight.position.copy(flameWorld);
  scene.add(lanternLight);
  const lanternGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffb45c, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  lanternGlow.position.copy(flameWorld).add(new THREE.Vector3(0, 0.02, 0.25));
  lanternGlow.scale.set(2.4, 2.4, 1);
  scene.add(lanternGlow);

  const records = new Map();
  let order = [];
  let placed = new Set();
  let running = false;
  let rafId = 0;
  let clock = new THREE.Clock();
  let elapsed = 0;
  let hoverId = null;
  let pointerDown = null;
  let disposed = false;
  let onPickHandler = onPick;

  function buildRecord(id) {
    const spot = SPOTS[id];
    if (!spot || !spot) return null;
    const model = BONUS_IDS.includes(id) ? createBonusModel(id) : createWishModel(id);
    const box = new THREE.Box3().setFromObject(model);
    const baseScale = spot.scale;
    const restY = spot.y - box.min.y * baseScale + 0.015;
    const group = new THREE.Group();
    group.add(model);
    group.position.set(spot.x, restY, spot.z);
    group.scale.setScalar(baseScale);
    group.visible = false;
    scene.add(group);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.62), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(spot.x, spot.y + 0.018, spot.z + 0.15);
    scene.add(shadow);
    let flameOuter = null;
    let flameInner = null;
    if (id === 'flame') {
      flameOuter = model.userData.flameOuter || null;
      flameInner = model.userData.flameInner || null;
    }
    const rec = {
      id,
      spot,
      group,
      model,
      shadow,
      baseScale,
      restPos: new THREE.Vector3(spot.x, restY, spot.z),
      shown: 0,
      target: 0,
      hover: 0,
      flameOuter,
      flameInner,
      crank: model.userData.crank || null,
    };
    return rec;
  }

  function disposeRecord(rec) {
    scene.remove(rec.group);
    scene.remove(rec.shadow);
    rec.group.traverse((node) => {
      if (node.geometry) node.geometry.dispose();
    });
    if (rec.shadow.geometry) rec.shadow.geometry.dispose();
    if (rec.shadow.material) rec.shadow.material.dispose();
  }

  function setOrder(nextOrder) {
    order = (nextOrder || []).filter((id) => SPOTS[id]);
    for (const [id, rec] of records) {
      if (!order.includes(id)) {
        disposeRecord(rec);
        records.delete(id);
      }
    }
    for (const id of order) {
      if (records.has(id)) continue;
      const rec = buildRecord(id);
      if (rec) records.set(id, rec);
    }
  }

  function setPlaced(ids, animate = true) {
    const next = new Set((ids || []).filter((id) => order.includes(id)));
    placed = next;
    for (const id of order) {
      const rec = records.get(id);
      if (!rec) continue;
      const shouldShow = placed.has(id);
      if (shouldShow) {
        if (rec.target !== 1) {
          rec.target = 1;
          rec.group.visible = true;
          rec.shown = animate ? 0 : 1;
          rec.shadow.material.opacity = animate ? 0 : 0.75;
          if (!animate) {
            rec.group.position.copy(rec.restPos);
            rec.group.scale.setScalar(rec.baseScale);
          }
        }
      } else {
        rec.target = 0;
        if (!animate) {
          rec.shown = 0;
          rec.group.visible = false;
          rec.shadow.material.opacity = 0;
        }
      }
    }
  }

  function pickAt(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(nx, ny), camera);
    let best = null;
    let bestDist = Infinity;
    for (const id of order) {
      const rec = records.get(id);
      if (!rec || !placed.has(id) || rec.group.visible === false) continue;
      const hits = ray.intersectObject(rec.group, true);
      if (hits.length && hits[0].distance < bestDist) {
        best = id;
        bestDist = hits[0].distance;
      }
    }
    return best;
  }

  function onPointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointerDown = { id: event.pointerId, x: event.clientX, y: event.clientY, t: performance.now() };
  }

  function onPointerUp(event) {
    if (!pointerDown || pointerDown.id !== event.pointerId) return;
    const moved = Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y);
    const quick = performance.now() - pointerDown.t < 900;
    pointerDown = null;
    if (moved > 9 || !quick) return;
    const id = pickAt(event.clientX, event.clientY);
    if (id) onPickHandler(id);
  }

  function onPointerMove(event) {
    if (event.pointerType === 'touch') return;
    const id = pickAt(event.clientX, event.clientY);
    hoverId = id;
    canvas.style.cursor = id ? 'pointer' : 'default';
  }

  function onPointerLeave() {
    hoverId = null;
    pointerDown = null;
    canvas.style.cursor = 'default';
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerLeave);
  canvas.addEventListener('pointermove', onPointerMove, { passive: true });
  canvas.addEventListener('pointerleave', onPointerLeave);

  function updateRecords(dt, t) {
    for (const id of order) {
      const rec = records.get(id);
      if (!rec) continue;
      if (rec.target === 1) {
        if (rec.shown < 1) rec.shown = Math.min(1, rec.shown + dt / 0.62);
      } else if (rec.shown > 0) {
        rec.shown = Math.max(0, rec.shown - dt / 0.34);
        if (rec.shown === 0) {
          rec.group.visible = false;
          rec.shadow.material.opacity = 0;
          continue;
        }
      }
      if (rec.shown <= 0 && rec.target === 0) {
        rec.group.visible = false;
        rec.shadow.material.opacity = 0;
        continue;
      }
      rec.hover += ((hoverId === id ? 1 : 0) - rec.hover) * (1 - Math.exp(-9 * dt));
      const raw = rec.target === 1 ? easeOut(clamp(rec.shown, 0, 1)) : easeInOut(clamp(rec.shown, 0, 1));
      const lift = rec.target === 1 ? (1 - raw) * 1.05 : (1 - raw) * 0.7;
      rec.group.position.set(rec.restPos.x, rec.restPos.y + lift + Math.sin(t * 1.3 + rec.spot.phase) * 0.018, rec.restPos.z);
      const idleSway = Math.sin(t * 0.9 + rec.spot.phase) * 0.045;
      rec.group.rotation.set(0, rec.spot.rotY + idleSway + (1 - raw) * 0.55, 0);
      const hoverScale = 1 + rec.hover * 0.055;
      const grow = rec.target === 1 ? 0.7 + 0.3 * easeOut(clamp(rec.shown / 0.72, 0, 1)) : 0.5 + 0.5 * raw;
      rec.group.scale.setScalar(rec.baseScale * grow * hoverScale);
      rec.shadow.material.opacity = 0.78 * clamp(raw, 0, 1) * (1 - clamp(lift, 0, 1) * 0.55);
      const shadowScale = 0.8 + 0.22 * clamp(raw, 0, 1);
      rec.shadow.scale.set(shadowScale, shadowScale, 1);
      if (rec.flameOuter) {
        const flick = 1 + Math.sin(t * 9.5) * 0.09 + Math.sin(t * 5.3 + 1) * 0.05;
        rec.flameOuter.scale.set(1, flick, 1);
        rec.flameOuter.rotation.y = t * 1.2;
        const s = 1 + Math.sin(t * 11.2 + 1.4) * 0.12;
        if (rec.flameInner) rec.flameInner.scale.set(0.56, 0.56 * s, 0.56);
      }
      if (rec.crank) rec.crank.rotation.x = Math.sin(t * 0.9) * 0.25;
    }
  }

  function updateAtmosphere(dt, t) {
    const flameOn = records.has('flame') && placed.has('flame');
    const flick = 0.82 + 0.12 * Math.sin(t * 8.3) + 0.07 * Math.sin(t * 13.7 + 1.2) + 0.04 * Math.sin(t * 21.1);
    lanternLight.intensity = flameOn ? 28 * flick : 4;
    lanternGlow.material.opacity = flameOn ? 0.72 + 0.2 * flick : 0.1;
    const gs = flameOn ? 2.15 + 0.35 * flick : 1.4;
    lanternGlow.scale.set(gs, gs, 1);
    warmTop.intensity = 14 + 2.5 * Math.sin(t * 1.7);
    for (const spec of lightSpecs) {
      const pulse = 0.8 + 0.2 * Math.sin(t * 2.1 + spec.phase);
      spec.glow.material.opacity = 0.48 + 0.3 * pulse;
      const sc = 0.84 + 0.2 * pulse;
      spec.glow.scale.set(sc, sc, 1);
    }
    topStar.rotation.y = t * 0.7;
    topStarGlow.material.opacity = 0.55 + 0.2 * Math.sin(t * 2.4);
    motes.rotation.y = Math.sin(t * 0.08) * 0.08;
    const pos = moteGeo.attributes.position;
    for (let i = 0; i < motesCount; i += 1) {
      const baseY = pos.getY(i);
      let y = baseY + dt * 0.05 * (0.5 + Math.sin(motePhase[i]) * 0.5);
      if (y > 5.4) y = -5.2;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;
    motes.material.opacity = 0.38 + 0.14 * Math.sin(t * 0.7);
  }

  function renderNow(t = elapsed) {
    updateRecords(0, t);
    updateAtmosphere(0, t);
    renderer.render(scene, camera);
  }

  function frame() {
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;
    updateRecords(dt, elapsed);
    updateAtmosphere(dt, elapsed);
    renderer.render(scene, camera);
  }

  function getStageSize() {
    const host = canvas.parentElement;
    const w = Math.max(1, (host && host.clientWidth) || canvas.clientWidth || 800);
    const h = Math.max(1, (host && host.clientHeight) || canvas.clientHeight || 560);
    return { w, h };
  }

  function resize() {
    const { w, h } = getStageSize();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const halfH = 5.15;
    const halfW = 6.6;
    const distH = halfH / Math.tan(vFov / 2);
    const distW = halfW / (Math.tan(vFov / 2) * camera.aspect);
    const dist = Math.max(distH, distW) + 1.4;
    camera.position.set(0, 0.16, dist);
    camera.lookAt(0, 0.16, 0);
    camera.updateProjectionMatrix();
    if (!running) renderNow();
  }

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => resize());
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);
  }
  window.addEventListener('resize', resize);
  resize();
  renderNow(0);

  function start() {
    if (running || disposed) return;
    running = true;
    clock.start();
    clock.getDelta();
    rafId = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  function refresh() {
    renderer.render(scene, camera);
  }

  function capture() {
    elapsed += 0.001;
    renderNow(elapsed);
    return new Promise((resolve) => {
      try {
        canvas.toBlob((blob) => resolve(blob), 'image/png');
      } catch (error) {
        resolve(null);
      }
    });
  }

  function setPickHandler(fn) {
    onPickHandler = fn || (() => {});
  }

  function dispose() {
    disposed = true;
    stop();
    window.removeEventListener('resize', resize);
    if (resizeObserver) resizeObserver.disconnect();
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerLeave);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerleave', onPointerLeave);
    for (const rec of records.values()) disposeRecord(rec);
    records.clear();
    renderer.dispose();
  }

  return {
    resize,
    setOrder,
    setPlaced,
    start,
    stop,
    refresh,
    capture,
    setPickHandler,
    dispose,
  };
}
