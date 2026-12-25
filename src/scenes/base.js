import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const INK = 0x2b2d2c;
export const GREEN = 0x46b030;

export const gloss = (color, o = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.2, ...o });
export const metal = (color = 0xd5d8da, roughness = 0.24) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness: 1 });

export function mesh(geometry, material, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent?.add(m);
  return m;
}

/** Scène, lumière et sol communs. Lève une erreur si WebGL est absent. */
export function createWorld(canvas, { fov = 28, floor = 0 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();

  const sun = new THREE.DirectionalLight(0xffffff, 2.6);
  sun.position.set(-4, 9, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -5, near: 1, far: 26 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 5;
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ opacity: 0.22 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = floor;
  ground.receiveShadow = true;
  scene.add(ground);

  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 80);
  const pointer = { x: 0, y: 0 };
  canvas.parentElement.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
  });

  const ray = new THREE.Raycaster();
  const v = new THREE.Vector2();
  /** Premier objet interactif (userData.hit) sous le pointeur. */
  function pick(e, root) {
    const r = canvas.getBoundingClientRect();
    v.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(v, camera);
    for (const { object } of ray.intersectObject(root, true)) {
      for (let o = object; o; o = o.parent) if (o.userData.hit) return o;
    }
    return null;
  }

  const world = { renderer, scene, camera, pointer, pick, width: 1, height: 1, visible: false, onResize: null };
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    world.width = w;
    world.height = h;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    world.onResize?.();
  };
  world.start = () => { new ResizeObserver(fit).observe(canvas); fit(); };
  new IntersectionObserver(([e]) => { world.visible = e.isIntersecting; }, { rootMargin: '80px' }).observe(canvas);
  return world;
}
