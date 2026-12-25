import * as THREE from 'three';
import { createWorld } from './base.js';
import { createAccordeon } from './accordeon.js';
import { createPiano } from './piano.js';
import { createBatterie } from './batterie.js';
import { tempo } from '../tempo.js';

const ease = (t) => t * t * (3 - 2 * t);

/** Une scène, trois instruments : `progress` va de 0 à 3 avec le défilement. */
export function createInstruments(canvas, still) {
  const world = createWorld(canvas, { fov: 26 });
  const { scene, camera } = world;
  const items = [createAccordeon(), createPiano(), createBatterie()];
  items.forEach((it) => scene.add(it.root));

  let shift = 0;
  let spread = 10;
  let distance = 12;
  const target = new THREE.Vector3(0, 1.4, 0);
  world.onResize = () => {
    const wide = world.width >= 900;
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const spanW = wide ? 0.56 : 0.94;
    const spanH = wide ? 0.68 : 0.5;
    distance = Math.max(5.1 / spanW / (2 * tan * camera.aspect), 3.5 / spanH / (2 * tan)) + 1.2;
    const viewH = 2 * tan * distance;
    const viewW = viewH * camera.aspect;
    shift = wide ? viewW * 0.2 : 0;
    spread = viewW * 0.75 + 5;
    target.y = wide ? 1.45 : 1.6 - viewH * 0.16;
  };

  world.progress = 0;
  let shown = 0;
  let px = 0;
  let py = 0;
  const active = () => Math.min(2, Math.max(0, Math.round(shown)));

  canvas.addEventListener('click', (e) => {
    const it = items[active()];
    const g = world.pick(e, it.root);
    if (g) it.tap(g);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') canvas.style.cursor = world.pick(e, items[active()].root) ? 'pointer' : '';
  });

  world.beat = (n) => { if (!still) items[active()].beat(n); };
  world.update = (dt) => {
    const p = Math.min(2.999, Math.max(0, world.progress));
    const i = Math.floor(p);
    const f = p - i;
    // Chaque instrument reste en place, puis laisse passer le suivant.
    const goal = i === 2 ? 2 : i + ease(Math.min(1, Math.max(0, (f - 0.68) / 0.32)));
    shown = still ? Math.round(goal) : shown + (goal - shown) * Math.min(1, dt * 10);
    px += (world.pointer.x - px) * 0.05;
    py += (world.pointer.y - py) * 0.05;
    items.forEach((it, k) => {
      const o = k - shown;
      it.root.visible = Math.abs(o) < 0.98;
      if (!it.root.visible) return;
      it.root.position.x = shift + o * spread;
      it.root.rotation.y = it.rotation + o * 1.5 + (still ? 0 : px * 0.22 + (p - k - 0.4) * 0.35);
      it.update(still ? 0 : dt, still ? 2 : tempo.phase, Math.min(1, Math.max(0, p - k)));
    });
    camera.position.set(0, target.y + distance * 0.2 - py * 0.35, distance);
    camera.lookAt(target);
    world.renderer.render(scene, camera);
    return shown;
  };
  world.start();
  return world;
}
