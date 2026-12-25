import * as THREE from 'three';
import { createWorld, gloss, INK } from './base.js';
import { tempo } from '../tempo.js';
import { piano } from '../audio.js';

// Le logo A Tempo en volume. Coordonnées relevées sur le logo, 1 unité = 100 px, sol à y = 0.
const R = 0.125;
const up = new THREE.Vector3(0, 1, 0);

function stroke(parent, material, [x1, y1], [x2, y2], z = 0, r = R) {
  const a = new THREE.Vector3(x1, y1, z);
  const d = new THREE.Vector3(x2, y2, z).sub(a);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, d.length(), 12, 28), material);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(up, d.normalize());
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

function arc(parent, material, x, y, radius, from, sweep) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(radius, R, 24, 64, sweep), material);
  m.position.set(x, y, 0);
  m.rotation.z = from;
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
}

const B = R; // ligne de base (centre du trait)
const T = 1.115; // haut des lettres (centre du trait)
const LETTERS = [
  { width: 1.05, note: 60, draw: (g, m) => { stroke(g, m, [0.125, T], [0.925, T]); stroke(g, m, [0.525, T], [0.525, B]); } },
  { width: 0.87, note: 62, draw: (g, m) => {
    stroke(g, m, [0.125, B], [0.125, T]);
    stroke(g, m, [0.125, T], [0.745, T]);
    stroke(g, m, [0.125, 0.62], [0.66, 0.62]);
    stroke(g, m, [0.125, B], [0.745, B]);
  } },
  { width: 1.27, note: 64, draw: (g, m) => {
    stroke(g, m, [0.125, B], [0.125, T]);
    stroke(g, m, [0.125, T], [0.635, 0.3]);
    stroke(g, m, [0.635, 0.3], [1.145, T]);
    stroke(g, m, [1.145, T], [1.145, B]);
  } },
  { width: 0.95, note: 67, draw: (g, m) => {
    stroke(g, m, [0.125, B], [0.125, T]);
    stroke(g, m, [0.125, T], [0.52, T]);
    stroke(g, m, [0.125, 0.505], [0.52, 0.505]);
    arc(g, m, 0.52, 0.81, 0.305, -Math.PI / 2, Math.PI);
  } },
  { width: 1.24, note: 69, draw: (g, m) => arc(g, m, 0.62, 0.62, 0.495, 0, Math.PI * 2) },
];
const GAP = 0.18;
const WORD = LETTERS.reduce((w, l) => w + l.width + GAP, -GAP);

export function createHero(canvas, still) {
  const world = createWorld(canvas, { fov: 24 });
  const { scene, camera } = world;
  const ink = gloss(INK);
  const white = gloss(0xffffff, { roughness: 0.28 });

  // Le A : un métronome, dont la barre du logo est le balancier.
  const A = new THREE.Group();
  stroke(A, ink, [-0.51, B], [0, T]);
  stroke(A, ink, [0, T], [0.51, B]);
  stroke(A, ink, [-0.51, B], [-0.04, B]);
  const arm = new THREE.Group();
  arm.position.set(-0.04, B, 0.27);
  const REST = -Math.atan2(0.45, 0.85);
  stroke(arm, white, [0, 0], [0, 0.96]);
  const weight = new THREE.Mesh(new THREE.TorusGeometry(R + 0.045, 0.055, 20, 48), ink);
  weight.rotation.x = Math.PI / 2;
  weight.scale.z = 1.7;
  weight.castShadow = true;
  arm.add(weight);
  A.add(arm);
  A.userData = { hit: true, note: 48, y: 0, v: 0 };
  scene.add(A);

  const word = new THREE.Group();
  let x = 0;
  const letters = LETTERS.map((l) => {
    const g = new THREE.Group();
    l.draw(g, ink);
    g.position.x = x;
    g.userData = { hit: true, note: l.note, y: 0, v: 0 };
    x += l.width + GAP;
    word.add(g);
    return g;
  });
  scene.add(word);
  const root = new THREE.Group();
  root.add(A, word);
  scene.add(root);

  const target = new THREE.Vector3();
  let distance = 20;
  const foot = canvas.parentElement.querySelector('.hero-foot');
  world.onResize = () => {
    // Zone libre entre la barre du haut et le texte.
    const top = 84;
    const free = Math.max(120, foot.offsetTop - top - 14);
    const portrait = world.width / world.height < 1;
    let w = WORD;
    let h;
    if (portrait) {
      const s = world.width / free > 1.4 ? 2.2 : 3;
      A.scale.setScalar(s);
      A.position.set(0, 1.62, -0.3);
      word.position.set(-WORD / 2, 0, 0.25);
      h = 1.62 + s * 1.24;
    } else {
      A.scale.setScalar(2.1);
      const aw = 1.27 * 2.1;
      w = aw + 0.12 + WORD;
      A.position.set(-w / 2 + aw / 2, 0, 0);
      word.position.set(-w / 2 + aw + 0.12, 0, 0.15);
      h = 2.65;
    }
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const spanH = (free / world.height) * (portrait ? 0.94 : 0.84);
    distance = Math.max(w / 0.88 / (2 * tan * camera.aspect), h / spanH / (2 * tan)) + 0.6;
    const at = (top + free / 2) / world.height;
    target.set(0, h / 2 - (0.5 - at) * 2 * tan * distance, 0);
  };
  document.fonts?.ready.then(() => world.onResize());

  let px = 0;
  let py = 0;
  function place() {
    camera.position.set(target.x + px * 1.6, target.y + distance * 0.13 - py * 0.6, distance);
    camera.lookAt(target);
    return camera;
  }
  function pose() {
    const swing = still ? 0 : Math.sin(tempo.phase * Math.PI) * 0.3;
    arm.rotation.z = REST + swing + (still ? 0 : 0.08);
    // Comme sur un vrai métronome : plus le poids est haut, plus c'est lent.
    const y = 0.86 - ((tempo.bpm - 40) / 168) * 0.6;
    weight.position.y += (y - weight.position.y) * 0.15;
  }
  weight.position.y = 0.6;

  const hop = (g, v = 3.2) => { g.userData.v = v; };
  canvas.addEventListener('click', (e) => {
    const g = world.pick(e, root);
    if (!g) return;
    hop(g);
    piano(g.userData.note);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') canvas.style.cursor = world.pick(e, root) ? 'pointer' : '';
  });

  world.beat = (n) => { if (n % 8 < 5) hop(letters[n % 8], 1.25); };
  world.update = (dt) => {
    px += (world.pointer.x - px) * 0.05;
    py += (world.pointer.y - py) * 0.05;
    for (const g of [A, ...letters]) {
      const u = g.userData;
      u.v -= 14 * dt;
      u.y = Math.max(0, u.y + u.v * dt);
      if (!u.y) u.v = Math.max(0, u.v);
    }
    letters.forEach((g) => { g.position.y = g.userData.y; });
    A.rotation.x = -A.userData.y * 0.25;
    pose();
    world.renderer.render(scene, place());
  };
  pose();
  world.start();
  return world;
}
