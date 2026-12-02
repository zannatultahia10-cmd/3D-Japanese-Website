import * as THREE from 'three';
import { applyResponsiveCamera } from './responsiveScene.js';
const canvas = document.querySelector('#aboutScene');

if (canvas) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#231914');
  scene.fog = new THREE.FogExp2('#231914', 0.045);

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    60
  );
  camera.position.set(0, 0, 8);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

applyResponsiveCamera(camera, renderer, {
  desktopFov: 45,
  mobileFov: 62,
  desktopDistance: 5,
  mobileDistance: 9,
  lookAt: [0, 0, 0],
  maxPixelRatio: 1.5,
});

  // Soft warm & sakura-tinted ambient glow planes
  const warmOrb = new THREE.Mesh(
    new THREE.CircleGeometry(4.2, 48),
    new THREE.MeshBasicMaterial({
      color: '#9b643b',
      transparent: true,
      opacity: 0.16,
      depthWrite: false
    })
  );
  warmOrb.position.set(-2.4, 1.1, -4);
  scene.add(warmOrb);

  const softRoseOrb = new THREE.Mesh(
    new THREE.CircleGeometry(3.4, 48),
    new THREE.MeshBasicMaterial({
      color: '#a86b72',
      transparent: true,
      opacity: 0.11,
      depthWrite: false
    })
  );
  softRoseOrb.position.set(2.8, -1.2, -5);
  scene.add(softRoseOrb);

  // Subtle floating particles (like warm dust & gentle petals)
  const count = 95;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = THREE.MathUtils.randFloat(-7, 7);
    positions[i * 3 + 1] = THREE.MathUtils.randFloat(-4.5, 4.5);
    positions[i * 3 + 2] = THREE.MathUtils.randFloat(-4, 2);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    color: '#f5dec2',
    size: 0.065,
    transparent: true,
    opacity: 0.6,
    depthWrite: false
  });

  const particles = new THREE.Points(geo, mat);
  scene.add(particles);

  let pointerX = 0;
  let pointerY = 0;

  window.addEventListener('pointermove', (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    const arr = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const iy = i * 3 + 1;

      arr[iy] -= 0.16 * delta;
      arr[ix] += Math.sin(elapsed * 0.7 + i) * 0.14 * delta;

      if (arr[iy] < -4.5) {
        arr[iy] = 4.5;
        arr[ix] = THREE.MathUtils.randFloat(-7, 7);
      }
    }
    geo.attributes.position.needsUpdate = true;

    camera.position.x += (pointerX * 0.45 - camera.position.x) * 0.04;
    camera.position.y += (-pointerY * 0.35 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, -2);

    renderer.render(scene, camera);
  }

  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });
}