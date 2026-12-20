import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const { KEYS, DEFAULTS } = (() => {

const BLACK = [0, 0, 0];
const OFF = [245, 245, 247];
const WHITE = [255, 255, 255];

const DEFAULTS = {
  rx: 0, ry: 0, rz: 0, px: 0, py: 0, s: 1, cz: 3.9,
  asm: 1, key: 1, env: 1, rim: 1, ka: 0, envRot: 0,
  screen: 1, hue: 0, pp: 0, lift: 0, pvis: 0, spin: 0,
  bg: BLACK, bgFinish: 0, hs: 0,
};

const TAU = Math.PI * 2;

const STACK = { rx: -1.08, ry: 0.3, rz: -0.6, px: 0.32, py: -0.3, cz: 10.2 };

const KEYS = [

  { sec: 'overview', at: 0, ...DEFAULTS, py: 0.1, cz: 4.6, hs: 1 },
  { sec: 'overview', at: 0.4, rx: 0, ry: 0, rz: 0, asm: 1, cz: 4.6, py: 0.1, px: 0, screen: 1, rim: 1, hs: 1 },
  { sec: 'overview', at: 0.62, asm: 0.62, hs: 0 },
  { sec: 'overview', at: 1, ...STACK, asm: 0, screen: 0, rim: 1.2 },

  { sec: 'assembly', at: 0.05, asm: 0, ...STACK },

  { sec: 'assembly', at: 0.175, asm: 0.17 },
  { sec: 'assembly', at: 0.3, asm: 0.34 },
  { sec: 'assembly', at: 0.425, asm: 0.51, cz: STACK.cz - 0.9, py: STACK.py - 0.02 },
  { sec: 'assembly', at: 0.55, asm: 0.68 },
  { sec: 'assembly', at: 0.675, asm: 0.84, screen: 0 },
  { sec: 'assembly', at: 0.74, screen: 0 },
  { sec: 'assembly', at: 0.8, asm: 1, rx: -0.95, ry: 0.3, rz: -0.55, px: 0.3, py: -0.02, cz: 5.0, rim: 1, screen: 1 },
  { sec: 'assembly', at: 0.93, rx: 0.05, ry: Math.PI + 0.45, rz: 0, px: 0, cz: 4.2, screen: 0 },
  { sec: 'assembly', at: 1, ry: Math.PI + 0.55, cz: 4.15 },

  { sec: 'design', at: 0, vh: -0.75, bg: BLACK, key: 1, env: 1 },
  { sec: 'design', at: 0, bg: OFF, key: 1.05, env: 1.35, rx: 0.08, ry: TAU - 0.95, rz: 0.04, px: -0.7, py: 0, cz: 4.6, ka: 0 },
  { sec: 'design', at: 0.2, ry: TAU - 1.2, rx: 0.04, px: -0.66, py: 0, cz: 4.2 },
  { sec: 'design', at: 0.3, ry: TAU - 1.95, rx: 0.05, px: 0.38, py: 0.33, cz: 1.75 },
  { sec: 'design', at: 0.44, ry: TAU - 1.85, rx: 0.02, px: 0.4, py: 0.3, cz: 1.6 },
  { sec: 'design', at: 0.55, ry: Math.PI + 0.32, rx: 0.12, px: -0.36, py: -0.54, cz: 2.15 },
  { sec: 'design', at: 0.68, ry: Math.PI + 0.22, rx: 0.1, px: -0.4, py: -0.56, cz: 1.95, ka: 0 },
  { sec: 'design', at: 0.8, ry: Math.PI - 0.45, rx: -0.1, px: -0.6, py: 0, cz: 4.5, ka: 0.8 },
  { sec: 'design', at: 1, ry: Math.PI - 0.6, rx: -0.12, px: -0.6, cz: 4.4, ka: 2.0, env: 1.35 },

  { sec: 'camera', at: 0, vh: -0.75, bg: OFF },
  { sec: 'camera', at: 0, bg: BLACK, ry: Math.PI + 0.3, rx: 0.08, px: 0.15, py: -0.5, cz: 2.4, key: 1, env: 1, ka: 0.4 },
  { sec: 'camera', at: 0.42, ry: Math.PI + 0.06, rx: 0.02, px: 0.07, py: -0.57, cz: 0.95, ka: 0.2, s: 1 },
  { sec: 'camera', at: 0.62, ry: Math.PI + 0.02, px: 0.045, py: -0.59, cz: 0.6 },
  { sec: 'camera', at: 0.98, s: 1 },
  { sec: 'camera', at: 1, s: 0 },

  { sec: 'display', at: 0, vh: -0.9, s: 0, screen: 0, ry: 0.9, rx: 0, py: 0, px: 0.48, cz: 3.7, ka: 0, envRot: 0, hue: 0 },
  { sec: 'display', at: 0, s: 1, ry: 0.85, rx: 0.02, px: 0.5, py: 0, cz: 4.4, screen: 0, key: 0.55, env: 0.55, bg: BLACK },
  { sec: 'display', at: 0.22, ry: 0.4, screen: 1.6, cz: 4.1 },
  { sec: 'display', at: 0.88, ry: -0.3, hue: 1, envRot: 1.8, cz: 3.8, px: 0.45 },
  { sec: 'display', at: 1, ry: -0.36, screen: 1.6, key: 0.55, env: 0.55 },

  { sec: 'performance', at: 0, vh: -0.7, s: 1, pvis: 0, pp: 0, lift: 0 },
  { sec: 'performance', at: 0, s: 0, pvis: 1, pp: 0, lift: 0, cz: 5.4, key: 1, env: 1, screen: 1 },
  { sec: 'performance', at: 0.55, pp: 1 },
  { sec: 'performance', at: 0.9, lift: 1, cz: 5.0 },
  { sec: 'performance', at: 1, lift: 1 },

  { sec: 'finish', at: 0, vh: -0.7, pvis: 1, s: 0, bgFinish: 0, spin: 0 },
  { sec: 'finish', at: 0, pvis: 0, s: 1, rx: 0.06, ry: 0.55, rz: 0, px: 0, py: -0.15, cz: 5.2, spin: 1, bgFinish: 1, hue: 0, screen: 1, envRot: 0 },
  { sec: 'finish', at: 1, spin: 1, bgFinish: 1, bg: BLACK },

  { sec: 'buy', at: 0, vh: -0.75, bgFinish: 1, bg: WHITE },
  { sec: 'buy', at: 0, bgFinish: 0, bg: WHITE, py: 0.4, cz: 5.6, env: 1.3, key: 1.1, spin: 1 },
  { sec: 'buy', at: 0, vh: 0.25, py: 0.4 },
  { sec: 'buy', at: 0, vh: 1.0, py: 3.2 },
];

return { KEYS, DEFAULTS };
})();

const { FINISHES } = (() => {

const FINISHES = [
  { id: 'burgundy', name: 'Deep Burgundy',    swatch: '#5b2a33', metal: null,      glass: null,      bg: '#140a0d', screen: '#e39aab', light: '#ffeef1' },
  { id: 'natural',  name: 'Natural Titanium', swatch: '#a8a196', metal: '#9e978b', glass: '#b8b1a5', bg: '#14130f', screen: '#dccab0', light: '#fff5e8' },
  { id: 'graphite', name: 'Graphite',         swatch: '#3b3b3e', metal: '#4b4b4f', glass: '#2c2c2f', bg: '#0a0a0b', screen: '#aeb3bd', light: '#eef1ff' },
  { id: 'silver',   name: 'Silver',           swatch: '#dcdcd9', metal: '#d2d3d5', glass: '#e2e2de', bg: '#17181a', screen: '#e2e6ee', light: '#ffffff' },
  { id: 'blue',     name: 'Deep Blue',        swatch: '#2f3a4e', metal: '#3d475b', glass: '#29324a', bg: '#0a0e15', screen: '#98aedb', light: '#e9f0ff' },
];

return { FINISHES };
})();

const { buildInternals } = (() => {

const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function canvasTexture(w, h, draw, { srgb = true, aniso = 8 } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

function roundedPoly(pts, r) {
  const s = new THREE.Shape();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = new THREE.Vector2(...pts[i]);
    const a = new THREE.Vector2(...pts[(i - 1 + n) % n]);
    const b = new THREE.Vector2(...pts[(i + 1) % n]);
    const da = a.clone().sub(p).normalize().multiplyScalar(r);
    const db = b.clone().sub(p).normalize().multiplyScalar(r);
    const p1 = p.clone().add(da), p2 = p.clone().add(db);
    if (i === 0) s.moveTo(p1.x, p1.y); else s.lineTo(p1.x, p1.y);
    s.quadraticCurveTo(p.x, p.y, p2.x, p2.y);
  }
  s.closePath();
  return s;
}
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const hole = (pts, r) => new THREE.Path(roundedPoly(pts, r).getPoints(10));

function plate(shape, depth, z, mat, bevel = true) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: bevel, bevelThickness: depth * 0.2, bevelSize: 0.0025, bevelSegments: 2, curveSegments: 10,
  });
  const m = new THREE.Mesh(g, mat);
  m.position.z = z;
  return m;
}

function sub(o, s, delay) { if (s) { o.userData.sub = s; if (delay != null) o.userData.delay = delay; } return o; }
function rbox(w, h, d, mat, x, y, z, r = Math.min(w, h, d) * 0.3) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.max(0.0005, r)), mat);
  m.position.set(x, y, z);
  return m;
}
function cyl(r0, r1, h, mat, x, y, z, seg = 40) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat);
  m.rotation.x = Math.PI / 2;
  m.position.set(x, y, z);
  return m;
}

function pcbTexture() {
  return canvasTexture(1024, 1024, (g, w, h) => {
    g.fillStyle = '#0b0e11'; g.fillRect(0, 0, w, h);
    const r = rng(11);
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < 320; i++) {
      g.strokeStyle = `rgba(${178 + r() * 40 | 0},${142 + r() * 30 | 0},${82 + r() * 26 | 0},${0.16 + r() * 0.22})`;
      g.lineWidth = 1 + r() * 2.4;
      let x = r() * w, y = r() * h;
      g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < 4; s++) {
        const a = (r() * 8 | 0) * Math.PI / 4, len = 24 + r() * 150;
        x += Math.cos(a) * len; y += Math.sin(a) * len; g.lineTo(x, y);
      }
      g.stroke();
      g.fillStyle = 'rgba(210,178,118,.55)';
      g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill();
    }
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(214,186,128,${0.35 + r() * 0.35})`;
      g.fillRect(r() * w, r() * h, 3 + r() * 9, 3 + r() * 5);
    }

    for (let k = 0; k < 6; k++) {
      const ox = r() * (w - 120), oy = r() * (h - 120);
      g.fillStyle = 'rgba(205,176,120,.5)';
      for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { g.beginPath(); g.arc(ox + i * 9, oy + j * 9, 1.8, 0, 7); g.fill(); }
    }
    g.fillStyle = 'rgba(235,235,235,.32)'; g.font = '13px monospace';
    for (let i = 0; i < 26; i++) g.fillText('CRULJQ'[r() * 6 | 0] + (r() * 900 | 0), r() * w, r() * h);
  });
}

function shieldTexture() {
  return canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#b4b7bb'; g.fillRect(0, 0, w, h);
    const r = rng(17);
    for (let y = 0; y < h; y++) { g.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},255,${r() * 0.05})`; g.fillRect(0, y, w, 1); }
    g.fillStyle = 'rgba(40,42,46,.55)';
    for (let i = 0; i < 18; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(40 + i * 24, 420 + j * 18, 3.2, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(60,62,66,.5)'; g.font = '500 22px "JetBrains Mono", monospace';
    g.fillText('EMI-07  0386', 40, 70);
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  });
}

function packageTexture(title, line) {
  return canvasTexture(512, 512, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, h);
    grd.addColorStop(0, '#26272b'); grd.addColorStop(1, '#141518');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(220,220,224,.82)';
    g.font = '600 62px "Inter Tight", Arial, sans-serif'; g.textAlign = 'center';
    g.fillText(title, w / 2, h / 2 + 8);
    g.font = '500 22px "JetBrains Mono", monospace'; g.fillStyle = 'rgba(200,200,205,.5)';
    line.split('|').forEach((t, i) => g.fillText(t, w / 2, h / 2 + 54 + i * 30));
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(40, 40, 9, 0, 7); g.fill();
  });
}

function connectorTexture() {
  return canvasTexture(256, 128, (g, w, h) => {
    g.fillStyle = '#0e0e10'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#c9a565';
    for (let i = 0; i < 20; i++) { g.fillRect(14 + i * 11.5, 18, 5, 30); g.fillRect(14 + i * 11.5, 80, 5, 30); }
  });
}

function batteryLabel() {
  return canvasTexture(768, 960, (g, w, h) => {
    g.fillStyle = '#1a1b1d'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(230,230,232,.78)';
    g.font = '600 44px "Inter Tight", Arial, sans-serif';
    g.fillText('Li-ion Polymer', 56, 120);
    g.font = '500 26px "JetBrains Mono", monospace'; g.fillStyle = 'rgba(210,210,214,.55)';
    ['4,823 mAh  ·  3.88 V', '18.71 Wh', 'A3527  616-00973'].forEach((t, i) => g.fillText(t, 56, 190 + i * 44));
    g.fillStyle = 'rgba(210,210,214,.16)';
    const r = rng(3);
    for (let i = 0; i < 16; i++) g.fillRect(56, 380 + i * 30, 200 + r() * 420, 10);
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; g.strokeRect(28, 28, w - 56, h - 56);
  });
}

function coilTexture() {
  return canvasTexture(1024, 1024, (g, w, h) => {
    g.fillStyle = '#20140c'; g.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;
    const r = rng(5);
    for (let rad = 206; rad < 510; rad += 5.2) {
      const l = 150 + r() * 40;
      g.strokeStyle = `rgb(${l + 50 | 0},${l - 20 | 0},${l - 85 | 0})`;
      g.lineWidth = 3.6;
      g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.stroke();
    }
  });
}

function brushedTexture(base) {
  return canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const r = rng(23);
    for (let y = 0; y < h; y++) { g.fillStyle = `rgba(255,255,255,${r() * 0.07})`; g.fillRect(0, y, w, 1); }
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
  });
}

function oledTexture() {
  return canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#040406'; g.fillRect(0, 0, w, h);
    const cols = ['rgba(255,60,80,.22)', 'rgba(60,255,120,.18)', 'rgba(70,110,255,.24)'];
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 6) for (let k = 0; k < 3; k++) { g.fillStyle = cols[k]; g.fillRect(x + k * 2, y, 1, 3); }
  });
}

function touchTexture() {
  return canvasTexture(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(200,215,230,.35)'; g.lineWidth = 1;
    for (let i = 0; i <= w; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  });
}

function buildInternals({ isMobile = false } = {}) {
  const shieldMap = shieldTexture();
  const M = {
    pcb: new THREE.MeshStandardMaterial({ map: pcbTexture(), roughness: 0.55, metalness: 0.25 }),
    interposer: new THREE.MeshStandardMaterial({ color: '#16271e', roughness: 0.5, metalness: 0.2 }),
    shield: new THREE.MeshStandardMaterial({ map: shieldMap, metalness: 1, roughness: 0.3 }),
    chip: new THREE.MeshStandardMaterial({ map: packageTexture('A20 PRO', 'APL1V07  339S01882|2639  3NM'), metalness: 0.55, roughness: 0.32 }),
    nand: new THREE.MeshStandardMaterial({ map: packageTexture('NAND', 'SDMQ9  1TB|K5A8'), metalness: 0.3, roughness: 0.45 }),
    pmic: new THREE.MeshStandardMaterial({ map: packageTexture('PMU', '338S01102'), metalness: 0.3, roughness: 0.45 }),
    connector: new THREE.MeshStandardMaterial({ map: connectorTexture(), roughness: 0.5, metalness: 0.4 }),
    substrate: new THREE.MeshStandardMaterial({ color: '#1f3a2c', roughness: 0.6, metalness: 0.1 }),
    steel: new THREE.MeshStandardMaterial({ color: '#9fa2a7', metalness: 0.92, roughness: 0.4 }),
    steelDark: new THREE.MeshStandardMaterial({ color: '#6f7277', metalness: 0.92, roughness: 0.36 }),
    screw: new THREE.MeshStandardMaterial({ color: '#2c2d30', metalness: 0.9, roughness: 0.3 }),
    label: new THREE.MeshStandardMaterial({ map: batteryLabel(), roughness: 0.7, metalness: 0 }),
    adhesive: new THREE.MeshStandardMaterial({ color: '#f2f1ec', roughness: 0.6, transparent: true, opacity: 0.75 }),
    copper: new THREE.MeshStandardMaterial({ map: coilTexture(), color: '#e6a476', metalness: 1, roughness: 0.3, side: THREE.DoubleSide }),
    vapor: new THREE.MeshStandardMaterial({ map: brushedTexture('#c98858'), metalness: 1, roughness: 0.32 }),
    graphite: new THREE.MeshStandardMaterial({ color: '#2a2b2e', roughness: 0.5, metalness: 0.45 }),
    ferrite: new THREE.MeshStandardMaterial({ color: '#0d0d0e', roughness: 0.85, metalness: 0, side: THREE.DoubleSide }),
    magnet: new THREE.MeshStandardMaterial({ color: '#3a3b3e', metalness: 0.8, roughness: 0.45 }),
    alu: new THREE.MeshStandardMaterial({ color: '#8d9095', metalness: 1, roughness: 0.38 }),
    plastic: new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.62, metalness: 0 }),
    flex: new THREE.MeshStandardMaterial({ color: '#3b2a12', roughness: 0.45, metalness: 0.2 }),
    lensGlass: new THREE.MeshPhysicalMaterial({ color: '#050608', metalness: 0, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, iridescence: 0.7, iridescenceIOR: 1.6, side: THREE.DoubleSide }),
    element: new THREE.MeshPhysicalMaterial({ color: '#9fb4c8', metalness: 0, roughness: 0.05, transparent: true, opacity: 0.32, iridescence: 1, iridescenceIOR: 1.7, depthWrite: false }),
    barrel: new THREE.MeshStandardMaterial({ color: '#0f1012', metalness: 0.7, roughness: 0.3 }),
    oled: new THREE.MeshPhysicalMaterial({ map: oledTexture(), color: '#ffffff', roughness: 0.3, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, iridescence: 0.55, iridescenceIOR: 1.5 }),
    touch: new THREE.MeshStandardMaterial({ map: touchTexture(), color: '#cfe0ff', transparent: true, opacity: 0.55, roughness: 0.2, metalness: 0, depthWrite: false, side: THREE.DoubleSide }),
  };
  M.oled.map.repeat.set(6, 12); M.oled.map.wrapS = M.oled.map.wrapT = THREE.RepeatWrapping;
  M.touch.map.repeat.set(3, 6); M.touch.map.wrapS = M.touch.map.wrapT = THREE.RepeatWrapping;

  const out = {};
  const screwHead = (x, y, z, s, delay) => {
    const g = new THREE.Group();
    g.add(cyl(0.011, 0.011, 0.004, M.screw, 0, 0, 0, 20), cyl(0.004, 0.004, 0.0045, M.plastic, 0, 0, -0.0002, 12));
    g.position.set(x, y, z);
    return sub(g, s, delay);
  };
  const scatterCaps = (g, count, area, seed, z) => {
    const caps = new THREE.InstancedMesh(new THREE.BoxGeometry(0.011, 0.006, 0.006), new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.3 }), count);
    const r = rng(seed), d = new THREE.Object3D(), col = new THREE.Color();
    for (let i = 0; i < count; i++) {
      let x, y;
      do { x = area[0] + r() * (area[2] - area[0]); y = area[1] + r() * (area[3] - area[1]); } while (area[4] && area[4](x, y));
      d.position.set(x, y, z); d.rotation.z = r() > 0.5 ? Math.PI / 2 : 0; d.updateMatrix();
      caps.setMatrixAt(i, d.matrix);
      caps.setColorAt(i, col.set(r() > 0.6 ? '#b9a07a' : r() > 0.5 ? '#6b6e73' : '#2a2b2e'));
    }
    g.add(caps);
    return caps;
  };
  const caps = isMobile ? 0.5 : 1;

  {
    const g = new THREE.Group();

    const lower = plate(roundedPoly([[-0.35, 0.18], [0.35, 0.18], [0.35, 0.37], [-0.03, 0.37], [-0.03, 0.78], [-0.35, 0.78]], 0.022), 0.01, 0.032, M.pcb);
    M.pcb.map.repeat.set(1 / 0.7, 1 / 0.6);
    M.pcb.map.offset.set(0.5, -0.18 / 0.6);
    g.add(lower);

    const strip = new THREE.Group();
    strip.add(rbox(0.22, 0.15, 0.008, M.shield, -0.23, 0.275, 0.028, 0.003));
    strip.add(rbox(0.17, 0.15, 0.008, M.shield, 0.1, 0.275, 0.028, 0.003));
    [[0.27, 0.32, 0], [0.27, 0.225, 0], [-0.07, 0.21, Math.PI / 2]].forEach(([x, y, rz]) => {
      const c = rbox(0.07, 0.022, 0.005, M.connector, x, y, 0.0295, 0.001); c.rotation.z = rz; strip.add(c);
    });
    scatterCaps(strip, Math.round(70 * caps), [-0.34, 0.19, 0.34, 0.36], 29, 0.029);
    g.add(sub(strip, [0, 0, -0.05], 0.15));

    const ringShape = roundedPoly(rect(-0.345, 0.395, -0.045, 0.775), 0.02);
    ringShape.holes.push(hole(rect(-0.327, 0.413, -0.063, 0.757), 0.012));
    g.add(sub(plate(ringShape, 0.007, 0.0245, M.interposer, false), [0, 0, -0.09], 0.2));

    const upper = new THREE.Group();
    upper.add(plate(roundedPoly(rect(-0.35, 0.39, -0.04, 0.78), 0.022), 0.008, 0.0165, M.pcb));
    upper.add(rbox(0.12, 0.075, 0.006, M.nand, -0.2, 0.445, 0.0135, 0.002));
    upper.add(rbox(0.055, 0.055, 0.005, M.pmic, -0.1, 0.735, 0.014, 0.002));
    upper.add(rbox(0.07, 0.05, 0.007, M.shield, -0.29, 0.735, 0.013, 0.002));
    scatterCaps(upper, Math.round(50 * caps), [-0.34, 0.4, -0.05, 0.77, (x, y) => Math.abs(x + 0.195) < 0.09 && Math.abs(y - 0.6) < 0.09], 41, 0.0155);
    g.add(sub(upper, [0, 0, -0.18], 0.3));

    [[-0.33, 0.2], [0.33, 0.2], [-0.33, 0.765], [-0.06, 0.765], [0.33, 0.355]].forEach(([x, y]) => g.add(screwHead(x, y, 0.012, [0, 0, -0.32], 0.55)));

    [[-0.27, 0.07], [0.12, 0.07]].forEach(([x, y]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.003), M.flex);
      m.position.set(x, y + 0.05, 0.045); g.add(sub(m, [0, -0.08, 0.04], 0.3));
    });
    out.board = g;
  }

  {
    const g = new THREE.Group();
    g.add(rbox(0.17, 0.17, 0.004, M.substrate, -0.195, 0.6, 0.0145, 0.002));
    const lid = rbox(0.15, 0.15, 0.006, M.chip, -0.195, 0.6, 0.0095, 0.003);
    lid.rotation.y = Math.PI;
    g.add(sub(lid, [0, 0, -0.07], 0.25));
    out.chip = g;
  }

  {
    const g = new THREE.Group();
    const vc = plate(roundedPoly(rect(-0.34, 0.2, 0.32, 0.66), 0.04), 0.0028, 0.0432, M.vapor, false);
    M.vapor.map.repeat.set(1 / 0.66, 1 / 0.46); M.vapor.map.offset.set(0.34 / 0.66, -0.2 / 0.46);
    g.add(vc);
    g.add(sub(plate(roundedPoly(rect(-0.31, -0.66, 0.31, 0.12), 0.05), 0.0012, 0.0412, M.graphite, false), [0, -0.1, -0.06], 0.25));
    out.thermal = g;
  }

  {
    const g = new THREE.Group();
    g.add(rbox(0.66, 0.84, 0.034, M.steel, 0, -0.28, 0.023, 0.014));
    g.add(rbox(0.675, 0.855, 0.003, M.steelDark, 0, -0.28, 0.0235, 0.0015));
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.575), M.label);
    label.position.set(0.02, -0.25, 0.0055);
    label.rotation.y = Math.PI;
    g.add(sub(label, [0, 0, -0.05], 0.3));
    const flex = new THREE.Group();
    flex.add(rbox(0.16, 0.07, 0.003, M.flex, -0.18, 0.165, 0.03, 0.001));
    flex.add(rbox(0.06, 0.022, 0.006, M.connector, -0.18, 0.2, 0.028, 0.001));
    g.add(sub(flex, [0, 0.08, -0.05], 0.35));
    [-0.18, 0.18].forEach((x) => g.add(sub(rbox(0.08, 0.09, 0.0015, M.adhesive, x, -0.7, 0.0405, 0.0005), [0, -0.07, 0.06], 0.4)));
    out.battery = g;
  }

  {
    const g = new THREE.Group();
    const c = new THREE.Vector2(0, -0.16);
    const backing = new THREE.Mesh(new THREE.CircleGeometry(0.285, 96), M.ferrite);
    backing.position.set(c.x, c.y, 0.002);
    g.add(sub(backing, [0, 0, 0.05], 0.2));
    const coil = new THREE.Mesh(new THREE.RingGeometry(0.11, 0.27, 160, 1), M.copper);
    coil.position.set(c.x, c.y, 0.0005);
    g.add(coil);
    const segs = 20;
    const magnets = new THREE.InstancedMesh(new THREE.BoxGeometry(0.084, 0.026, 0.004), M.magnet, segs);
    const d = new THREE.Object3D();
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      d.position.set(c.x + Math.cos(a) * 0.305, c.y + Math.sin(a) * 0.305, 0.0005);
      d.rotation.z = a + Math.PI / 2; d.updateMatrix();
      magnets.setMatrixAt(i, d.matrix);
    }
    const ring = new THREE.Group();
    ring.add(magnets, rbox(0.05, 0.11, 0.004, M.magnet, c.x, c.y - 0.39, 0.0005, 0.001));
    g.add(sub(ring, [0, 0, -0.06], 0.3));
    const nfc = new THREE.Mesh(new THREE.RingGeometry(0.338, 0.346, 128, 1), new THREE.MeshStandardMaterial({ color: '#c58a50', metalness: 1, roughness: 0.35, side: THREE.DoubleSide }));
    nfc.position.set(c.x, c.y, 0.0012);
    g.add(sub(nfc, [0, 0, -0.1], 0.4));
    g.add(sub(rbox(0.04, 0.12, 0.002, M.flex, 0.12, 0.17, 0.003, 0.001), [0, 0.08, 0], 0.4));
    out.coil = g;
  }

  {
    const g = new THREE.Group();
    const spots = [[0.245, 0.675, 0.13], [0.245, 0.48, 0.13], [0.065, 0.58, 0.12]];
    spots.forEach(([x, y, s], i) => {
      g.add(sub(rbox(s + 0.012, s + 0.012, 0.006, M.pcb, x, y, 0.036, 0.002), [0, 0, 0.05], 0.2));
      g.add(rbox(s, s, 0.045, i === 2 ? M.alu : M.steel, x, y, 0.012, 0.01));
      const ois = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.006, 12, 48), M.steelDark);
      ois.position.set(x, y, -0.004);
      g.add(sub(ois, [0, 0, -0.04], 0.25));
      const barrel = cyl(0.046, 0.054, 0.04, M.barrel, x, y, -0.02, 48);
      g.add(sub(barrel, [0, 0, -0.08], 0.3));
      [-0.026, -0.032, -0.037].forEach((z, k) => g.add(sub(cyl(0.036 - k * 0.002, 0.036 - k * 0.002, 0.0016, M.element, x, y, z, 40), [0, 0, -0.11 - k * 0.035], 0.35 + k * 0.08)));
      const glass = new THREE.Mesh(new THREE.CircleGeometry(0.038, 48), M.lensGlass);
      glass.rotation.y = Math.PI; glass.position.set(x, y, -0.0405);
      g.add(sub(glass, [0, 0, -0.24], 0.6));
      const flex = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.003), M.flex);
      flex.position.set(x - s * 0.62, y - 0.02, 0.032); flex.rotation.z = 0.5;
      g.add(flex);
    });
    out.sensors = g;
  }

  {
    const g = new THREE.Group();
    g.add(rbox(0.24, 0.065, 0.007, M.steel, 0, 0.737, 0.048, 0.002));
    const parts = [
      [-0.075, 0.014, 0.012],
      [-0.03, 0.012, 0.01],
      [0.05, 0.016, 0.014],
    ];
    parts.forEach(([x, r, h], i) => {
      const m = new THREE.Group();
      m.add(rbox(r * 2.6, r * 2.6, h, M.plastic, x, 0.737, 0.053, 0.003));
      m.add(cyl(r, r, 0.004, M.barrel, x, 0.737, 0.06, 32));
      const gl = new THREE.Mesh(new THREE.CircleGeometry(r * 0.8, 32), M.lensGlass);
      gl.position.set(x, 0.737, 0.0622);
      m.add(gl);
      g.add(sub(m, [0, 0, 0.05 + i * 0.03], 0.25 + i * 0.1));
    });
    g.add(sub(rbox(0.016, 0.016, 0.006, M.plastic, 0.0, 0.737, 0.054, 0.002), [0, 0, 0.06], 0.35));
    g.add(sub(rbox(0.03, 0.09, 0.002, M.flex, 0.0, 0.67, 0.047, 0.001), [0, -0.06, 0], 0.4));
    out.truedepth = g;
  }

  {
    const g = new THREE.Group();
    const shape = roundedPoly(rect(-0.37, -0.8, 0.37, 0.8), 0.1);
    [rect(-0.26, -0.62, 0.26, -0.14), rect(-0.3, 0.24, -0.06, 0.6), rect(0.06, 0.24, 0.3, 0.6), rect(-0.12, -0.05, 0.12, 0.12), rect(-0.13, 0.685, 0.13, 0.775)]
      .forEach((h) => shape.holes.push(hole(h, 0.03)));
    g.add(plate(shape, 0.006, 0.047, M.alu));

    const lip = roundedPoly(rect(-0.37, -0.8, 0.37, 0.8), 0.1);
    lip.holes.push(hole(rect(-0.355, -0.785, 0.355, 0.785), 0.088));
    g.add(sub(plate(lip, 0.004, 0.043, M.alu, false), [0, 0, -0.04], 0.2));

    [[-0.33, 0.74], [0.33, 0.74], [-0.33, -0.74], [0.33, -0.74], [-0.33, 0], [0.33, 0]].forEach(([x, y]) => {
      g.add(cyl(0.014, 0.014, 0.006, M.alu, x, y, 0.0445, 20));
      const s = screwHead(x, y, 0.0545, [0, 0, 0.12], 0.5);
      s.rotation.y = Math.PI;
      g.add(s);
    });
    out.midframe = g;
  }

  {
    const g = new THREE.Group();
    const s = roundedPoly(rect(-0.362, -0.792, 0.362, 0.792), 0.1);
    s.holes.push(hole(rect(-0.085, 0.71, 0.085, 0.77), 0.03));
    const panel = plate(s, 0.0025, 0.0565, M.oled, false);
    g.add(panel);
    const touch = new THREE.Mesh(new THREE.ShapeGeometry(s, 10), M.touch);
    touch.position.z = 0.0598;
    g.add(sub(touch, [0, 0, 0.09], 0.25));
    const tail = new THREE.Group();
    tail.add(rbox(0.3, 0.05, 0.002, M.flex, 0, -0.81, 0.054, 0.001));
    tail.add(rbox(0.09, 0.02, 0.003, M.plastic, 0, -0.81, 0.052, 0.001));
    g.add(sub(tail, [0, -0.08, -0.03], 0.3));
    out.oled = g;
  }

  {
    const g = new THREE.Group();
    g.add(rbox(0.26, 0.062, 0.03, M.plastic, -0.18, -0.752, 0.025, 0.008));
    g.add(sub(rbox(0.2, 0.04, 0.003, M.shield, -0.18, -0.752, 0.009, 0.001), [0, 0, -0.05], 0.3));
    g.add(rbox(0.25, 0.058, 0.028, M.steel, 0.18, -0.752, 0.025, 0.008));
    g.add(sub(rbox(0.06, 0.03, 0.004, M.connector, 0.25, -0.705, 0.012, 0.001), [0, 0.05, -0.03], 0.35));
    out.acoustics = g;
  }

  {
    const g = new THREE.Group();
    [[0.352, 0.08], [-0.352, -0.28]].forEach(([x, y]) => g.add(sub(rbox(0.012, 0.13, 0.026, M.plastic, x, y, 0.02, 0.003), [Math.sign(x) * -0.1, 0, 0], 0.3)));
    [[0.35, -0.45, 0.4], [-0.35, 0.35, 0.5]].forEach(([x, y, h]) => g.add(sub(rbox(0.003, h, 0.02, M.flex, x, y, 0.02, 0.001), [Math.sign(x) * -0.06, 0, 0], 0.4)));
    out.frame = g;
  }

  return out;
}

return { buildInternals };
})();

const { createParticles } = (() => {

function dieBlocks() {
  const b = [];
  b.push([-1.15, 0.2, 0.55, 0.92, 3], [-0.56, 0.2, 0.55, 0.92, 3]);
  for (let i = 0; i < 4; i++) b.push([-1.15 + i * 0.28, -0.22, 0.25, 0.36, 2]);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) b.push([0.06 + i * 0.37, 0.2 + j * 0.47, 0.33, 0.43, 4]);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) b.push([-1.15 + i * 0.28, -1.15 + j * 0.28, 0.25, 0.24, 5]);
  b.push([0.06, -1.15, 1.08, 0.5, 1]);
  b.push([0.06, -0.58, 1.08, 0.7, 1]);
  return b;
}

function createParticles({ count = 14000, dpr = 1 } = {}) {
  const blocks = dieBlocks();
  const areas = blocks.map((b) => b[2] * b[3]);
  const total = areas.reduce((a, c) => a + c, 0);

  const start = new Float32Array(count * 3);
  const end = new Float32Array(count * 3);
  const rand = new Float32Array(count);
  const layer = new Float32Array(count);
  const step = 0.022;

  for (let i = 0; i < count; i++) {

    let t = Math.random() * total, k = 0;
    while (t > areas[k]) { t -= areas[k]; k++; }
    const [x, y, w, h, L] = blocks[k];
    let px, py;
    if (Math.random() < 0.28) {
      const e = Math.random() * 2 * (w + h);
      if (e < w) { px = x + e; py = y; }
      else if (e < w + h) { px = x + w; py = y + (e - w); }
      else if (e < 2 * w + h) { px = x + (e - w - h); py = y + h; }
      else { px = x; py = y + (e - 2 * w - h); }
    } else {
      px = x + Math.round((Math.random() * w) / step) * step;
      py = y + Math.round((Math.random() * h) / step) * step;
    }
    end.set([px, py, 0], i * 3);
    layer[i] = L;

    const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1), r = 2.2 + Math.random() * 2.4;
    start.set([r * Math.sin(v) * Math.cos(u), r * Math.sin(v) * Math.sin(u) * 0.7, r * Math.cos(v)], i * 3);
    rand[i] = Math.random();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(end, 3));
  geo.setAttribute('aStart', new THREE.BufferAttribute(start, 3));
  geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 1));
  geo.setAttribute('aLayer', new THREE.BufferAttribute(layer, 1));

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uProgress: { value: 0 }, uLift: { value: 0 }, uTime: { value: 0 },
      uSize: { value: 12 * dpr }, uAlpha: { value: 0 },
      uColor: { value: new THREE.Color('#e9e5de') },
    },
    vertexShader: `
      attribute vec3 aStart; attribute float aRand; attribute float aLayer;
      uniform float uProgress, uLift, uTime, uSize, uAlpha;
      varying float vA;
      void main() {
        float t = clamp((uProgress - aRand * 0.4) / 0.6, 0.0, 1.0);
        t = t * t * (3.0 - 2.0 * t);
        vec3 p = mix(aStart, position, t);
        float drift = 1.0 - t;
        p.x += sin(uTime * 0.5 + aRand * 40.0) * 0.09 * drift;
        p.y += cos(uTime * 0.4 + aRand * 31.0) * 0.09 * drift;
        p.z += aLayer * 0.13 * uLift * t;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize / -mv.z;
        vA = uAlpha * (0.3 + 0.7 * t) * (0.55 + 0.45 * fract(aRand * 7.31));
      }`,
    fragmentShader: `
      uniform vec3 uColor; varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        gl_FragColor = vec4(uColor, vA * smoothstep(0.5, 0.2, d));
      }`,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  const group = new THREE.Group();
  group.add(points);
  group.visible = false;
  group.scale.setScalar(0.78);
  group.position.y = -0.22;

  return {
    group,
    update(state, time) {
      mat.uniforms.uProgress.value = state.pp;
      mat.uniforms.uLift.value = state.lift;
      mat.uniforms.uTime.value = time;
      mat.uniforms.uAlpha.value = state.pvis;
      group.visible = state.pvis > 0.005;
      group.rotation.x = -0.2 - 0.6 * Math.min(1, state.pp) - 0.1 * state.lift;
      group.rotation.z = -0.5 * state.lift + Math.sin(time * 0.15) * 0.04;
      group.rotation.y = Math.sin(time * 0.12) * 0.08;
    },
    setDpr(d) { mat.uniforms.uSize.value = 12 * d; },
  };
}

return { createParticles };
})();

const { createStage } = (() => {

const MODEL_SCALE = 10;
const MODEL_OFFSET = new THREE.Vector3(0, -0.815, 0.025);

function partFor(name) {
  if (name.startsWith('Front_')) return 'display';
  if (name.startsWith('Back_Panel') || name.startsWith('Back_Logo')) return 'rear';
  if (/^(Back_Cam|Back_Flash|Back_IR|Back_Mic|Gradient)/.test(name)) return 'lenses';
  if (name.startsWith('Side_Button')) return 'buttons';
  if (/^(USB|Screws)/.test(name)) return 'ports';
  return 'frame';
}

const PART_SPREAD = 1;
const SUB_SPREAD = 0.75;

const PARTS = {
  board:     { off: [0, 0, -0.06], win: [0.00, 0.09], label: 'Stacked logic board' },
  chip:      { off: [0, 0, 0.2],   win: [0.04, 0.13], label: 'A20 Pro chip' },
  thermal:   { off: [0, 0, 0.46],  win: [0.08, 0.17], label: 'Vapor chamber' },
  battery:   { off: [0, 0, -0.5],  win: [0.17, 0.27], label: 'Battery' },
  coil:      { off: [0, 0, -0.84], win: [0.23, 0.34], label: 'MagSafe coil' },
  sensors:   { off: [0, 0, -1.18], win: [0.34, 0.51], label: '48MP camera modules' },
  midframe:  { off: [0, 0, 0.76],  win: [0.51, 0.6],  label: 'Aluminium midframe' },
  acoustics: { off: [0, 0, 1.08],  win: [0.55, 0.66] },
  frame:     { off: [0, 0, 1.08],  win: [0.57, 0.68], label: 'Titanium band' },
  buttons:   { off: [0, 0, 1.08],  win: [0.57, 0.68] },
  ports:     { off: [0, 0, 1.08],  win: [0.57, 0.68] },
  truedepth: { off: [0, 0, 1.4],   win: [0.68, 0.75], label: 'TrueDepth camera' },
  oled:      { off: [0, 0, 1.72],  win: [0.71, 0.79], label: 'OLED + touch layer' },
  display:   { off: [0, 0, 2.05],  win: [0.75, 0.84], label: 'Ceramic Shield 2' },
  rear:      { off: [0, 0, -1.55], win: [0.84, 0.93], label: 'Rear glass' },
  lenses:    { off: [0, 0, -1.86], win: [0.88, 1.00], label: 'Camera plateau' },
};

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;

async function createStage(canvas, { onProgress = () => {}, isMobile = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const dprCap = Math.min(window.devicePixelRatio || 1, isMobile ? 1.75 : 2);
  let dpr = dprCap;
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.02, 80);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  pmrem.dispose();

  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  const rimL = new THREE.DirectionalLight(0xffffff, 3); rimL.position.set(-4.5, 1.8, -3);
  const rimR = new THREE.DirectionalLight(0xffffff, 3); rimR.position.set(4.5, 2.4, -3);
  const fill = new THREE.DirectionalLight(0xffffff, 0.35); fill.position.set(0, -3, 4);
  scene.add(key, rimL, rimR, fill);

  const rig = new THREE.Group();
  const assembly = new THREE.Group();
  rig.add(assembly);
  scene.add(rig);

  const loader = new GLTFLoader();
  const gltf = await loader.loadAsync('assets/model/source/apple_iphone_18_pro_max_burgundy.glb', (e) => {
    if (e.total) onProgress(e.loaded / e.total);
  });

  const holders = {};
  const holderFor = (id) => {
    if (!holders[id]) {
      const h = new THREE.Group();
      h.scale.setScalar(MODEL_SCALE);
      h.position.copy(MODEL_OFFSET);
      holders[id] = h;
    }
    return holders[id];
  };
  [...gltf.scene.children].forEach((o) => holderFor(partFor(o.name)).add(o));

  const finishMats = [];
  let screenMat = null;
  Object.values(holders).forEach((h) => h.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    if (m.name === 'COLOUR_Cherry_Backpanel') { m.transparent = false; m.opacity = 1; m.depthWrite = true; }
    if (m.name === 'COLOUR_Cherry_Screen') screenMat = m;
    else if (m.name.startsWith('COLOUR_') && !finishMats.some((f) => f.mat === m)) {
      const role = /Side_Panel|Aniso|Screws|Border/.test(m.name) ? 'metal' : 'glass';
      finishMats.push({ mat: m, role, base: m.color.clone() });
    }
  }));
  const refLum = {
    metal: lum(finishMats.find((f) => f.mat.name === 'COLOUR_Cherry_Side_Panel')?.base || new THREE.Color(0.12, 0.06, 0.07)),
    glass: lum(finishMats.find((f) => f.mat.name === 'COLOUR_Cherry_Backpanel')?.base || new THREE.Color(0.06, 0.01, 0.016)),
  };
  const targetsFor = (finish) => finishMats.map((f) => {
    if (!finish[f.role]) return f.base.clone();
    const c = new THREE.Color(finish[f.role]);
    const k = Math.min(1.6, lum(f.base) / refLum[f.role]);
    return c.multiplyScalar(k);
  });

  try {
    const tex = await gltf.parser.getDependency('texture', 9);
    const img = tex.image;
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height);
    for (let i = 0; i < d.data.length; i += 4) {
      const l = 0.3 * d.data[i] + 0.59 * d.data[i + 1] + 0.11 * d.data[i + 2];
      const v = Math.min(255, Math.pow(l / 255, 1.9) * 255 * 2.6);
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    }
    g.putImageData(d, 0, 0);
    const gray = new THREE.CanvasTexture(c);
    gray.flipY = false;
    gray.colorSpace = THREE.SRGBColorSpace;
    gray.anisotropy = 8;
    if (screenMat) {
      screenMat.emissiveMap = gray;
      screenMat.emissive = new THREE.Color('#e39aab');
      screenMat.emissiveIntensity = 0;
      screenMat.color.set(0x000000);
      screenMat.roughness = 0.35;
      screenMat.needsUpdate = true;
    }
  } catch (e) { console.warn('screen texture unavailable', e); }

  const internals = buildInternals({ isMobile });
  const contents = {};
  new Set([...Object.keys(holders), ...Object.keys(internals)]).forEach((id) => {
    if (holders[id] && internals[id]) { const g = new THREE.Group(); g.add(holders[id], internals[id]); contents[id] = g; }
    else contents[id] = holders[id] || internals[id];
  });
  const parts = [];
  assembly.updateMatrixWorld(true);
  Object.entries(PARTS).forEach(([id, cfg], i) => {
    const content = contents[id];
    if (!content) return;
    const subs = [];
    content.traverse((o) => {
      if (o.userData.sub) subs.push({ o, base: o.position.clone(), sub: new THREE.Vector3(...o.userData.sub).multiplyScalar(SUB_SPREAD), delay: o.userData.delay ?? 0.35 });
    });
    const pivot = new THREE.Group();
    pivot.add(content);
    assembly.add(pivot);
    pivot.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(content);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    content.position.sub(center);
    pivot.position.copy(center);
    parts.push({
      id, pivot, subs, home: center.clone(), off: new THREE.Vector3(...cfg.off).multiplyScalar(PART_SPREAD),
      rot: cfg.rot || [0, 0, 0], win: cfg.win, seed: i * 1.7, u: 0, label: cfg.label,
      corners: [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sy]) => new THREE.Vector3(sx * size.x / 2, sy * size.y / 2, 0)),
    });
  });

  let particles = null;
  const ensureParticles = () => {
    if (particles) return;
    particles = createParticles({ count: isMobile ? 6000 : 15000, dpr });
    scene.add(particles.group);
  };
  ensureParticles();

  const live = {
    screen: new THREE.Color(FINISHES[0].screen),
    light: new THREE.Color(FINISHES[0].light),
    bg: new THREE.Color(FINISHES[0].bg),
  };
  let finishTween = null;
  function setFinish(id, { instant = false } = {}) {
    const f = FINISHES.find((x) => x.id === id) || FINISHES[0];
    const from = finishMats.map((m) => m.mat.color.clone());
    const to = targetsFor(f);
    const fromLive = { screen: live.screen.clone(), light: live.light.clone(), bg: live.bg.clone() };
    const toLive = { screen: new THREE.Color(f.screen), light: new THREE.Color(f.light), bg: new THREE.Color(f.bg) };
    const p = { t: 0 };
    const apply = () => {
      const t = p.t;
      finishMats.forEach((m, i) => m.mat.color.copy(from[i]).lerp(to[i], t));
      for (const k in live) live[k].copy(fromLive[k]).lerp(toLive[k], t);
      needsRender = true;
    };
    finishTween?.kill();
    if (instant || !window.gsap) { p.t = 1; apply(); return; }
    finishTween = window.gsap.to(p, { t: 1, duration: 1.4, ease: 'power2.inOut', onUpdate: apply });
  }

  const palette = ['#ff9f72', '#5f8dff', '#b08cff'].map((c) => new THREE.Color(c));
  const tmpC = new THREE.Color();
  let needsRender = true;
  let spinAngle = 0;

  function apply(s, intro, time, dt) {
    const aspect = camera.aspect;
    const portrait = aspect < 1;
    const k = portrait ? Math.min(1.8, Math.max(1, 0.82 / aspect)) : 1;

    spinAngle += dt * 0.32 * s.spin;
    rig.rotation.set(s.rx, s.ry + intro.rot + spinAngle * Math.min(1, s.spin), s.rz);

    const viewW = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * s.cz * k * aspect;
    const callout = portrait ? (1 - s.asm) * 0.16 * viewW : 0;

    const hs = (intro.shift || 0) * (s.hs || 0);
    const sx = portrait ? 0 : Math.min(0.82, 0.46 * aspect) * hs;
    const sy = portrait ? 0.3 * hs : -0.04 * hs;
    rig.rotation.y += -0.38 * hs * (portrait ? 0.4 : 1);
    rig.position.set(portrait ? s.px * 0.12 - callout : s.px + sx, s.py + sy + intro.lift + (portrait ? 0.22 * (k - 1) : 0), 0);
    const sc = Math.max(0.0001, s.s);
    rig.scale.setScalar(sc);
    rig.visible = s.s > 0.01;
    camera.position.set(0, 0, (s.cz + (intro.dist || 0) + (portrait ? 1.1 : 0.35) * hs) * k);

    parts.forEach((p) => {
      const raw = clamp01((s.asm - p.win[0]) / (p.win[1] - p.win[0]));
      const u = 1 - easeInOut(raw);
      p.u = u;
      const breathe = 1 + 0.025 * Math.sin(time * 0.8 + p.seed) * u;
      p.pivot.position.copy(p.home).addScaledVector(p.off, u * breathe);
      p.pivot.rotation.set(p.rot[0] * u, p.rot[1] * u, p.rot[2] * u);

      for (const q of p.subs) {
        const su = 1 - easeOut(clamp01((raw - q.delay) / (1 - q.delay)));
        q.o.position.copy(q.base).addScaledVector(q.sub, su * (1 + 0.04 * Math.sin(time * 0.9 + p.seed + q.delay * 9) * su));
      }
    });

    const ka = -0.7 + s.ka;
    key.position.set(Math.sin(ka) * 5, 4, Math.cos(ka) * 5);
    key.intensity = 2.4 * s.key * intro.light;
    key.color.copy(live.light);
    rimL.intensity = rimR.intensity = 3 * s.rim * intro.rim;
    fill.intensity = 0.35 * intro.light;
    scene.environmentIntensity = Math.max(0.02, s.env * intro.light);
    scene.environmentRotation.y = s.envRot;

    if (screenMat) {
      const h = Math.min(0.9999, Math.max(0, s.hue)) * 4;
      const seg = Math.floor(h), f = h - seg;
      const stops = [live.screen, palette[0], palette[1], palette[2], live.screen];
      tmpC.copy(stops[seg]).lerp(stops[seg + 1], f * f * (3 - 2 * f));
      screenMat.emissive.copy(tmpC);
      screenMat.emissiveIntensity = 1.15 * s.screen * intro.screen;
    }

    if (s.pvis > 0.005 || s.pp > 0) ensureParticles();
    particles?.update(s, time);
  }

  function render() { renderer.render(scene, camera); needsRender = false; }

  const tmpV = new THREE.Vector3();
  const labelled = parts.filter((p) => p.label);
  const anchors = labelled.map((p) => ({ id: p.id, label: p.label, layer: -p.off.z, x: 0, y: 0, u: 0 }));
  function labelAnchors() {
    if (!rig.visible) { anchors.forEach((a) => { a.u = 0; }); return anchors; }
    scene.updateMatrixWorld();
    const w = window.innerWidth, h = window.innerHeight;
    labelled.forEach((p, i) => {
      const a = anchors[i];
      a.u = p.u;
      let bx = -Infinity, by = 0;
      for (const c of p.corners) {
        tmpV.copy(c).applyMatrix4(p.pivot.matrixWorld).project(camera);
        const x = (tmpV.x + 1) / 2 * w;
        if (x > bx) { bx = x; by = (1 - tmpV.y) / 2 * h; }
      }
      a.x = bx; a.y = by;
    });
    return anchors;
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    needsRender = true;
  }
  resize();

  let acc = 0, frames = 0, settled = 0;
  function adapt(dt) {
    acc += dt; frames++;
    if (frames < 90) return;
    const avg = (acc / frames) * 1000;
    acc = 0; frames = 0;
    if (avg > 24 && dpr > 1) { dpr = Math.max(1, dpr - 0.25); renderer.setPixelRatio(dpr); particles?.setDpr(dpr); resize(); }
    else if (avg < 13 && dpr < dprCap && settled++ < 3) { dpr = Math.min(dprCap, dpr + 0.25); renderer.setPixelRatio(dpr); particles?.setDpr(dpr); resize(); }
  }

  const textures = new Set();
  scene.traverse((o) => {
    if (!o.material) return;
    (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
      for (const k of ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'alphaMap', 'clearcoatNormalMap']) if (m[k]) textures.add(m[k]);
    });
  });
  textures.forEach((t) => renderer.initTexture(t));
  const pv = particles.group.visible;
  particles.group.visible = true;
  renderer.compile(scene, camera);
  particles.group.visible = pv;

  return {
    apply, render, resize, adapt, setFinish, ensureParticles, labelAnchors,
    get finishBg() { const c = {}; live.bg.getRGB(c, THREE.SRGBColorSpace); return [c.r * 255, c.g * 255, c.b * 255]; },
    get needsRender() { return needsRender; },
  };
}

return { createStage };
})();

const { gsap, ScrollTrigger } = window;
gsap.registerPlugin(ScrollTrigger);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;

const lenis = (!reduceMotion && window.Lenis)
  ? new window.Lenis({ lerp: 0.075, wheelMultiplier: 0.85, touchMultiplier: 1.3, smoothWheel: true })
  : null;
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  lenis.stop();
}
gsap.ticker.lagSmoothing(0);

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const target = document.querySelector(a.getAttribute('href'));
  if (!target) return;
  e.preventDefault();
  if (lenis) lenis.scrollTo(target, { duration: 2.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
});

const PROPS = Object.keys(DEFAULTS);
let tracks = {};

function buildTracks() {
  const vh = window.innerHeight;
  const secs = {};
  tracks = Object.fromEntries(PROPS.map((p) => [p, []]));
  KEYS.forEach((k, order) => {
    if (!secs[k.sec]) {
      const el = document.getElementById(k.sec);
      const top = el.getBoundingClientRect().top + window.scrollY;
      secs[k.sec] = { top, range: Math.max(1, el.offsetHeight - vh) };
    }
    const s = secs[k.sec];
    const y = s.top + k.at * s.range + (k.vh || 0) * vh;
    PROPS.forEach((p) => { if (p in k) tracks[p].push({ y, v: k[p], order }); });
  });
  PROPS.forEach((p) => tracks[p].sort((a, b) => a.y - b.y || a.order - b.order));
}

const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

const LINEAR = new Set(['asm', 'pp', 'hue']);

function sample(track, y, linear) {
  if (!track.length) return undefined;
  if (y <= track[0].y) return track[0].v;
  for (let i = 0; i < track.length - 1; i++) {
    const a = track[i], b = track[i + 1];
    if (y >= a.y && y < b.y) {
      const f = b.y === a.y ? 1 : (y - a.y) / (b.y - a.y);
      const t = linear ? f : smooth(f);
      return Array.isArray(a.v) ? a.v.map((v, j) => lerp(v, b.v[j], t)) : lerp(a.v, b.v, t);
    }
  }
  return track[track.length - 1].v;
}

const target = structuredClone(DEFAULTS);
const cur = structuredClone(DEFAULTS);
let primed = false;

function updateTarget() {
  const y = window.scrollY;
  PROPS.forEach((p) => { const v = sample(tracks[p], y, LINEAR.has(p)); if (v !== undefined) target[p] = v; });
}

function damp(dt) {

  const k = reduceMotion ? 1 : 1 - Math.exp(-dt * (lenis ? 9 : 6.5));
  let moved = 0;
  PROPS.forEach((p) => {
    if (Array.isArray(target[p])) {
      cur[p] = cur[p].map((v, i) => { const n = primed ? lerp(v, target[p][i], k) : target[p][i]; moved += Math.abs(n - v) / 255; return n; });
    } else {
      const n = primed ? lerp(cur[p], target[p], k) : target[p];
      moved += Math.abs(n - cur[p]);
      cur[p] = n;
    }
  });
  primed = true;
  return moved;
}

function revealLines(el, { delay = 0 } = {}) {
  const lines = $$('.ln-i', el);
  gsap.set(lines, { yPercent: 108 });
  const tween = gsap.to(lines, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.09, delay, paused: true });
  ScrollTrigger.create({
    trigger: el, start: 'top 82%',
    onEnter: () => tween.play(), onLeaveBack: () => tween.reverse(),
  });
}

function steps(sectionId, attr, windows, onProgress) {
  const sec = document.getElementById(sectionId);
  const els = windows.map((_, i) => sec.querySelector(`[data-${attr}="${i}"]`));
  const update = (p) => {
    els.forEach((el, i) => {
      if (!el) return;
      const [a, b] = windows[i];
      const on = p > a && (p < b || (b >= 1 && p <= 1)) && p > 0.001;
      el.classList.toggle('is-active', on);
      el.classList.toggle('is-past', !on && p >= b);
    });
    onProgress?.(p);
  };
  ScrollTrigger.create({
    trigger: sec, start: 'top top', end: 'bottom bottom',
    onUpdate: (s) => update(s.progress),
    onLeaveBack: () => update(0),
    onLeave: () => update(1),
  });
}

function setupDom() {

  const titleLines = $$('.hero__title .ln-i');
  heroReveal = gsap.timeline({ paused: true, onUpdate: () => { heroShifting = true; }, onComplete: () => { heroShifting = false; }, onReverseComplete: () => { heroShifting = false; } })
    .to('.hero__hint', { autoAlpha: 0, duration: 0.4, ease: 'power2.out' }, 0)
    .to(intro, { shift: 1, duration: 1.6, ease: 'power3.inOut' }, 0)
    .fromTo('.hero__eyebrow', { opacity: 0 }, { opacity: 1, duration: 1, ease: 'power2.out' }, 0)
    .fromTo(titleLines, { yPercent: 108, y: 0 }, { yPercent: 0, duration: 1.5, ease: 'expo.out', stagger: 0.14 }, 0.15)
    .fromTo(['.hero__meta', '.nav'], { opacity: 0 }, { opacity: 1, duration: 1.1, ease: 'power2.out', stagger: 0.12 }, 0.6);
  ScrollTrigger.create({
    trigger: '#overview', start: 'top+=12 top',
    onEnter: () => heroReveal.timeScale(1).play(),
    onLeaveBack: () => heroReveal.timeScale(1.8).reverse(),
  });
  gsap.timeline({ scrollTrigger: { trigger: '#overview', start: 'top top', end: 'bottom bottom', scrub: 0.6 } })
    .to('.hero__ui', { autoAlpha: 0, y: -60, ease: 'none', duration: 0.12 }, 0.36)
    .to('.hero__bg', { autoAlpha: 0, scale: 1.06, ease: 'none', duration: 0.4 }, 0.55)
    .to({}, { duration: 0.05 }, 0.95);

  gsap.timeline({ scrollTrigger: { trigger: '#assembly', start: 'top top', end: 'bottom bottom', scrub: 0.4 } })
    .fromTo(['.asm__head', '.asm__counter', '.asm__phases'], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04, ease: 'none' }, 0.01)
    .to(['.asm__head', '.asm__counter', '.asm__phases'], { autoAlpha: 0, duration: 0.05, ease: 'none' }, 0.88)
    .to({}, { duration: 0.07 }, 0.93);
  const head = $('.asm__head');
  gsap.set($$('.ln-i', head), { yPercent: 108 });
  const headIn = gsap.to($$('.ln-i', head), { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.09, paused: true });
  ScrollTrigger.create({ trigger: '#assembly', start: 'top 20%', onEnter: () => headIn.play(), onLeaveBack: () => headIn.reverse() });

  steps('design', 'design', [[0.005, 0.22], [0.06, 0.22], [0.27, 0.47], [0.51, 0.71], [0.75, 1]]);
  steps('display', 'display', [[0.005, 0.3], [0.34, 0.63], [0.67, 1]]);
  steps('performance', 'perf', [[0.005, 0.55], [0.5, 1]]);

  revealLines($('.camera__intro'));
  gsap.timeline({ scrollTrigger: { trigger: '#camera', start: 'top top', end: 'bottom bottom', scrub: 0.5 } })
    .to('.camera__intro', { autoAlpha: 0, y: -40, duration: 0.1, ease: 'none' }, 0.48)
    .fromTo('#lensReveal', { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: 0.38, ease: 'power2.in' }, 0.56)
    .fromTo('#lensReveal img', { scale: 1.3 }, { scale: 1, duration: 0.42, ease: 'power2.out' }, 0.56)
    .fromTo('.photo-cap', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, 0.92)
    .to({}, { duration: 0.03 }, 0.97);

  const scale = $$('#zoomScale li');
  const stops = [0, 0.3, 0.58, 0.84];
  revealLines($('.zoom__copy'));
  gsap.timeline({
    scrollTrigger: {
      trigger: '#zoom', start: 'top top', end: 'bottom bottom', scrub: 0.6,
      onUpdate: (s) => {
        let idx = 0; stops.forEach((v, i) => { if (s.progress >= v) idx = i; });
        scale.forEach((li, i) => li.classList.toggle('is-active', i === idx));
      },
    },
  }).fromTo('#zoomImg', { scale: 1 }, { scale: 3.4, ease: 'power1.inOut', duration: 1 });

  $$('[data-reveal]').forEach((el) => { if (!el.closest('.camera__intro')) revealLines(el); });
  setupCompare();
  gsap.fromTo('#compareStage .compare__img', { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: '#compareStage', start: 'top bottom', end: 'bottom top', scrub: true } });

  const nameIn = gsap.fromTo('#finishName', { yPercent: 108 }, { yPercent: 0, duration: 1.2, ease: 'expo.out', paused: true });
  ScrollTrigger.create({ trigger: '#finish', start: 'top 30%', onEnter: () => nameIn.play(), onLeaveBack: () => nameIn.reverse() });
  gsap.fromTo('.finish__picker', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '#finish', start: 'top 20%', toggleActions: 'play none none reverse' } });

  $$('.purchase, .specs__grid > div, .credits__grid > div').forEach((el, i) => {
    gsap.fromTo(el, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'expo.out', delay: (i % 4) * 0.06, scrollTrigger: { trigger: el.closest('.credits__grid') || el, start: 'top 88%', toggleActions: 'play none none reverse' } });
  });

  const base = 1199;
  $('#storage').addEventListener('change', (e) => {
    const p = base + Number(e.target.value);
    const el = $('#price');
    gsap.to(el, { autoAlpha: 0, y: -8, duration: 0.2, onComplete: () => {
      el.textContent = `$${p.toLocaleString('en-US')}`;
      $('#monthly').textContent = `$${(p / 24).toFixed(2)}`;
      gsap.fromTo(el, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'expo.out' });
    } });
  });
}

function setupCompare() {
  const stage = $('#compareStage'), hi = $('#compareHi'), handle = $('#compareHandle');
  const state = { v: 50 };
  const set = (v) => {
    state.v = Math.max(0, Math.min(100, v));
    hi.style.clipPath = `inset(0 0 0 ${state.v}%)`;
    handle.style.left = `${state.v}%`;
    handle.setAttribute('aria-valuenow', Math.round(state.v));
  };
  let drag = false;
  const fromEvent = (e) => { const r = stage.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
  stage.addEventListener('pointerdown', (e) => { drag = true; stage.setPointerCapture(e.pointerId); fromEvent(e); });
  stage.addEventListener('pointermove', (e) => { if (drag) fromEvent(e); });
  stage.addEventListener('pointerup', () => { drag = false; });
  stage.addEventListener('pointercancel', () => { drag = false; });
  handle.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { set(state.v - 5); e.preventDefault(); }
    if (e.key === 'ArrowRight') { set(state.v + 5); e.preventDefault(); }
  });
  set(50);
  ScrollTrigger.create({
    trigger: stage, start: 'top 65%', once: true,
    onEnter: () => gsap.timeline().to(state, { v: 30, duration: 0.9, ease: 'power2.inOut', onUpdate: () => set(state.v) })
      .to(state, { v: 50, duration: 1.1, ease: 'power2.inOut', onUpdate: () => set(state.v) }),
  });
}

let stage = null;
let heroReveal = null;
function setupFinishes() {
  const pickers = [$('#finishPicker'), $('#finishPicker2')];
  pickers.forEach((p) => {
    FINISHES.forEach((f, i) => {
      const b = document.createElement('button');
      b.className = 'swatch'; b.type = 'button';
      b.style.setProperty('--c', f.swatch);
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', i === 0 ? 'true' : 'false');
      b.dataset.finish = f.id;
      b.innerHTML = `<span class="sr">${f.name}</span>`;
      b.addEventListener('click', () => select(f.id));
      p.appendChild(b);
    });
  });
  let current = FINISHES[0].id;
  function select(id) {
    if (id === current) return;
    current = id;
    const f = FINISHES.find((x) => x.id === id);
    $$('.swatch').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.finish === id)));
    stage?.setFinish(id);
    $('#finishLabel').textContent = f.name;
    const name = $('#finishName');
    gsap.timeline()
      .to(name, { yPercent: -108, duration: 0.45, ease: 'power3.in' })
      .add(() => { name.textContent = f.name; })
      .fromTo(name, { yPercent: 108 }, { yPercent: 0, duration: 0.9, ease: 'expo.out' });
  }
}

const intro = { light: 1, rim: 1, rot: 0, screen: 1, lift: 0, dist: 0, shift: 0 };
let introRunning = false;
let heroShifting = false;
const asmUi = { phases: $$('.asm__phase'), count: $('#asmCount'), fill: $('#asmFill'), last: -2 };
const PHASE_EDGES = [0, 0.17, 0.34, 0.51, 0.68, 0.84, 1.0001];
let lastBg = '';
let time = 0;

function frame(_t, deltaMs) {
  const dt = Math.min(0.05, (deltaMs || 16.7) / 1000);
  time += dt;

  updateTarget();
  const moved = damp(dt);

  const fb = stage ? stage.finishBg : [0, 0, 0];
  const bg = cur.bg.map((v, i) => Math.round(lerp(v, fb[i], cur.bgFinish)));
  const css = `rgb(${bg[0]},${bg[1]},${bg[2]})`;
  if (css !== lastBg) { document.body.style.backgroundColor = css; lastBg = css; }

  let idx = -1;
  if (cur.asm > 0.004) for (let i = 0; i < 6; i++) if (cur.asm >= PHASE_EDGES[i]) idx = i;
  if (idx !== asmUi.last) {
    asmUi.phases.forEach((li, i) => { li.classList.toggle('is-active', i === idx); li.classList.toggle('is-done', i < idx); });
    asmUi.count.textContent = String(idx + 1).padStart(2, '0');
    asmUi.last = idx;
  }
  asmUi.fill.style.transform = `scaleX(${cur.asm.toFixed(4)})`;

  if (stage) {
    stage.apply(cur, intro, time, dt);
    const busy = moved > 1e-5 || introRunning || heroShifting || cur.spin > 0.001 || cur.pvis > 0.005 || (cur.asm < 0.999 && cur.s > 0.01) || stage.needsRender;
    if (busy) { stage.render(); stage.adapt(dt); updateLabels(); }
  }
}

const labelRoot = $('#plabels');
let labelEls = null;
function updateLabels() {
  const anchors = stage.labelAnchors();
  if (!labelEls) {
    labelEls = anchors.map((a) => {
      const el = document.createElement('div');
      el.className = 'plabel';
      el.innerHTML = `<span class="plabel__dot"></span><span class="plabel__line"></span><span class="plabel__txt">${a.label}</span>`;
      labelRoot.appendChild(el);
      return { el, line: el.children[1], txt: el.children[2], o: -1 };
    });
  }
  const vw = window.innerWidth;
  const mobile = vw < 760;

  let maxX = -Infinity;
  anchors.forEach((a) => { if (a.u > 0.05) maxX = Math.max(maxX, a.x); });
  const col = Math.min(maxX + (mobile ? 18 : 56), vw - (mobile ? 122 : 210));

  const gap = mobile ? 15 : 20;
  const rows = anchors.map((a, i) => ({ i, y: a.y, o: Math.min(1, Math.max(0, (a.u - 0.25) / 0.5)) * Math.min(1, cur.s) }))
    .filter((r) => r.o >= 0.002).sort((p, q) => anchors[p.i].layer - anchors[q.i].layer);
  for (let k = 1; k < rows.length; k++) rows[k].y = Math.max(rows[k].y, rows[k - 1].y + gap);

  if (rows.length) {
    const shift = (rows.reduce((s, r) => s + r.y - anchors[r.i].y, 0) / rows.length);
    rows.forEach((r) => { r.y -= shift; });
  }
  const shown = new Set(rows.map((r) => r.i));
  labelEls.forEach((L, i) => { if (!shown.has(i) && L.o !== 0) { L.el.style.opacity = 0; L.o = 0; } });
  rows.forEach(({ i, y, o }) => {
    const a = anchors[i], L = labelEls[i];
    const dx = Math.max(8, col - a.x), dy = y - a.y;
    L.el.style.opacity = o.toFixed(3);
    L.el.style.transform = `translate3d(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px, 0)`;
    L.line.style.width = `${Math.hypot(dx, dy).toFixed(1)}px`;
    L.line.style.transform = `rotate(${Math.atan2(dy, dx).toFixed(4)}rad)`;
    L.txt.style.transform = `translate3d(${(dx + 10).toFixed(1)}px, ${(dy - 0.5).toFixed(1)}px, 0)`;
    L.o = o;
  });
}

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch { return false; }
}

function setProgress(p) {
  $('#loaderBar').style.transform = `scaleX(${p})`;
  $('#loaderPct').textContent = Math.round(p * 100);
}

function playIntro() {
  document.documentElement.classList.remove('is-loading');
  lenis?.start();
  $('#loader').classList.add('is-done');
  if (reduceMotion || !stage) {
    Object.assign(intro, { light: 1, rim: 1, rot: 0, screen: 1, lift: 0, dist: 0, shift: 1 });
    gsap.set('.hero__bg img', { opacity: 1, scale: 1 });
    if (!stage) heroReveal.progress(1);
    return;
  }

  Object.assign(intro, INTRO_START);
  introRunning = true;
  gsap.timeline({ onComplete: () => { introRunning = false; } })
    .fromTo('.hero__bg img', { scale: 1.32 }, { opacity: 1, scale: 1, duration: 4.6, ease: 'power3.out' }, 0.2)
    .to(intro, { lift: 0, duration: 2.6, ease: 'expo.out' }, 0)
    .to(intro, { dist: 0, duration: 3.4, ease: 'power4.out' }, 0)
    .to(intro, { rot: 0, duration: 3.6, ease: 'expo.out' }, 0)
    .to(intro, { rim: 2.6, duration: 0.9, ease: 'power2.out' }, 0.5)
    .to(intro, { rim: 1, duration: 1.6, ease: 'power2.inOut' }, 1.4)
    .to(intro, { light: 1, duration: 2.0, ease: 'power2.inOut' }, 0.9)
    .to(intro, { screen: 1.35, duration: 0.5, ease: 'power2.out' }, 2.5)
    .to(intro, { screen: 1, duration: 1.2, ease: 'power2.inOut' }, 3.0)
    .to('.hero__hint', { opacity: () => (window.scrollY < 12 ? 1 : 0), duration: 1.2, ease: 'power2.out' }, 3.8);
}
const INTRO_START = { light: 0.1, rim: 0, rot: -(Math.PI * 3 + 0.4), screen: 0, lift: -1.6, dist: 9, shift: 0 };

async function boot() {
  setupFinishes();
  setupDom();
  buildTracks();
  ScrollTrigger.addEventListener('refresh', buildTracks);
  window.addEventListener('resize', () => stage?.resize());

  if (!hasWebGL()) return fallback();

  try {
        stage = await createStage($('#stage'), { onProgress: (p) => setProgress(p * 0.92), isMobile });
    setProgress(1);
  } catch (err) {
    console.error(err);
    return fallback();
  }

  await document.fonts?.ready;
  ScrollTrigger.refresh();
  updateTarget(); damp(0);
  stage.apply(cur, INTRO_START, 0, 0);
  stage.render();
  gsap.ticker.add(frame);
  setTimeout(playIntro, 250);
}

function fallback() {
  document.documentElement.classList.add('no-webgl');
  $('#nogl').hidden = false;
  stage = null;
  ScrollTrigger.refresh();
  gsap.ticker.add(frame);
  playIntro();
}

boot();
