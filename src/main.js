import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

import { gsap } from 'gsap';
import './style.css';
import { applyResponsiveCamera } from './responsiveScene.js';
// ======================================
// 1. SCENE SETUP
// ======================================

const canvas = document.querySelector('#scene');

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x9bc9e8);
scene.fog = new THREE.Fog(0x9bc9e8, 24, 62);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

camera.position.set(0, 2.5, 9);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;


applyResponsiveCamera(camera, renderer, {
  desktopFov: 45,
  mobileFov: 62,
  desktopDistance: 5,
  mobileDistance: 9,
  lookAt: [0, 0, 0],
  maxPixelRatio: 1.5,
});
// ======================================
// 2. LIGHTING
// ======================================

scene.add(
  new THREE.HemisphereLight(0xffe9df, 0x354139, 2.2)
);

const sunlight = new THREE.DirectionalLight(0xfff2d6, 3.5);
sunlight.position.set(-6, 10, 7);
scene.add(sunlight);

const fillLight = new THREE.DirectionalLight(0xd8e5ff, 1.1);
fillLight.position.set(7, 5, -8);
scene.add(fillLight);

// ======================================
// 3. WORLD GROUP
// ======================================

const world = new THREE.Group();
scene.add(world);

// ======================================
// 4. MATERIALS
// ======================================

const materials = {
  ground: new THREE.MeshStandardMaterial({
    color: 0x53634a,
    roughness: 1
  }),

  path: new THREE.MeshStandardMaterial({
    color: 0x8b8176,
    roughness: 0.95
  }),

  pathLight: new THREE.MeshStandardMaterial({
    color: 0xb4a596,
    roughness: 0.9
  }),

  rock: new THREE.MeshStandardMaterial({
    color: 0x555b56,
    roughness: 1,
    flatShading: true
  }),

  rockLight: new THREE.MeshStandardMaterial({
    color: 0x77766d,
    roughness: 1,
    flatShading: true
  })
};

// ======================================
// 5. GROUND & SOFT PATCHES
// ======================================

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(80, 80, 1, 1),
  materials.ground
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -1.35;
world.add(ground);

function createGroundPatch(x, z, scale, color) {
  const geometry = new THREE.CylinderGeometry(scale, scale * 1.15, 0.08, 12);
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 1
  });

  const patch = new THREE.Mesh(geometry, material);
  patch.scale.set(1.3, 1, 0.9);
  patch.position.set(x, -1.32, z);
  patch.rotation.y = Math.random() * Math.PI;
  world.add(patch);
}

for (let i = 0; i < 45; i++) {
  const x = (Math.random() - 0.5) * 32;
  const z = (Math.random() - 0.5) * 36;

  createGroundPatch(
    x,
    z,
    0.6 + Math.random() * 1.2,
    Math.random() > 0.5 ? 0x62734f : 0x435740
  );
}

// ======================================
// 6. SMOOTH DISTANT MOUNTAIN RIDGES
// ======================================

function createDistantMountains({
  width = 120,
  depth = 26,
  baseHeight = 7.5,
  peakVariance = 3.2,
  zPos = -34,
  color = 0x6c877c
}) {
  const geo = new THREE.PlaneGeometry(width, depth, 90, 20);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);

    const nz = (vz + depth / 2) / depth;
    const ridgeProfile = Math.pow(1 - nz, 1.5);
    const noise =
      Math.sin(vx * 0.11 + zPos) * 0.55 +
      Math.cos(vx * 0.23 - zPos) * 0.3 +
      Math.sin(vx * 0.41) * 0.15;

    const h = Math.max(0, ridgeProfile * (baseHeight + noise * peakVariance)) - 1.4;
    pos.setY(i, h);
  }

  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 1,
    flatShading: false
  });

  const ridge = new THREE.Mesh(geo, mat);
  ridge.position.set(0, 0, zPos);
  world.add(ridge);
}

createDistantMountains({
  width: 140,
  depth: 28,
  baseHeight: 10.5,
  peakVariance: 4.0,
  zPos: -42,
  color: 0x77949b
});

createDistantMountains({
  width: 125,
  depth: 24,
  baseHeight: 6.5,
  peakVariance: 2.8,
  zPos: -32,
  color: 0x5d7a6c
});

// ======================================
// 7. STONE PATHWAY
// ======================================

const pathShape = new THREE.Shape();

pathShape.moveTo(-1.5, 13);
pathShape.bezierCurveTo(-2.2, 8, 1.8, 5, 0.9, 1);
pathShape.bezierCurveTo(0.1, -3, -2.4, -6, -0.6, -11.5);
pathShape.lineTo(1.5, -11.5);
pathShape.bezierCurveTo(-0.2, -6, 2.5, -3, 2.5, 1);
pathShape.bezierCurveTo(3.4, 6, -0.2, 9, 0.7, 13);
pathShape.closePath();

const pathGeometry = new THREE.ShapeGeometry(pathShape, 24);

const path = new THREE.Mesh(pathGeometry, materials.path);
path.rotation.x = -Math.PI / 2;
path.position.y = -1.20;
world.add(path);

for (let i = 0; i < 34; i++) {
  const z = 12 - i * 0.68;
  const curveX = Math.sin(i * 0.22) * 1.2;

  for (const side of [-1, 1]) {
    const stone = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32 + Math.random() * 0.14, 0),
      Math.random() > 0.5 ? materials.rock : materials.rockLight
    );

    stone.scale.set(1.15 + Math.random() * 0.35, 0.2, 0.75 + Math.random() * 0.3);
    stone.position.set(
      curveX + side * (1.55 + Math.random() * 0.35),
      -1.16,
      z + (Math.random() - 0.5) * 0.35
    );
    stone.rotation.y = Math.random() * Math.PI;
    world.add(stone);
  }
}

for (let i = 0; i < 21; i++) {
  const z = 11 - i * 1.02;
  const x = Math.sin(i * 0.23) * 0.9;

  const stone = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.46, 0),
    i % 2 === 0 ? materials.pathLight : materials.path
  );

  stone.scale.set(1.05, 0.12, 0.72);
  stone.position.set(x + (Math.random() - 0.5) * 0.3, -1.10, z);
  stone.rotation.y = Math.random() * 0.4;
  world.add(stone);
}

// ======================================
// 8. JAPANESE TORII GATE
// ======================================

function createToriiGate(x, y, z, scale = 1) {
  const torii = new THREE.Group();

  const redMat = new THREE.MeshStandardMaterial({
    color: 0xc9423a,
    roughness: 0.55
  });

  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x262324,
    roughness: 0.7
  });

  // Two main pillars
  for (const side of [-1.25, 1.25]) {
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 2.7, 14),
      redMat
    );
    pillar.position.set(side, 1.35, 0);
    pillar.rotation.z = side > 0 ? 0.03 : -0.03;
    torii.add(pillar);

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.16, 0.28, 14),
      darkMat
    );
    base.position.set(side, 0.14, 0);
    torii.add(base);
  }

  // Lower crossbeam (Nuki)
  const nuki = new THREE.Mesh(
    new THREE.BoxGeometry(3.1, 0.14, 0.14),
    redMat
  );
  nuki.position.set(0, 2.1, 0);
  torii.add(nuki);

  // Upper crossbeam (Kasagi)
  const kasagi = new THREE.Mesh(
    new THREE.BoxGeometry(3.75, 0.18, 0.24),
    redMat
  );
  kasagi.position.set(0, 2.68, 0);
  torii.add(kasagi);

  // Dark top cap
  const topCap = new THREE.Mesh(
    new THREE.BoxGeometry(3.85, 0.08, 0.26),
    darkMat
  );
  topCap.position.set(0, 2.79, 0);
  torii.add(topCap);

  // Center strut (Gakuzuka)
  const strut = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.45, 0.14),
    redMat
  );
  strut.position.set(0, 2.38, 0);
  torii.add(strut);

  torii.position.set(x, y, z);
  torii.scale.setScalar(scale);
  world.add(torii);
}

createToriiGate(0.35, -1.25, -9.2, 0.92);

// ======================================
// 9. SMALL ACCENT ROCKS
// ======================================

function createRock(x, z, scale = 1) {
  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1, 1),
    Math.random() > 0.5 ? materials.rock : materials.rockLight
  );

  rock.scale.set(
    scale * (0.8 + Math.random() * 0.4),
    scale * (0.42 + Math.random() * 0.25),
    scale * (0.7 + Math.random() * 0.35)
  );

  rock.position.set(x, -1.25 + scale * 0.18, z);
  rock.rotation.set(Math.random() * 0.25, Math.random() * Math.PI, Math.random() * 0.2);

  world.add(rock);
}

[
  [-5, 3, 1.1],
  [-6.2, 1, 0.95],
  [5, 3, 1.15],
  [6.2, 1, 1.0],
  [-8, -7, 1.1],
  [8, -8, 1.2]
].forEach(([x, z, s]) => createRock(x, z, s));

// ======================================
// 10. BAMBOO
// ======================================

function createBamboo(x, z, height = 5) {
  const bambooGroup = new THREE.Group();

  const stemMaterial = new THREE.MeshStandardMaterial({
    color: 0x718c4b,
    roughness: 0.8,
    flatShading: true
  });

  const jointMaterial = new THREE.MeshStandardMaterial({
    color: 0x3d5d36,
    roughness: 0.9
  });

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.11, height, 7),
    stemMaterial
  );

  stem.position.y = height / 2;
  bambooGroup.add(stem);

  for (let j = 1; j < 6; j++) {
    const joint = new THREE.Mesh(
      new THREE.TorusGeometry(0.083, 0.018, 5, 8),
      jointMaterial
    );

    joint.rotation.x = Math.PI / 2;
    joint.position.y = j * (height / 6);
    bambooGroup.add(joint);
  }

  const leafMaterial = new THREE.MeshStandardMaterial({
    color: 0x486c3e,
    side: THREE.DoubleSide,
    flatShading: true
  });

  for (let i = 0; i < 8; i++) {
    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.13, 0.95, 4),
      leafMaterial
    );

    leaf.position.set(
      (Math.random() - 0.5) * 0.6,
      height * 0.75 + Math.random() * height * 0.2,
      (Math.random() - 0.5) * 0.6
    );

    leaf.rotation.z = (Math.random() - 0.5) * 1.7;
    leaf.rotation.x = (Math.random() - 0.5) * 1.4;

    bambooGroup.add(leaf);
  }

  bambooGroup.position.set(x, -1.3, z);
  bambooGroup.rotation.y = Math.random() * Math.PI;

  world.add(bambooGroup);
}

for (let i = 0; i < 8; i++) {
  createBamboo(-13 - Math.random() * 2, 8 - i * 2.2, 4 + Math.random() * 2.5);
}

for (let i = 0; i < 10; i++) {
  createBamboo(12 + Math.random() * 2, 8 - i * 2, 4.5 + Math.random() * 2.5);
}

// ======================================
// CLOUDS
// ======================================

const cloudGroup = new THREE.Group();
world.add(cloudGroup);

const cloudMaterial = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.88,
  depthWrite: false
});

function createCloud(x, y, z, scale) {
  const cloud = new THREE.Group();

  const parts = [
    [0, 0, 0, 0.65],
    [-0.5, -0.14, 0, 0.45],
    [0.5, -0.14, 0, 0.45],
    [-0.22, 0.24, 0, 0.45],
    [0.28, 0.26, 0, 0.45],
    [0.88, -0.1, 0, 0.32],
    [-0.88, -0.1, 0, 0.32]
  ];

  parts.forEach(([px, py, pz, size]) => {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(size, 16, 12),
      cloudMaterial
    );

    puff.position.set(px, py, pz);
    cloud.add(puff);
  });

  cloud.position.set(x, y, z);
  cloud.scale.setScalar(scale);
  cloudGroup.add(cloud);
}

createCloud(-11, 7.8, -22, 1.35);
createCloud(-5.5, 8.8, -24, 1.15);
createCloud(0.8, 7.6, -21, 1.25);
createCloud(6.8, 8.6, -23, 1.4);
createCloud(12.5, 7.9, -22, 1.2);

// ======================================
// 11. SAKURA PETALS
// ======================================

const petalCount = 550;
const petalPositions = new Float32Array(petalCount * 3);

for (let i = 0; i < petalCount; i++) {
  petalPositions[i * 3] = (Math.random() - 0.5) * 32;
  petalPositions[i * 3 + 1] = Math.random() * 12 - 2;
  petalPositions[i * 3 + 2] = (Math.random() - 0.5) * 30;
}

const petalGeometry = new THREE.BufferGeometry();

petalGeometry.setAttribute(
  'position',
  new THREE.BufferAttribute(petalPositions, 3)
);

const petalMaterial = new THREE.PointsMaterial({
  color: 0xffb7ce,
  size: 0.08,
  transparent: true,
  opacity: 0.85,
  depthWrite: false
});

const sakuraPetals = new THREE.Points(petalGeometry, petalMaterial);
world.add(sakuraPetals);

// ======================================
// 12. GLB LOADER
// ======================================

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);

function loadModel(path, callback) {
  loader.load(
    path,
    (gltf) => callback(gltf.scene),
    undefined,
    (error) => console.error(`Model failed: ${path}`, error)
  );
}

function prepareModel(model, targetHeight) {
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());

  if (size.y === 0) return model;

  const scale = targetHeight / size.y;
  model.scale.multiplyScalar(scale);

  const scaledBox = new THREE.Box3().setFromObject(model);
  const center = scaledBox.getCenter(new THREE.Vector3());

  model.position.x -= center.x;
  model.position.z -= center.z;
  model.userData.groundOffset = scaledBox.min.y;

  return model;
}

function placeModel(model, x, y, z) {
  model.position.set(x, y - model.userData.groundOffset, z);
}

// ======================================
// 13. SAKURA TREES — GLB
// ======================================

loadModel('/models/sakura-tree.glb', (originalTree) => {
  const positions = [
    [-5.5, -1.3, -4, 4.5],
    [5.5, -1.3, -5, 4.2],
    [-7, -1.3, 3, 3.8],
    [7, -1.3, 3, 4.3],
    [-4.5, -1.3, -11, 3.8],
    [5, -1.3, -12, 4.1],
    [-10, -1.3, -7, 4.5],
    [10, -1.3, -8, 4.4],
    [-16, -1.3, -19, 5.2],
    [-12, -1.3, -20, 5.5],
    [-8, -1.3, -19, 4.8],
    [-4, -1.3, -21, 5.5],
    [0, -1.3, -20, 5.2],
    [4, -1.3, -21, 5.6],
    [8, -1.3, -19, 5.0],
    [12, -1.3, -20, 5.5],
    [16, -1.3, -19, 5.2]
  ];

  positions.forEach(([x, y, z, height], index) => {
    const tree = originalTree.clone(true);
    prepareModel(tree, height);
    placeModel(tree, x, y, z);
    tree.rotation.y = index % 2 === 0 ? 0.25 : -0.35;
    world.add(tree);
  });

  console.log('Sakura trees loaded');
});

// ======================================
// 14. LANTERNS — GLB
// ======================================

loadModel('/models/lantern.glb', (originalLantern) => {
  const positions = [
    [-3.8, -1.3, 2],
    [3.8, -1.3, 1],
    [-4.5, -1.3, -7],
    [4.5, -1.3, -8]
  ];

  positions.forEach(([x, y, z]) => {
    const lantern = originalLantern.clone(true);
    prepareModel(lantern, 1.05);
    placeModel(lantern, x, y, z);
    world.add(lantern);

    const glow = new THREE.PointLight(0xffad70, 1.2, 4);
    glow.position.set(0, 0.75, 0);
    lantern.add(glow);
  });

  console.log('Lanterns loaded');
});

// ======================================
// 15. REAL GRASS — GLB
// ======================================

loadModel('/models/real-grass.glb', (originalGrass) => {
  const positions = [];

  for (let i = 0; i < 34; i++) {
    const side = i % 2 === 0 ? -1 : 1;

    positions.push([
      side * (2.8 + Math.random() * 6),
      -1.3,
      10 - Math.floor(i / 2) * 1.2
    ]);
  }

  positions.forEach(([x, y, z]) => {
    const grass = originalGrass.clone(true);
    prepareModel(grass, 0.75 + Math.random() * 0.4);
    placeModel(grass, x, y, z);
    grass.rotation.y = Math.random() * Math.PI * 2;
    world.add(grass);
  });

  console.log('Grass loaded');
});

// ======================================
// 16. REAL FERN — GLB
// ======================================

loadModel('/models/real-fern.glb', (originalFern) => {
  const positions = [
    [-4.2, -1.3, 5],
    [-6.5, -1.3, 1],
    [-4.5, -1.3, -3],
    [-7.5, -1.3, -8],
    [-2.8, -1.3, -10],
    [4.2, -1.3, 5],
    [6.5, -1.3, 1],
    [4.5, -1.3, -3],
    [7.5, -1.3, -8],
    [3, -1.3, -10]
  ];

  positions.forEach(([x, y, z]) => {
    const fern = originalFern.clone(true);
    prepareModel(fern, 0.85 + Math.random() * 0.3);
    placeModel(fern, x, y, z);
    fern.rotation.y = Math.random() * Math.PI * 2;
    world.add(fern);
  });

  console.log('Fern loaded');
});

// ======================================
// 17. MOSS ROCK — GLB
// ======================================

loadModel('/models/moss-rock.glb', (originalRock) => {
  const positions = [
    [-5.8, -1.3, 2],
    [-6.5, -1.3, -1],
    [5.8, -1.3, 2],
    [6.5, -1.3, -1],
    [-9, -1.3, -5],
    [9, -1.3, -5],
    [-7, -1.3, -11],
    [7, -1.3, -11]
  ];

  positions.forEach(([x, y, z], index) => {
    const rock = originalRock.clone(true);
    prepareModel(rock, 1.3 + Math.random() * 0.6);
    placeModel(rock, x, y, z);
    rock.rotation.y = index * 0.7;
    world.add(rock);
  });

  console.log('Moss rocks loaded');
});

// ======================================
// 18. SLEEK SHINKANSEN BULLET TRAIN
// ======================================

const trainBodyMaterial = new THREE.MeshStandardMaterial({
  color: 0xf7f6f2,
  roughness: 0.2,
  metalness: 0.35
});

const trainPinkMaterial = new THREE.MeshStandardMaterial({
  color: 0xe893ab,
  roughness: 0.32,
  metalness: 0.15
});

const trainWindowMaterial = new THREE.MeshStandardMaterial({
  color: 0x152d3e,
  metalness: 0.65,
  roughness: 0.15
});

const trainDarkMaterial = new THREE.MeshStandardMaterial({
  color: 0x2c3237,
  roughness: 0.75
});

const trainLightMaterial = new THREE.MeshBasicMaterial({
  color: 0xfff5d6
});

const trainGroup = new THREE.Group();
world.add(trainGroup);

const railwayZ = -13;
const railwayY = -0.93;

const railwayBase = new THREE.Mesh(
  new THREE.BoxGeometry(65, 0.25, 2.5),
  new THREE.MeshStandardMaterial({
    color: 0x625f50,
    roughness: 1
  })
);
railwayBase.position.set(0, railwayY - 0.12, railwayZ);
world.add(railwayBase);

const sleeperMaterial = new THREE.MeshStandardMaterial({
  color: 0x493c32,
  roughness: 1
});

for (let i = 0; i < 76; i++) {
  const sleeper = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.12, 2.1),
    sleeperMaterial
  );
  sleeper.position.set(-32 + i * 0.85, railwayY + 0.02, railwayZ);
  world.add(sleeper);
}

const railMaterial = new THREE.MeshStandardMaterial({
  color: 0x777e83,
  metalness: 0.8,
  roughness: 0.3
});

for (const side of [-0.75, 0.75]) {
  const rail = new THREE.Mesh(
    new THREE.BoxGeometry(65, 0.10, 0.12),
    railMaterial
  );
  rail.position.set(0, railwayY + 0.10, railwayZ + side);
  world.add(rail);
}

const trainWheels = [];

function createAerodynamicNose(length = 2.6) {
  const noseGroup = new THREE.Group();

  // Smooth tapered profile using LatheGeometry
  const points = [
    new THREE.Vector2(0.0, length),
    new THREE.Vector2(0.14, length * 0.88),
    new THREE.Vector2(0.32, length * 0.68),
    new THREE.Vector2(0.49, length * 0.44),
    new THREE.Vector2(0.61, length * 0.20),
    new THREE.Vector2(0.66, 0.0)
  ];

  const latheGeo = new THREE.LatheGeometry(points, 28);
  // Rotate so the tip points along +X
  latheGeo.rotateZ(-Math.PI / 2);

  const noseMesh = new THREE.Mesh(latheGeo, trainBodyMaterial);
  // Flatten bottom slightly & match car cross-section
  noseMesh.scale.set(1, 0.74, 1.02);
  noseMesh.position.set(0, 0.68, 0);
  noseGroup.add(noseMesh);

  // Lower aerodynamic skirt / cowcatcher
  const skirtGeo = new THREE.CylinderGeometry(0.12, 0.65, length * 0.92, 24);
  skirtGeo.rotateZ(-Math.PI / 2);
  const skirt = new THREE.Mesh(skirtGeo, trainBodyMaterial);
  skirt.scale.set(1, 0.32, 0.98);
  skirt.position.set(length * 0.44, 0.42, 0);
  noseGroup.add(skirt);

  // Pink arrow stripe tapering along the nose
  const stripeGeo = new THREE.CylinderGeometry(0.16, 0.67, length * 0.88, 24, 1, true);
  stripeGeo.rotateZ(-Math.PI / 2);
  const noseStripe = new THREE.Mesh(stripeGeo, trainPinkMaterial);
  stripeGeo.scale(1, 0.18, 1.03);
  noseStripe.position.set(length * 0.42, 0.49, 0);
  noseGroup.add(noseStripe);

  // Sleek wrap-around cockpit windshield
  const glassGeo = new THREE.SphereGeometry(0.52, 24, 16, 0, Math.PI, 0, Math.PI * 0.55);
  glassGeo.rotateZ(-Math.PI / 2);
  const cockpitGlass = new THREE.Mesh(glassGeo, trainWindowMaterial);
  cockpitGlass.scale.set(1.55, 0.48, 0.88);
  cockpitGlass.position.set(length * 0.36, 0.85, 0);
  noseGroup.add(cockpitGlass);

  // Slanted LED headlights
  for (const side of [-0.34, 0.34]) {
    const light = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.06, 0.12),
      trainLightMaterial
    );
    light.position.set(length * 0.66, 0.56, side);
    light.rotation.y = side > 0 ? -0.35 : 0.35;
    light.rotation.z = -0.25;
    noseGroup.add(light);
  }

  // Dark front coupler tip
  const tip = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 14, 12),
    trainDarkMaterial
  );
  tip.scale.set(1.4, 0.7, 0.9);
  tip.position.set(length * 0.98, 0.45, 0);
  noseGroup.add(tip);

  return noseGroup;
}

function createTrainCar(length, isFront = false) {
  const car = new THREE.Group();

  // Main rounded-top cabin body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.86, 1.34),
    trainBodyMaterial
  );
  body.position.y = 0.68;
  car.add(body);

  // Curved cylindrical roof
  const roofGeo = new THREE.CylinderGeometry(0.67, 0.67, length, 24);
  roofGeo.rotateZ(Math.PI / 2);
  const roof = new THREE.Mesh(roofGeo, trainBodyMaterial);
  roof.scale.set(1, 0.34, 1.0);
  roof.position.y = 1.06;
  car.add(roof);

  // Dark undercarriage
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(length * 0.96, 0.14, 1.18),
    trainDarkMaterial
  );
  chassis.position.y = 0.24;
  car.add(chassis);

  // Pink Shinkansen livery stripe
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.01, 0.11, 1.36),
    trainPinkMaterial
  );
  stripe.position.y = 0.49;
  car.add(stripe);

  // Thin accent line above stripe
  const thinStripe = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.01, 0.03, 1.355),
    trainPinkMaterial
  );
  thinStripe.position.y = 0.58;
  car.add(thinStripe);

  // Passenger windows
  const windowCount = Math.floor(length / 0.58);
  for (let i = 0; i < windowCount; i++) {
    const windowMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.40, 0.26, 0.03),
      trainWindowMaterial
    );
    windowMesh.position.set(-length / 2 + 0.45 + i * 0.58, 0.84, 0.675);
    car.add(windowMesh);

    const oppositeWindow = windowMesh.clone();
    oppositeWindow.position.z = -0.675;
    car.add(oppositeWindow);
  }

  // Wheels
  for (const x of [-length * 0.30, length * 0.30]) {
    for (const side of [-0.58, 0.58]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.15, 0.11, 16),
        trainDarkMaterial
      );
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(x, 0.18, side);
      car.add(wheel);
      trainWheels.push(wheel);
    }
  }

  if (isFront) {
    const sleekNose = createAerodynamicNose(2.65);
    sleekNose.position.x = length / 2 - 0.05;
    car.add(sleekNose);
  }

  return car;
}

const trainCars = [];

const car1 = createTrainCar(4.2, true);
car1.position.x = 0;
trainGroup.add(car1);
trainCars.push(car1);

const car2 = createTrainCar(3.8);
car2.position.x = -4.35;
trainGroup.add(car2);
trainCars.push(car2);

const car3 = createTrainCar(3.8);
car3.position.x = -8.3;
trainGroup.add(car3);
trainCars.push(car3);

trainGroup.position.set(-25, railwayY, railwayZ);

const trainSpeed = 5.5;
const trainRunning = true;

// ======================================
// 19. MOUSE MOVEMENT
// ======================================

let mouseX = 0;
let mouseY = 0;

window.addEventListener('mousemove', (event) => {
  mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
  mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
});

// ======================================
// 20. ANIMATION
// ======================================

const timer = new THREE.Timer();

function animate() {
  requestAnimationFrame(animate);

  timer.update();

  const delta = Math.min(timer.getDelta(), 0.05);
  const time = timer.getElapsed();

  if (trainRunning) {
    trainGroup.position.x += trainSpeed * delta;

    trainWheels.forEach((wheel) => {
      wheel.rotation.y -= (trainSpeed * delta) / 0.15;
    });

    if (trainGroup.position.x > 30) {
      trainGroup.position.x = -30;
    }
  }

  world.rotation.y += (mouseX * 0.10 - world.rotation.y) * 0.018;

  camera.position.x += (mouseX * 0.28 - camera.position.x) * 0.018;
  camera.position.y += (2.5 - mouseY * 0.18 - camera.position.y) * 0.018;
  camera.lookAt(0, 0, 0);

  const positions = petalGeometry.attributes.position;

  for (let i = 0; i < petalCount; i++) {
    const xIndex = i * 3;
    const yIndex = i * 3 + 1;
    const zIndex = i * 3 + 2;

    positions.array[yIndex] -= 0.72 * delta;
    positions.array[xIndex] += Math.sin(time * 1.2 + i) * 0.12 * delta;
    positions.array[zIndex] += Math.cos(time + i) * 0.06 * delta;

    if (positions.array[yIndex] < -2) {
      positions.array[yIndex] = 10 + Math.random() * 2;
      positions.array[xIndex] = (Math.random() - 0.5) * 32;
      positions.array[zIndex] = (Math.random() - 0.5) * 30;
    }
  }

  positions.needsUpdate = true;

  cloudGroup.children.forEach((cloud) => {
    cloud.position.x += 0.55 * delta;

    if (cloud.position.x > 16) {
      cloud.position.x = -16;
    }
  });

  renderer.render(scene, camera);
}

animate();

// ======================================
// 21. RESIZE
// ======================================

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// ======================================
// 22. EXPLORE BUTTON
// ======================================

let journeyStarted = false;

const exploreButton = document.querySelector('#explore');

if (exploreButton) {
  exploreButton.addEventListener('click', () => {
    if (journeyStarted) return;

    journeyStarted = true;

    exploreButton.innerHTML = '<span>ENTERING JAPAN...</span>';

    const hero = document.querySelector('.hero');
    const menuToggle = document.querySelector('#menuToggle');
    const bottom = document.querySelector('.bottom');
    const navLinks = document.querySelector('#navLinks');

    navLinks?.classList.remove('show');

    const fade = document.createElement('div');
    fade.style.cssText = `
      position: fixed;
      inset: 0;
      background: #120d11;
      opacity: 0;
      z-index: 9999;
      pointer-events: none;
    `;

    document.body.appendChild(fade);

    const timeline = gsap.timeline({
      onComplete: () => {
        window.location.href = '/explore.html';
      }
    });

    if (hero) {
      timeline.to(hero, {
        opacity: 0,
        y: -55,
        duration: 0.8,
        ease: 'power2.inOut'
      });
    }

    timeline
      .to(
        [menuToggle, bottom].filter(Boolean),
        {
          opacity: 0,
          duration: 0.5
        },
        '<'
      )
      .to(camera.position, {
        z: 4,
        duration: 2.5,
        ease: 'power2.in'
      })
      .to(fade, {
        opacity: 1,
        duration: 0.9,
        ease: 'power2.inOut'
      });
  });
}

// ======================================
// 23. MENU
// ======================================

const menuToggle = document.querySelector('#menuToggle');
const navLinks = document.querySelector('#navLinks');

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('show');
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('show');
    });
  });
}