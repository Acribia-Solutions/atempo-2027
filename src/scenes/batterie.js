import * as THREE from 'three';
import { gloss, metal, mesh } from './base.js';
import { tambour, caisseClaire, cymbale } from '../audio.js';

function badge() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#fbfaf5';
  g.fillRect(0, 0, 512, 512);
  g.lineWidth = 48;
  g.lineCap = g.lineJoin = 'round';
  g.translate(256, 262);
  const line = (color, ...p) => {
    g.strokeStyle = color;
    g.beginPath();
    p.forEach(([x, y]) => g.lineTo(x * 192, -y * 192));
    g.stroke();
  };
  line('#2b2d2c', [-0.04, -0.5], [-0.51, -0.5], [0, 0.5], [0.51, -0.5]);
  line('#46b030', [-0.04, -0.49], [0.41, 0.35]);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  // Le disque du cylindre est couché : on redresse le logo.
  t.center.set(0.5, 0.5);
  t.rotation = Math.PI / 2;
  return t;
}

/** Batterie : fûts bleus comme sur la photo de l'orchestre. */
export function createBatterie() {
  const root = new THREE.Group();
  const shell = gloss(0x1f55d6, { roughness: 0.25, clearcoat: 1 });
  const skin = gloss(0xfbfaf5, { roughness: 0.6, clearcoat: 0 });
  const chrome = metal();
  const brass = metal(0xe2b04a, 0.3);
  brass.side = THREE.DoubleSide;
  const parts = [];

  function drum(r, h, x, y, z, sound, rx = 0, rz = 0, front) {
    const g = new THREE.Group();
    mesh(new THREE.CylinderGeometry(r, r, h, 56), shell, 0, 0, 0, g);
    mesh(new THREE.CylinderGeometry(r * 0.985, r * 0.985, 0.02, 56), front ? [skin, front, skin] : skin, 0, h / 2 + 0.015, 0, g);
    for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(r, 0.028, 12, 64), chrome, 0, (s * h) / 2, 0, g).rotation.x = Math.PI / 2;
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * Math.PI * 2;
      mesh(new THREE.CapsuleGeometry(0.026, h * 0.72, 4, 10), chrome, Math.cos(a) * (r + 0.02), 0, Math.sin(a) * (r + 0.02), g);
    }
    g.position.set(x, y, z);
    g.rotation.set(rx, 0, rz);
    g.userData = { hit: true, sound, k: 0, y };
    root.add(g);
    parts.push(g);
    return g;
  }

  function stand(x, y, z) {
    mesh(new THREE.CylinderGeometry(0.022, 0.03, y, 12), chrome, x, y / 2, z, root);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.4;
      const leg = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 8), chrome, x + Math.cos(a) * 0.2, 0.22, z + Math.sin(a) * 0.2, root);
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-Math.cos(a), 1.05, -Math.sin(a)).normalize());
    }
  }

  const profile = [[0.001, 0.09], [0.07, 0.085], [0.12, 0.04], [0.5, 0.015], [1, -0.05]].map(([a, b]) => [a, b]);
  function cymbal(r, x, y, z, sound, tilt = 0.12) {
    const g = new THREE.Group();
    mesh(new THREE.LatheGeometry(profile.map(([a, b]) => new THREE.Vector2(a * r, b * Math.max(r, 0.6))), 64), brass, 0, 0, 0, g);
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 12), chrome, 0, 0.1, 0, g);
    g.position.set(x, y, z);
    g.rotation.set(tilt, 0, 0);
    g.userData = { hit: true, sound, k: 0, y, cymbal: true, tilt };
    root.add(g);
    parts.push(g);
    return g;
  }

  const kick = drum(0.82, 0.85, 0, 0.86, 0, () => tambour(52, 0.45), Math.PI / 2, 0, new THREE.MeshStandardMaterial({ map: badge(), roughness: 0.6 }));
  drum(0.42, 0.42, -0.46, 2.02, -0.12, () => tambour(150), 0.42, 0.1);
  drum(0.47, 0.46, 0.52, 2.02, -0.12, () => tambour(115), 0.42, -0.1);
  drum(0.6, 0.72, 1.55, 0.92, -0.25, () => tambour(78, 0.5), 0.08, 0);
  const snare = drum(0.52, 0.26, -1.42, 1.18, -0.2, caisseClaire, 0.12, 0);
  for (const x of [-0.42, 0.48]) mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 10), chrome, x * 0.5, 1.72, -0.12, root);
  for (const [x, z] of [[1.05, 0.05], [2.05, 0.05], [1.55, -0.8]]) mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.95, 10), chrome, x, 0.47, z, root);
  stand(-1.42, 1.05, -0.2);
  stand(-2.25, 1.75, 0.05);
  const hat = cymbal(0.5, -2.25, 1.75, 0.05, () => cymbale(0.09), 0.03);
  const under = mesh(hat.children[0].geometry, brass, -2.25, 1.68, 0.05, root);
  under.rotation.x = Math.PI;
  stand(-1.35, 2.75, -0.95);
  cymbal(0.72, -1.35, 2.75, -0.95, () => cymbale(1.2), 0.3);
  stand(1.75, 2.6, -0.95);
  cymbal(0.82, 1.75, 2.6, -0.95, () => cymbale(0.8), 0.28);

  const hit = (g) => { g.userData.k = 1; };
  let t = 0;
  return {
    root,
    rotation: -0.24,
    tap(g) { const p = g.userData.sound ? g : snare; hit(p); p.userData.sound(); },
    beat(i) { hit(hat); hit([kick, snare][i % 2]); if (i % 8 === 7) hit(parts[1 + (i % 3)]); },
    update(dt) {
      t += dt;
      for (const { userData: u, position, rotation } of parts) {
        u.k = Math.max(0, u.k - dt * (u.cymbal ? 0.9 : 5));
        if (u.cymbal) rotation.x = u.tilt + Math.sin(t * 16) * u.k * 0.12;
        else position.y = u.y - u.k * 0.035;
      }
    },
  };
}
