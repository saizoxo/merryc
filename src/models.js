import * as THREE from 'three';

const gold = new THREE.MeshStandardMaterial({
  color: 0xffcc6a,
  metalness: 0.72,
  roughness: 0.26,
  emissive: 0x98580f,
  emissiveIntensity: 0.5,
  envMapIntensity: 1.5,
});
const heartMat = new THREE.MeshStandardMaterial({
  color: 0xdf4a43,
  metalness: 0.3,
  roughness: 0.3,
  emissive: 0x861d1b,
  emissiveIntensity: 0.55,
  envMapIntensity: 1.2,
});
const bellMat = new THREE.MeshStandardMaterial({
  color: 0xf0c070,
  metalness: 0.82,
  roughness: 0.25,
  emissive: 0x6d450f,
  emissiveIntensity: 0.42,
  envMapIntensity: 1.55,
  side: THREE.DoubleSide,
});
const keyMat = new THREE.MeshStandardMaterial({
  color: 0xf3cd82,
  metalness: 0.82,
  roughness: 0.24,
  emissive: 0x6f4b14,
  emissiveIntensity: 0.4,
  envMapIntensity: 1.55,
});
const lanternMetal = new THREE.MeshStandardMaterial({
  color: 0xbf9150,
  metalness: 0.82,
  roughness: 0.3,
  emissive: 0x3d270b,
  emissiveIntensity: 0.34,
  envMapIntensity: 1.4,
});
const lanternGlassMat = new THREE.MeshPhysicalMaterial({
  color: 0xffd18b,
  transparent: true,
  opacity: 0.22,
  roughness: 0.08,
  metalness: 0,
  clearcoat: 1,
  depthWrite: false,
  side: THREE.DoubleSide,
});
const flameOuterMat = new THREE.MeshBasicMaterial({ color: 0xffb455, toneMapped: false });
const flameInnerMat = new THREE.MeshBasicMaterial({ color: 0xfff2c8, toneMapped: false });
const snowCrystalMat = new THREE.MeshStandardMaterial({
  color: 0xcdeef2,
  metalness: 0.42,
  roughness: 0.16,
  emissive: 0x3f8f9c,
  emissiveIntensity: 0.62,
  envMapIntensity: 1.5,
});
const giftWrapMat = new THREE.MeshStandardMaterial({
  color: 0xead8bd,
  metalness: 0.08,
  roughness: 0.5,
  emissive: 0x573818,
  emissiveIntensity: 0.22,
});
const giftRibbonMat = new THREE.MeshStandardMaterial({
  color: 0xb84038,
  metalness: 0.22,
  roughness: 0.34,
  emissive: 0x4a1210,
  emissiveIntensity: 0.35,
});

const royalGold = new THREE.MeshStandardMaterial({
  color: 0xf2c56f,
  metalness: 0.86,
  roughness: 0.24,
  emissive: 0x6b4309,
  emissiveIntensity: 0.42,
  envMapIntensity: 1.6,
});
const royalGoldDark = new THREE.MeshStandardMaterial({
  color: 0x9c6b2c,
  metalness: 0.8,
  roughness: 0.34,
  emissive: 0x2a1803,
  emissiveIntensity: 0.3,
  envMapIntensity: 1.3,
});
const royalRed = new THREE.MeshStandardMaterial({
  color: 0x7d1f24,
  metalness: 0.28,
  roughness: 0.42,
  emissive: 0x2c0709,
  emissiveIntensity: 0.36,
  envMapIntensity: 0.9,
});
const royalVelvet = new THREE.MeshStandardMaterial({
  color: 0x173b4d,
  metalness: 0.1,
  roughness: 0.72,
  emissive: 0x071722,
  emissiveIntensity: 0.3,
});
const boxGoldBright = new THREE.MeshStandardMaterial({
  color: 0xffe08f,
  metalness: 0.84,
  roughness: 0.2,
  emissive: 0xa2671a,
  emissiveIntensity: 0.55,
  envMapIntensity: 2.1,
});
const boxGoldMid = new THREE.MeshStandardMaterial({
  color: 0xf4bd55,
  metalness: 0.8,
  roughness: 0.27,
  emissive: 0x86520f,
  emissiveIntensity: 0.5,
  envMapIntensity: 1.9,
});
const boxGoldDeep = new THREE.MeshStandardMaterial({
  color: 0xbe822c,
  metalness: 0.76,
  roughness: 0.35,
  emissive: 0x523008,
  emissiveIntensity: 0.44,
  envMapIntensity: 1.5,
});
const boxRuby = new THREE.MeshStandardMaterial({
  color: 0xc9303a,
  metalness: 0.35,
  roughness: 0.16,
  emissive: 0x5f0d13,
  emissiveIntensity: 0.6,
  envMapIntensity: 1.9,
});
const boxIvory = new THREE.MeshStandardMaterial({
  color: 0xfff1d2,
  metalness: 0.1,
  roughness: 0.28,
  emissive: 0x3c2c12,
  emissiveIntensity: 0.22,
  envMapIntensity: 1.1,
});

export function makeMesh(parent, geometry, material, x = 0, y = 0, z = 0, opts = {}) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  if (opts.rx) mesh.rotation.x = opts.rx;
  if (opts.ry) mesh.rotation.y = opts.ry;
  if (opts.rz) mesh.rotation.z = opts.rz;
  if (opts.scale !== undefined) mesh.scale.setScalar(opts.scale);
  if (opts.stretch) mesh.scale.set(opts.stretch[0], opts.stretch[1], opts.stretch[2]);
  mesh.castShadow = opts.cast !== false;
  mesh.receiveShadow = opts.receive !== false;
  parent.add(mesh);
  return mesh;
}

export function createWishModel(id) {
  const g = new THREE.Group();
  g.name = `model-${id}`;

  if (id === 'star') {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? 0.26 : 0.118;
      const x = Math.cos(a) * rr;
      const y = Math.sin(a) * rr;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.085, bevelEnabled: true, bevelThickness: 0.026, bevelSize: 0.024, bevelSegments: 2, curveSegments: 6 });
    geo.center();
    makeMesh(g, geo, gold, 0, 0, 0, { cast: false, receive: false });
  } else if (id === 'heart') {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.2);
    shape.bezierCurveTo(-0.33, 0.02, -0.23, 0.3, 0, 0.12);
    shape.bezierCurveTo(0.23, 0.3, 0.33, 0.02, 0, -0.2);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.024, bevelSize: 0.022, bevelSegments: 2, curveSegments: 14 });
    geo.center();
    makeMesh(g, geo, heartMat, 0, 0, 0, { cast: false, receive: false });
  } else if (id === 'bell') {
    const profile = [
      [0.002, -0.205], [0.24, -0.205], [0.196, -0.19], [0.182, -0.164], [0.148, -0.136],
      [0.122, -0.072], [0.099, 0.02], [0.082, 0.1], [0.062, 0.16], [0.038, 0.195], [0.018, 0.214],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    const geo = new THREE.LatheGeometry(profile, 24);
    makeMesh(g, geo, bellMat, 0, 0, 0, { cast: false, receive: false });
    makeMesh(g, new THREE.SphereGeometry(0.038, 12, 8), bellMat, 0, -0.236, 0, { cast: false });
    makeMesh(g, new THREE.SphereGeometry(0.032, 10, 8), bellMat, 0, 0.228, 0, { cast: false });
    makeMesh(g, new THREE.TorusGeometry(0.034, 0.012, 8, 16), gold, 0, 0.268, 0, { cast: false });
  } else if (id === 'flame') {
    makeMesh(g, new THREE.CylinderGeometry(0.19, 0.215, 0.056, 18), lanternMetal, 0, -0.2, 0, { cast: false });
    makeMesh(g, new THREE.CylinderGeometry(0.12, 0.15, 0.034, 18), lanternMetal, 0, -0.156, 0, { cast: false });
    makeMesh(g, new THREE.CylinderGeometry(0.1, 0.115, 0.032, 14), lanternMetal, 0, 0.14, 0, { cast: false });
    makeMesh(g, new THREE.CylinderGeometry(0.028, 0.058, 0.062, 12), lanternMetal, 0, 0.185, 0, { cast: false });
    makeMesh(g, new THREE.TorusGeometry(0.028, 0.011, 8, 16), lanternMetal, 0, 0.238, 0, { cast: false });
    const glass = makeMesh(g, new THREE.CylinderGeometry(0.076, 0.08, 0.3, 14, 1, true), lanternGlassMat, 0, -0.026, 0, { cast: false, receive: false });
    glass.renderOrder = 6;
    for (const a of [Math.PI / 4, (Math.PI * 3) / 4, (Math.PI * 5) / 4, (Math.PI * 7) / 4]) {
      makeMesh(g, new THREE.BoxGeometry(0.014, 0.31, 0.014), lanternMetal, Math.cos(a) * 0.074, -0.026, Math.sin(a) * 0.074, { cast: false });
    }
    const flameProfile = [
      [0.002, -0.08], [0.036, -0.055], [0.052, -0.004], [0.04, 0.05], [0.02, 0.092], [0.002, 0.122],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    const flameGeo = new THREE.LatheGeometry(flameProfile, 10);
    const outer = makeMesh(g, flameGeo, flameOuterMat, 0, -0.028, 0, { cast: false, receive: false });
    const inner = makeMesh(g, flameGeo, flameInnerMat, 0, -0.045, 0, { cast: false, receive: false, scale: 0.56 });
    outer.renderOrder = 5;
    inner.renderOrder = 5;
    g.userData.flameOuter = outer;
    g.userData.flameInner = inner;
  } else if (id === 'key') {
    makeMesh(g, new THREE.TorusGeometry(0.074, 0.027, 10, 24), keyMat, 0, 0.136, 0, { cast: false });
    makeMesh(g, new THREE.CylinderGeometry(0.022, 0.022, 0.29, 10), keyMat, 0, -0.073, 0, { cast: false });
    makeMesh(g, new THREE.CylinderGeometry(0.045, 0.045, 0.026, 12), keyMat, 0, 0.052, 0, { cast: false });
    makeMesh(g, new THREE.BoxGeometry(0.078, 0.036, 0.028), keyMat, 0.043, -0.114, 0, { cast: false });
    makeMesh(g, new THREE.BoxGeometry(0.058, 0.032, 0.028), keyMat, 0.033, -0.172, 0, { cast: false });
  } else if (id === 'snowflake') {
    makeMesh(g, new THREE.OctahedronGeometry(0.072, 0), snowCrystalMat, 0, 0, 0, { cast: false, receive: false });
    makeMesh(g, new THREE.TorusGeometry(0.076, 0.01, 6, 24), snowCrystalMat, 0, 0, 0, { cast: false, receive: false });
    for (let k = 0; k < 6; k += 1) {
      const arm = new THREE.Group();
      arm.rotation.z = (k * Math.PI) / 3;
      g.add(arm);
      makeMesh(arm, new THREE.BoxGeometry(0.023, 0.23, 0.023), snowCrystalMat, 0, 0.137, 0, { cast: false, receive: false });
      for (const s of [-1, 1]) {
        makeMesh(arm, new THREE.BoxGeometry(0.018, 0.092, 0.018), snowCrystalMat, s * 0.031, 0.114, 0, { rz: -s * 0.82, cast: false, receive: false });
        makeMesh(arm, new THREE.OctahedronGeometry(0.028, 0), snowCrystalMat, s * 0.04, 0.08, 0, { cast: false, receive: false, scale: 0.9 });
      }
      makeMesh(arm, new THREE.OctahedronGeometry(0.034, 0), snowCrystalMat, 0, 0.266, 0, { cast: false, receive: false });
    }
  } else if (id === 'gift') {
    makeMesh(g, new THREE.BoxGeometry(0.36, 0.27, 0.28), giftWrapMat, 0, -0.01, 0, { cast: false, receive: false });
    makeMesh(g, new THREE.BoxGeometry(0.4, 0.064, 0.315), giftRibbonMat, 0, 0.14, 0, { cast: false, receive: false });
    makeMesh(g, new THREE.BoxGeometry(0.064, 0.276, 0.288), giftRibbonMat, 0, -0.01, 0, { cast: false, receive: false });
    makeMesh(g, new THREE.BoxGeometry(0.366, 0.276, 0.064), giftRibbonMat, 0, -0.01, 0, { cast: false, receive: false });
    for (const s of [-1, 1]) {
      makeMesh(g, new THREE.TorusGeometry(0.064, 0.021, 8, 16), giftRibbonMat, s * 0.066, 0.205, 0, { rz: s * 0.62, cast: false, receive: false, stretch: [1, 0.72, 1] });
    }
    makeMesh(g, new THREE.SphereGeometry(0.036, 10, 8), giftRibbonMat, 0, 0.183, 0.006, { cast: false, receive: false });
  }
  return g;
}

function makeDial() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  let lastMin = '';
  let lastSec = '';
  function draw(minTxt, secTxt) {
    if (minTxt === lastMin && secTxt === lastSec) return;
    lastMin = minTxt;
    lastSec = secTxt;
    const w = c.width;
    const h = c.height;
    const paper = ctx.createLinearGradient(0, 0, 0, h);
    paper.addColorStop(0, '#fffdf4');
    paper.addColorStop(0.5, '#f7eed8');
    paper.addColorStop(1, '#eadbb8');
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#b9883a';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.strokeStyle = 'rgba(96, 60, 20, 0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w / 2, 18);
    ctx.lineTo(w / 2, h - 18);
    ctx.stroke();
    ctx.fillStyle = '#8a5a20';
    ctx.textAlign = 'center';
    ctx.font = '700 24px Georgia, serif';
    ctx.fillText('MIN', w * 0.25, 38);
    ctx.fillText('SEC', w * 0.75, 38);
    const windows = [[w * 0.25, minTxt], [w * 0.75, secTxt]];
    for (const [cx, txt] of windows) {
      ctx.fillStyle = '#fffdf6';
      ctx.strokeStyle = 'rgba(122, 84, 30, 0.55)';
      ctx.lineWidth = 3;
      ctx.fillRect(cx - 96, 50, 192, 92);
      ctx.strokeRect(cx - 96, 50, 192, 92);
      const roller = ctx.createLinearGradient(0, 50, 0, 142);
      roller.addColorStop(0, 'rgba(120, 92, 48, 0.2)');
      roller.addColorStop(0.22, 'rgba(255, 255, 255, 0)');
      roller.addColorStop(0.78, 'rgba(255, 255, 255, 0)');
      roller.addColorStop(1, 'rgba(120, 92, 48, 0.24)');
      ctx.fillStyle = roller;
      ctx.fillRect(cx - 96, 50, 192, 92);
      ctx.fillStyle = '#2a1c10';
      ctx.font = '700 72px Georgia, serif';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, cx, 98);
      ctx.textBaseline = 'alphabetic';
    }
    ctx.fillStyle = '#b9883a';
    for (const x of [w / 2 - 16, w / 2 + 16, 28, w - 28]) {
      ctx.beginPath();
      ctx.moveTo(x, 76);
      ctx.lineTo(x + 7, 84);
      ctx.lineTo(x, 92);
      ctx.lineTo(x - 7, 84);
      ctx.closePath();
      ctx.fill();
    }
    tex.needsUpdate = true;
  }
  draw('00', '00');
  return { texture: tex, draw };
}

export function createBonusModel(kind) {
  const g = new THREE.Group();
  g.name = `bonus-${kind}`;
  if (kind === 'snowglobe') {
    makeMesh(g, new THREE.CylinderGeometry(0.36, 0.42, 0.14, 24), royalGold, 0, -0.44, 0);
    makeMesh(g, new THREE.CylinderGeometry(0.31, 0.36, 0.09, 24), royalGoldDark, 0, -0.33, 0);
    makeMesh(g, new THREE.TorusGeometry(0.34, 0.032, 10, 28), royalGold, 0, -0.275, 0, { rx: Math.PI / 2 });
    makeMesh(g, new THREE.SphereGeometry(0.34, 24, 18), new THREE.MeshPhysicalMaterial({
      color: 0xd8f2ef,
      transparent: true,
      opacity: 0.22,
      roughness: 0.05,
      metalness: 0,
      clearcoat: 1,
      depthWrite: false,
    }), 0, 0.08, 0, { stretch: [1, 1.03, 1], cast: false }).renderOrder = 7;
    makeMesh(g, new THREE.SphereGeometry(0.27, 18, 10), new THREE.MeshStandardMaterial({ color: 0xf6f1e7, roughness: 0.9 }), 0, -0.16, 0, { stretch: [1, 0.32, 1], cast: false });
    const pine = new THREE.MeshStandardMaterial({ color: 0x1e5140, roughness: 0.9 });
    makeMesh(g, new THREE.CylinderGeometry(0.026, 0.032, 0.18, 8), new THREE.MeshStandardMaterial({ color: 0x5b3a24, roughness: 0.9 }), 0.02, -0.03, 0.02, { cast: false });
    makeMesh(g, new THREE.ConeGeometry(0.16, 0.25, 9), pine, 0.02, 0.1, 0.02, { cast: false });
    makeMesh(g, new THREE.ConeGeometry(0.12, 0.2, 9), pine, 0.02, 0.24, 0.02, { cast: false });
    makeMesh(g, new THREE.ConeGeometry(0.08, 0.16, 9), pine, 0.02, 0.36, 0.02, { cast: false });
    makeMesh(g, new THREE.OctahedronGeometry(0.04, 0), royalGold, 0.02, 0.46, 0.02, { cast: false });
    const cabin = new THREE.MeshStandardMaterial({ color: 0xf0e2c8, roughness: 0.8 });
    const roof = new THREE.MeshStandardMaterial({ color: 0x9c2f2a, roughness: 0.72 });
    makeMesh(g, new THREE.BoxGeometry(0.15, 0.11, 0.12), cabin, -0.15, -0.1, 0.04, { cast: false });
    makeMesh(g, new THREE.ConeGeometry(0.13, 0.1, 4), roof, -0.15, -0.005, 0.04, { ry: Math.PI / 4, cast: false });
    makeMesh(g, new THREE.BoxGeometry(0.04, 0.045, 0.012), new THREE.MeshBasicMaterial({ color: 0xffc56c, toneMapped: false }), -0.15, -0.095, 0.103, { cast: false });
    for (let i = 0; i < 16; i += 1) {
      const a = i * 2.399;
      const rr = 0.1 + ((i * 37) % 17) / 90;
      makeMesh(g, new THREE.SphereGeometry(0.011 + (i % 3) * 0.004, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), Math.cos(a) * rr, -0.1 + ((i * 13) % 30) / 85, Math.sin(a) * rr * 0.8, { cast: false });
    }
    makeMesh(g, new THREE.TorusGeometry(0.09, 0.022, 8, 18), royalGold, 0.14, -0.3, 0.1, { rx: 0.4, ry: -0.3 });
  } else if (kind === 'musicbox') {
    const goldB = boxGoldBright;
    const goldM = boxGoldMid;
    const goldD = boxGoldDeep;
    for (const x of [-0.27, 0.27]) {
      for (const z of [-0.16, 0.16]) {
        makeMesh(g, new THREE.SphereGeometry(0.052, 12, 10), goldD, x, -0.356, z, { stretch: [1, 0.82, 1] });
        makeMesh(g, new THREE.TorusGeometry(0.042, 0.011, 8, 14), goldB, x, -0.342, z, { rx: Math.PI / 2, cast: false });
      }
    }
    makeMesh(g, new THREE.BoxGeometry(0.84, 0.06, 0.56), goldB, 0, -0.312, 0);
    makeMesh(g, new THREE.BoxGeometry(0.8, 0.022, 0.52), goldD, 0, -0.286, 0, { cast: false });
    makeMesh(g, new THREE.BoxGeometry(0.76, 0.032, 0.5), goldM, 0, -0.264, 0);
    for (let i = 0; i < 9; i += 1) {
      makeMesh(g, new THREE.SphereGeometry(0.015, 8, 6), goldB, -0.34 + i * 0.085, -0.31, 0.286, { cast: false });
    }
    makeMesh(g, new THREE.BoxGeometry(0.72, 0.3, 0.46), goldM, 0, -0.095, 0);
    makeMesh(g, new THREE.BoxGeometry(0.74, 0.04, 0.48), goldB, 0, 0.074, 0);
    makeMesh(g, new THREE.BoxGeometry(0.7, 0.016, 0.44), goldD, 0, 0.046, 0, { cast: false });
    makeMesh(g, new THREE.BoxGeometry(0.56, 0.024, 0.022), goldB, 0, 0.026, 0.236);
    makeMesh(g, new THREE.BoxGeometry(0.56, 0.024, 0.022), goldB, 0, -0.216, 0.236);
    makeMesh(g, new THREE.BoxGeometry(0.024, 0.218, 0.022), goldB, -0.28, -0.095, 0.236);
    makeMesh(g, new THREE.BoxGeometry(0.024, 0.218, 0.022), goldB, 0.28, -0.095, 0.236);
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        makeMesh(g, new THREE.SphereGeometry(0.024, 10, 8), goldB, sx * 0.295, -0.095 + sy * 0.105, 0.238, { cast: false });
      }
      makeMesh(g, new THREE.CylinderGeometry(0.085, 0.085, 0.016, 20), goldD, sx * 0.364, -0.095, 0, { rz: Math.PI / 2 });
      makeMesh(g, new THREE.TorusGeometry(0.085, 0.016, 8, 22), goldB, sx * 0.372, -0.095, 0, { ry: Math.PI / 2 });
      makeMesh(g, new THREE.OctahedronGeometry(0.046, 0), goldB, sx * 0.38, -0.095, 0, { ry: Math.PI / 2 });
      makeMesh(g, new THREE.CylinderGeometry(0.036, 0.044, 0.038, 14), goldB, sx * 0.312, 0.062, 0.2);
    }
    makeMesh(g, new THREE.SphereGeometry(0.2, 28, 16), goldM, 0, 0.094, 0, { stretch: [1.7, 0.98, 1.13] });
    const ribSpecs = [[-0.275, 0.588], [-0.14, 0.883], [0, 1], [0.14, 0.883], [0.275, 0.588]];
    for (const [xo, k] of ribSpecs) {
      makeMesh(g, new THREE.TorusGeometry(0.2 * k, 0.0145, 8, 22, Math.PI), goldB, xo, 0.072, 0, { ry: Math.PI / 2, stretch: [1, 1, 1.13] });
    }
    makeMesh(g, new THREE.SphereGeometry(0.035, 10, 8), goldD, 0, 0.286, 0, { stretch: [2.2, 0.32, 1.4] });
    makeMesh(g, new THREE.TorusGeometry(0.098, 0.017, 8, 24), goldB, 0, 0.287, 0, { rx: Math.PI / 2 });
    makeMesh(g, new THREE.SphereGeometry(0.044, 14, 10), boxRuby, 0, 0.292, 0, { stretch: [1, 0.62, 1] });
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      makeMesh(g, new THREE.SphereGeometry(0.016, 8, 6), goldB, Math.cos(a) * 0.132, 0.288, Math.sin(a) * 0.132, { cast: false });
    }
    const dial = makeDial();
    makeMesh(g, new THREE.BoxGeometry(0.48, 0.17, 0.02), goldB, 0, -0.1, 0.232);
    makeMesh(g, new THREE.BoxGeometry(0.426, 0.122, 0.022), goldD, 0, -0.1, 0.241);
    makeMesh(g, new THREE.PlaneGeometry(0.4, 0.108), new THREE.MeshBasicMaterial({ map: dial.texture, toneMapped: false }), 0, -0.1, 0.254, { cast: false, receive: false });
    for (const sx of [-1, 1]) {
      makeMesh(g, new THREE.SphereGeometry(0.021, 10, 8), goldB, sx * 0.318, -0.128, 0.238, { stretch: [1.15, 0.9, 0.6], cast: false });
      makeMesh(g, new THREE.BoxGeometry(0.012, 0.09, 0.012), goldB, sx * 0.302, -0.085, 0.238, { cast: false });
      makeMesh(g, new THREE.BoxGeometry(0.03, 0.014, 0.012), goldB, sx * 0.318, -0.042, 0.238, { cast: false });
    }
    for (let i = 0; i < 5; i += 1) {
      makeMesh(g, new THREE.SphereGeometry(0.017, 8, 6), goldB, -0.26 + i * 0.13, 0.074, 0.252, { cast: false });
    }
    const crank = new THREE.Group();
    crank.position.set(0.36, -0.12, 0);
    makeMesh(crank, new THREE.CylinderGeometry(0.062, 0.062, 0.022, 16), goldB, 0.011, 0, 0, { rz: Math.PI / 2 });
    makeMesh(crank, new THREE.TorusGeometry(0.062, 0.013, 8, 18), goldD, 0.024, 0, 0, { ry: Math.PI / 2 });
    makeMesh(crank, new THREE.CylinderGeometry(0.021, 0.021, 0.16, 12), goldB, 0.092, 0, 0, { rz: Math.PI / 2 });
    makeMesh(crank, new THREE.BoxGeometry(0.034, 0.15, 0.034), goldM, 0.175, 0.068, 0);
    makeMesh(crank, new THREE.TorusGeometry(0.036, 0.011, 8, 16), goldB, 0.175, 0.142, 0, { ry: Math.PI / 2 });
    makeMesh(crank, new THREE.CylinderGeometry(0.03, 0.036, 0.125, 14), boxIvory, 0.236, 0.142, 0, { rz: Math.PI / 2 });
    makeMesh(crank, new THREE.CylinderGeometry(0.042, 0.042, 0.018, 14), goldB, 0.172, 0.142, 0, { rz: Math.PI / 2 });
    g.add(crank);
    const crankKnob = new THREE.Group();
    crankKnob.position.set(0.236, 0.142, 0);
    crank.add(crankKnob);
    g.userData.crank = crank;
    g.userData.crankKnob = crankKnob;
    g.userData.setDial = (seconds) => {
      const s = Math.max(0, Math.floor(Number(seconds) || 0));
      const m = Math.min(99, Math.floor(s / 60));
      const r = s % 60;
      dial.draw(String(m).padStart(2, '0'), String(r).padStart(2, '0'));
    };
  }
  return g;
}
