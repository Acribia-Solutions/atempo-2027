import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { gloss, metal, mesh } from './base.js';
import { accordeon } from '../audio.js';

const FOLDS = 15;
const H = 2.5;
const D = 1.05;
const CHORDS = [[48, 60, 64, 67], [53, 60, 65, 69], [55, 59, 62, 67], [57, 60, 64, 69]];

/** Accordéon piano, vu de face : clavier à gauche, basses à droite. */
export function createAccordeon() {
  const root = new THREE.Group();
  const black = gloss(0x1d1e20);
  const red = new THREE.MeshStandardMaterial({ color: 0xd42a22, roughness: 0.55, side: THREE.DoubleSide, flatShading: true });
  const ivory = gloss(0xfdfaf0, { roughness: 0.22 });
  const chrome = metal();

  // Côté main droite
  const treble = new THREE.Group();
  mesh(new RoundedBoxGeometry(0.85, H + 0.2, D + 0.12, 5, 0.12), black, -0.425, 0, 0, treble);
  for (let i = 0; i < 9; i++) {
    mesh(new THREE.CapsuleGeometry(0.028, 0.34 - Math.abs(i - 4) * 0.035, 4, 10), chrome, -0.42, 0.88 - i * 0.22, D / 2 + 0.06, treble).rotation.z = Math.PI / 2;
  }
  mesh(new RoundedBoxGeometry(0.62, H + 0.55, 0.34, 4, 0.07), black, -1.06, 0, 0.02, treble);
  const keys = [];
  const n = 17;
  const step = (H + 0.42) / n;
  for (let i = 0; i < n; i++) {
    keys.push(mesh(new RoundedBoxGeometry(0.6, step - 0.014, 0.11, 2, 0.025), ivory, -1.14, (n / 2 - i - 0.5) * step, 0.24, treble));
    if (![2, 6].includes(i % 7) && i < n - 1) {
      mesh(new RoundedBoxGeometry(0.36, step * 0.56, 0.12, 2, 0.03), black, -1.0, (n / 2 - i - 1) * step, 0.33, treble);
    }
  }

  // Côté basses
  const bass = new THREE.Group();
  mesh(new RoundedBoxGeometry(0.72, H + 0.12, D + 0.12, 5, 0.12), black, 0.36, 0, 0, bass);
  mesh(new RoundedBoxGeometry(0.06, H - 0.3, 0.05, 2, 0.02), chrome, 0.16, 0, D / 2 + 0.06, bass);
  const buttons = new THREE.InstancedMesh(new THREE.SphereGeometry(0.042, 14, 10), ivory, 60);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 60; i++) buttons.setMatrixAt(i, m4.setPosition(0.3 + (i % 5) * 0.092, 0.98 - Math.floor(i / 5) * 0.17 - (i % 5) * 0.02, D / 2 + 0.07));
  bass.add(buttons);

  // Soufflet : des anneaux rectangulaires, alternativement larges et étroits, posés sur un arc.
  const rings = FOLDS * 2 + 1;
  const positions = new Float32Array(rings * 4 * 3);
  const index = [];
  for (let i = 0; i < rings - 1; i++) {
    for (let c = 0; c < 4; c++) {
      const a = i * 4 + c;
      const b = i * 4 + ((c + 1) % 4);
      index.push(a, b, a + 4, b, b + 4, a + 4);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(index);
  const bellows = mesh(geo, red);
  bellows.frustumCulled = false;
  root.add(treble, bellows, bass);

  function open(k) {
    const len = 0.75 + k * 1.75;
    const fan = 0.05 + k * 0.42;
    const r = len / fan;
    const at = (t) => [Math.sin(t * fan) * r, -(1 - Math.cos(t * fan)) * r, -t * fan];
    for (let i = 0; i < rings; i++) {
      const [x, y, a] = at(i / (rings - 1));
      const s = i % 2 ? 1 : 0.86;
      [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([sy, sz], c) => {
        const h = (sy * H * s) / 2;
        positions.set([x - Math.sin(a) * h, y + Math.cos(a) * h, (sz * D * (s + 0.02)) / 2], (i * 4 + c) * 3);
      });
    }
    geo.attributes.position.needsUpdate = true;
    const [x, y, a] = at(1);
    bass.position.set(x, y, 0);
    bass.rotation.z = a;
    // On garde l'ensemble centré, légèrement incliné comme sur les genoux.
    inner.position.set(-len / 2 + 0.2, 1.72 + k * 0.12, 0);
    inner.rotation.z = fan / 2;
  }

  const inner = new THREE.Group();
  inner.add(...root.children.slice());
  root.add(inner);
  root.userData.hit = true;

  let chord = 0;
  let squeeze = 0;
  open(0.5);
  return {
    root,
    rotation: 0.3,
    tap() { accordeon(CHORDS[chord++ % CHORDS.length]); squeeze = 1; },
    beat(i) { keys.forEach((k, j) => { k.userData.on = (j * 5 + i * 3) % 11 === 0; }); },
    update(dt, phase, local) {
      squeeze = Math.max(0, squeeze - dt * 1.4);
      const breath = 0.5 - 0.5 * Math.cos((phase * Math.PI) / 4);
      open(Math.min(1, 0.12 + local * 0.45 + breath * 0.4 + Math.sin(squeeze * Math.PI) * 0.25));
      keys.forEach((k) => { k.position.z += ((k.userData.on ? 0.19 : 0.24) - k.position.z) * 0.3; });
    },
  };
}
