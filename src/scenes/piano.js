import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { gloss, metal, mesh } from './base.js';
import { piano } from '../audio.js';

const WHITE = [0, 2, 4, 5, 7, 9, 11];
const W = 3.5;
const LID = 0.6; // ouverture du couvercle, en radians
const N = 28; // touches blanches, quatre octaves

function outline(inset = 0) {
  const s = new THREE.Shape();
  const l = -W / 2 + inset;
  const r = W / 2 - inset;
  s.moveTo(l, 0);
  s.lineTo(l, 3.3 - inset);
  s.bezierCurveTo(l, 4.0 - inset, -0.35, 4.05 - inset, -0.2 - inset, 3.3);
  s.bezierCurveTo(0.05 - inset, 2.2, r, 2.5 - inset, r, 1.2);
  s.lineTo(r, 0);
  s.closePath();
  return s;
}

/** Piano à queue, clavier vers le visiteur. */
export function createPiano() {
  const root = new THREE.Group();
  const black = gloss(0x141517, { roughness: 0.16, clearcoat: 1 });
  const ivory = gloss(0xfffdf6, { roughness: 0.2 });
  const gold = metal(0xd9a441, 0.34);
  const flat = (shape, depth, mat, y) => {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 28 });
    g.rotateX(-Math.PI / 2);
    return mesh(g, mat, 0, y, 0, root);
  };

  flat(outline(), 0.12, black, 1.12);
  const rim = outline();
  rim.holes.push(new THREE.Path(outline(0.1).getPoints(28)));
  flat(rim, 0.42, black, 1.2);
  flat(outline(0.12), 0.02, gold, 1.36);
  const strings = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, 0.008, 1), metal(0xf4efe2, 0.3), 40);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 40; i++) {
    const t = i / 39;
    const len = t < 0.45 ? 2.9 - t * 1.0 : 2.2 - (t - 0.45) * 2.4;
    m4.makeScale(1, 1, len).setPosition(-1.5 + t * 3, 1.46, -0.35 - len / 2);
    strings.setMatrixAt(i, m4);
  }
  root.add(strings);

  // Couvercle ouvert, charnière à gauche
  const lid = new THREE.Group();
  const lidGeo = new THREE.ExtrudeGeometry(outline(), { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.015, curveSegments: 28 });
  lidGeo.rotateX(-Math.PI / 2);
  lidGeo.translate(W / 2, 0, 0);
  mesh(lidGeo, black, 0, 0, 0, lid);
  lid.position.set(-W / 2, 1.68, -0.32);
  lid.scale.z = 0.92;
  lid.rotation.z = LID;
  root.add(lid);
  // Béquille, du bord droit jusqu'au couvercle
  const foot = new THREE.Vector3(1.6, 1.6, -1.1);
  const head = new THREE.Vector3(-W / 2 + 2.6 * Math.cos(LID), 1.68 + 2.6 * Math.sin(LID), -1.1);
  const along = head.clone().sub(foot);
  const prop = mesh(new THREE.CylinderGeometry(0.022, 0.022, along.length(), 10), gold, 0, 0, 0, root);
  prop.position.copy(foot).addScaledVector(along, 0.5);
  prop.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), along.normalize());

  // Clavier
  mesh(new RoundedBoxGeometry(W + 0.05, 0.16, 0.72, 4, 0.04), black, 0, 1.2, 0.3, root);
  for (const s of [-1, 1]) mesh(new RoundedBoxGeometry(0.16, 0.34, 0.7, 4, 0.05), black, s * (W / 2 - 0.055), 1.4, 0.3, root);
  mesh(new RoundedBoxGeometry(W - 0.2, 0.3, 0.06, 3, 0.02), black, 0, 1.48, -0.03, root);
  const keys = [];
  const span = W - 0.36;
  const step = span / N;
  const addKey = (m, midi, y) => { m.userData = { hit: true, midi, y, down: 0 }; keys.push(m); };
  for (let i = 0; i < N; i++) {
    const midi = 48 + 12 * Math.floor(i / 7) + WHITE[i % 7];
    const x = -span / 2 + (i + 0.5) * step;
    addKey(mesh(new RoundedBoxGeometry(step - 0.008, 0.09, 0.6, 2, 0.015), ivory, x, 1.33, 0.32, root), midi, 1.33);
    if (![2, 6].includes(i % 7)) {
      addKey(mesh(new RoundedBoxGeometry(step * 0.55, 0.1, 0.37, 2, 0.02), black, x + step / 2, 1.41, 0.2, root), midi + 1, 1.41);
    }
  }
  // Pupitre et pieds
  const desk = mesh(new RoundedBoxGeometry(1.5, 0.62, 0.05, 4, 0.02), black, 0, 1.95, -0.3, root);
  desk.rotation.x = -0.25;
  for (const [x, z] of [[-1.5, -0.2], [1.5, -0.2], [-0.95, -3.2]]) {
    mesh(new THREE.CylinderGeometry(0.13, 0.07, 1.1, 24), black, x, 0.58, z, root);
    mesh(new THREE.SphereGeometry(0.07, 16, 12), gold, x, 0.07, z, root);
  }
  mesh(new RoundedBoxGeometry(0.4, 0.07, 0.1, 3, 0.02), black, 0, 0.22, -0.3, root);
  for (const x of [-0.13, 0.13]) mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.95, 10), black, x, 0.68, -0.3, root);
  for (const x of [-0.11, 0, 0.11]) mesh(new RoundedBoxGeometry(0.06, 0.025, 0.26, 2, 0.01), gold, x, 0.16, -0.14, root);

  root.scale.setScalar(0.94);

  const whites = keys.filter((k) => k.material === ivory);
  const tune = [7, 9, 11, 14, 11, 9, 7, 4, 5, 7, 9, 12, 9, 7, 5, 2];
  return {
    root,
    rotation: -0.42,
    tap(hit) {
      const key = hit.userData.midi ? hit : whites[tune[Math.floor(Math.random() * tune.length)]];
      key.userData.down = 1;
      piano(key.userData.midi);
    },
    beat(i) { [0, 4].forEach((d) => { whites[tune[i % tune.length] + d].userData.down = 1; }); },
    update(dt) {
      for (const k of keys) {
        k.userData.down = Math.max(0, k.userData.down - dt * 2.6);
        k.position.y = k.userData.y - Math.min(1, k.userData.down * 2) * 0.045;
      }
    },
  };
}
