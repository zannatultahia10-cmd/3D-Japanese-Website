import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { applyResponsiveCamera } from './responsiveScene.js';
// ========================================
// SCENE
// ========================================
const scene = new THREE.Scene();

const fogColor = 0xb8cbb8;
scene.background = new THREE.Color(fogColor);
scene.fog = new THREE.FogExp2(fogColor, 0.0125);

const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  180
);

const baseCameraPos = new THREE.Vector3(0, 4.5, 15);
const baseLookAt = new THREE.Vector3(0, 3.5, -3);

camera.position.copy(baseCameraPos);
camera.lookAt(baseLookAt);

// ========================================
// RENDERER
// ========================================
const canvas = document.getElementById('forestScene');

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

applyResponsiveCamera(camera, renderer, {
  desktopFov: 45,
  mobileFov: 62,
  desktopDistance: 5,
  mobileDistance: 9,
  lookAt: [0, 0, 0],
  maxPixelRatio: 1.5,
});

// ========================================
// LIGHTS
// ========================================
const hemisphereLight = new THREE.HemisphereLight(
  0xe8f1e5,
  0x35452c,
  2
);
scene.add(hemisphereLight);

const sunlight = new THREE.DirectionalLight(0xffedcf, 2.6);
sunlight.position.set(-7, 12, 8);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(1024, 1024);
sunlight.shadow.camera.left = -18;
sunlight.shadow.camera.right = 18;
sunlight.shadow.camera.top = 18;
sunlight.shadow.camera.bottom = -18;
scene.add(sunlight);

const fillLight = new THREE.DirectionalLight(0xc5dfc7, 1.1);
fillLight.position.set(8, 6, -10);
scene.add(fillLight);

// ========================================
// MATERIALS
// ========================================
const groundMaterial = new THREE.MeshStandardMaterial({
  color: 0x40563a,
  roughness: 1
});

const fernMaterial = new THREE.MeshStandardMaterial({
  color: 0x496f43,
  roughness: 0.9,
  side: THREE.DoubleSide
});

const rockMaterial = new THREE.MeshStandardMaterial({
  color: 0x77796d,
  roughness: 1,
  flatShading: true
});

const pathMaterial = new THREE.MeshStandardMaterial({
  color: 0x8d8877,
  roughness: 1,
  side: THREE.DoubleSide
});

const pathEdgeMaterial = new THREE.MeshStandardMaterial({
  color: 0x6f725f,
  roughness: 1,
  side: THREE.DoubleSide
});

// ========================================
// GROUND
// ========================================
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(140, 140),
  groundMaterial
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.15;
ground.receiveShadow = true;
scene.add(ground);

// ========================================
// LAYERED DISTANT MOUNTAIN RIDGES
// ========================================
function pseudoNoise2D(x, z) {
  return (
    Math.sin(x * 0.085 + z * 0.04) * 0.55 +
    Math.cos(x * 0.17 - z * 0.09) * 0.3 +
    Math.sin(x * 0.33 + z * 0.21) * 0.15
  );
}

function createMountainRidge({
  width = 160,
  depth = 42,
  segmentsX = 120,
  segmentsZ = 28,
  baseHeight = 9,
  peakVariance = 5.5,
  zPos = -48,
  yPos = -0.2,
  color = 0x6d8768
}) {
  const geometry = new THREE.PlaneGeometry(
    width,
    depth,
    segmentsX,
    segmentsZ
  );
  geometry.rotateX(-Math.PI / 2);

  const pos = geometry.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);

    const nz = (vz + depth / 2) / depth;
    const ridgeProfile = Math.pow(1 - nz, 1.45);
    const centerValley = 1 - 0.18 * Math.exp(-(vx * vx) / 260);

    const n = pseudoNoise2D(vx + zPos * 0.7, vz + zPos);
    const h =
      Math.max(0, ridgeProfile * (baseHeight + n * peakVariance) * centerValley) -
      0.4;

    pos.setY(i, h);
  }

  geometry.computeVertexNormals();

  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 1,
    metalness: 0,
    flatShading: false
  });

  const ridge = new THREE.Mesh(geometry, material);
  ridge.position.set(0, yPos, zPos);
  ridge.receiveShadow = true;
  scene.add(ridge);
}

createMountainRidge({
  width: 190,
  depth: 45,
  segmentsX: 130,
  segmentsZ: 28,
  baseHeight: 15.5,
  peakVariance: 6.5,
  zPos: -68,
  yPos: -0.2,
  color: 0x7e967b
});

createMountainRidge({
  width: 170,
  depth: 38,
  segmentsX: 120,
  segmentsZ: 24,
  baseHeight: 10.5,
  peakVariance: 4.8,
  zPos: -48,
  yPos: -0.2,
  color: 0x627c5c
});

createMountainRidge({
  width: 150,
  depth: 32,
  segmentsX: 110,
  segmentsZ: 22,
  baseHeight: 6.2,
  peakVariance: 3.2,
  zPos: -34,
  yPos: -0.2,
  color: 0x4d6748
});

// ========================================
// CURVED FOREST PATH
// ========================================
const pathPoints = [
  new THREE.Vector3(0, 0.025, 15),
  new THREE.Vector3(0.5, 0.025, 11),
  new THREE.Vector3(-1.2, 0.025, 7),
  new THREE.Vector3(-0.8, 0.025, 3),
  new THREE.Vector3(1.1, 0.025, -1),
  new THREE.Vector3(0.5, 0.025, -5),
  new THREE.Vector3(-1.1, 0.025, -10),
  new THREE.Vector3(0.4, 0.025, -15),
  new THREE.Vector3(1, 0.025, -21),
  new THREE.Vector3(-0.5, 0.025, -27)
];

const pathCurve = new THREE.CatmullRomCurve3(pathPoints);

function createPathRibbon(curve, width, material, yOffset = 0) {
  const segments = 160;
  const vertices = [];
  const indices = [];
  const uvs = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const point = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();

    const side = new THREE.Vector3(
      -tangent.z,
      0,
      tangent.x
    ).normalize();

    const left = point.clone().addScaledVector(side, width / 2);
    const right = point.clone().addScaledVector(side, -width / 2);

    left.y += yOffset;
    right.y += yOffset;

    vertices.push(
      left.x, left.y, left.z,
      right.x, right.y, right.z
    );

    uvs.push(0, t, 1, t);

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;

      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(vertices, 3)
  );

  geometry.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute(uvs, 2)
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;

  return mesh;
}

scene.add(
  createPathRibbon(pathCurve, 1.55, pathEdgeMaterial, 0)
);

scene.add(
  createPathRibbon(pathCurve, 1.3, pathMaterial, 0.015)
);

// ========================================
// POLYGON ROCKS
// ========================================
function createRock(x, z, scale) {
  const rock = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1, 1),
    rockMaterial
  );

  rock.position.set(x, scale * 0.35, z);

  rock.scale.set(
    scale * (0.8 + Math.random() * 0.5),
    scale * (0.45 + Math.random() * 0.35),
    scale * (0.8 + Math.random() * 0.5)
  );

  rock.rotation.set(
    Math.random() * 0.3,
    Math.random() * Math.PI,
    Math.random() * 0.2
  );

  rock.castShadow = true;
  rock.receiveShadow = true;
  scene.add(rock);
}

for (let i = 0; i < 28; i++) {
  const side = Math.random() > 0.5 ? 1 : -1;
  const x = side * (3.8 + Math.random() * 12);
  const z = -25 + Math.random() * 38;

  createRock(x, z, 0.22 + Math.random() * 0.6);
}

// ========================================
// POLYGON FERN
// ========================================
function createFern(x, z, scale) {
  const group = new THREE.Group();

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.035, 0.9, 4),
    fernMaterial
  );

  stem.position.y = 0.45;
  stem.rotation.z = -0.1;
  group.add(stem);

  for (let i = 0; i < 6; i++) {
    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.5, 4),
      fernMaterial
    );

    leaf.position.set(0.2, 0.15 + i * 0.1, 0);
    leaf.rotation.z = -Math.PI / 2;
    group.add(leaf);

    const otherLeaf = leaf.clone();
    otherLeaf.position.x = -0.2;
    otherLeaf.rotation.z = Math.PI / 2;
    group.add(otherLeaf);
  }

  group.position.set(x, 0, z);
  group.scale.setScalar(scale);
  scene.add(group);
}

for (let i = 0; i < 24; i++) {
  const side = Math.random() > 0.5 ? 1 : -1;
  const x = side * (3.2 + Math.random() * 11);
  const z = -24 + Math.random() * 36;

  createFern(x, z, 0.45 + Math.random() * 0.85);
}

// ========================================
// GLB + KTX2 LOADER
// ========================================
const ktx2Loader = new KTX2Loader();

ktx2Loader.setTranscoderPath('/basis/');
ktx2Loader.detectSupport(renderer);

const loader = new GLTFLoader();
loader.setKTX2Loader(ktx2Loader);

// ========================================
// LOAD FOREST MODELS
// ========================================
const treeWind = [];

function loadForestModels(
  modelPath,
  count,
  targetHeight,
  positionFunction,
  options = {}
) {
  const {
    isTree = false,
    castShadow = true,
    receiveShadow = true,
    scaleVariation = 0.25
  } = options;

  loader.load(
    modelPath,
    (gltf) => {
      const original = gltf.scene;

      const box = new THREE.Box3().setFromObject(original);
      const size = new THREE.Vector3();

      box.getSize(size);

      if (size.y === 0) {
        console.error('Invalid GLB size:', modelPath);
        return;
      }

      original.scale.setScalar(targetHeight / size.y);

      const scaledBox = new THREE.Box3().setFromObject(original);
      const center = new THREE.Vector3();

      scaledBox.getCenter(center);

      original.position.sub(center);
      original.position.y -= scaledBox.min.y;

      const wrapper = new THREE.Group();
      wrapper.add(original);

      for (let i = 0; i < count; i++) {
        const model = wrapper.clone(true);
        const position = positionFunction(i);

        model.position.set(
          position.x,
          position.y ?? 0,
          position.z
        );

        const randomScale = 1 + (Math.random() - 0.5) * 2 * scaleVariation;
        model.scale.multiplyScalar(randomScale);

        model.rotation.y = Math.random() * Math.PI * 2;

        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = castShadow;
            child.receiveShadow = receiveShadow;
          }
        });

        scene.add(model);

        if (isTree) {
          treeWind.push({
            model,
            baseRotation: model.rotation.z,
            offset: Math.random() * Math.PI * 2,
            speed: 0.3 + Math.random() * 0.5
          });
        }
      }

      console.log('Model loaded:', modelPath);
    },
    undefined,
    (error) => {
      console.error('GLB loading error:', modelPath, error);
    }
  );
}

// ========================================
// REALISTIC GLB TREES
// ========================================
loadForestModels(
  '/models/forest-tree.glb',
  26,
  10,
  () => {
    const side = Math.random() > 0.5 ? 1 : -1;

    return {
      x: side * (7 + Math.random() * 12),
      y: 0,
      z: -24 + Math.random() * 38
    };
  },
  { isTree: true, scaleVariation: 0.18 }
);

// ========================================
// BAMBOO GLB
// ========================================
loadForestModels(
  '/models/bamboo-clump.glb',
  20,
  7,
  () => {
    const side = Math.random() > 0.5 ? 1 : -1;

    return {
      x: side * (4.5 + Math.random() * 10),
      y: 0,
      z: -22 + Math.random() * 35
    };
  },
  { scaleVariation: 0.2 }
);

// ========================================
// REAL GRASS GLB
// ========================================
loadForestModels(
  '/models/real-grass.glb',
  95,
  0.42,
  () => {
    const side = Math.random() > 0.5 ? 1 : -1;

    return {
      x: side * (2.5 + Math.random() * 14),
      y: -0.02,
      z: -24 + Math.random() * 36
    };
  },
  {
    castShadow: false,
    receiveShadow: true,
    scaleVariation: 0.35
  }
);

// ========================================
// SUBTLE SUNBEAMS / LIGHT SHAFTS
// ========================================
const lightShafts = [];

function createLightShaft({ x, y, z, topRadius, bottomRadius, height, tiltZ, opacity, phase }) {
  const geo = new THREE.CylinderGeometry(
    topRadius,
    bottomRadius,
    height,
    24,
    1,
    true
  );

  const mat = new THREE.MeshBasicMaterial({
    color: 0xf5f0da,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  const shaft = new THREE.Mesh(geo, mat);
  shaft.position.set(x, y, z);
  shaft.rotation.z = tiltZ;
  shaft.rotation.x = 0.08;
  scene.add(shaft);

  lightShafts.push({
    mesh: shaft,
    baseOpacity: opacity,
    phase
  });
}

const shaftConfigs = [
  { x: -6.5, y: 7.5, z: -5, topRadius: 0.9, bottomRadius: 3.2, height: 14, tiltZ: -0.22, opacity: 0.022, phase: 0.2 },
  { x: 4.5,  y: 7.8, z: -7, topRadius: 1.0, bottomRadius: 3.5, height: 15, tiltZ: -0.24, opacity: 0.02,  phase: 1.9 }
];

shaftConfigs.forEach((cfg) => createLightShaft(cfg));

// ========================================
// FLOATING FOREST POLLEN / DUST PARTICLES
// ========================================
const particleCount = 150;
const particlePositions = new Float32Array(particleCount * 3);
const particleSeeds = new Float32Array(particleCount);

for (let i = 0; i < particleCount; i++) {
  particlePositions[i * 3] = (Math.random() - 0.5) * 30;
  particlePositions[i * 3 + 1] = 0.8 + Math.random() * 9.5;
  particlePositions[i * 3 + 2] = -22 + Math.random() * 34;
  particleSeeds[i] = Math.random() * Math.PI * 2;
}

const particleGeometry = new THREE.BufferGeometry();
particleGeometry.setAttribute(
  'position',
  new THREE.BufferAttribute(particlePositions, 3)
);

const particleMaterial = new THREE.PointsMaterial({
  color: 0xf4f0d8,
  size: 0.08,
  transparent: true,
  opacity: 0.6,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});

const forestParticles = new THREE.Points(particleGeometry, particleMaterial);
scene.add(forestParticles);

// ========================================
// SCATTERED FLYING BIRDS
// ========================================
const flyingBirds = [];

const birdMaterial = new THREE.MeshStandardMaterial({
  color: 0x26352c,
  roughness: 0.8,
  flatShading: true,
  side: THREE.DoubleSide
});

function createBird({
  startX,
  y,
  z,
  scale,
  speed,
  waveAmp,
  waveFreq,
  flapSpeed,
  phase
}) {
  const bird = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 6, 4),
    birdMaterial
  );
  body.scale.set(1.5, 0.65, 0.65);
  bird.add(body);

  const beak = new THREE.Mesh(
    new THREE.ConeGeometry(0.045, 0.12, 4),
    birdMaterial
  );
  beak.rotation.z = -Math.PI / 2;
  beak.position.x = 0.19;
  bird.add(beak);

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.lineTo(0.55, 0.15);
  wingShape.lineTo(0.35, 0);
  wingShape.lineTo(0.55, -0.13);
  wingShape.lineTo(0, -0.07);
  wingShape.closePath();

  const wingGeometry = new THREE.ShapeGeometry(wingShape);

  const leftWing = new THREE.Group();
  const leftMesh = new THREE.Mesh(wingGeometry, birdMaterial);
  leftMesh.scale.x = -1;
  leftWing.add(leftMesh);
  leftWing.position.set(-0.03, 0.03, 0.025);
  bird.add(leftWing);

  const rightWing = new THREE.Group();
  const rightMesh = new THREE.Mesh(wingGeometry, birdMaterial);
  rightWing.add(rightMesh);
  rightWing.position.set(0.03, 0.03, -0.025);
  bird.add(rightWing);

  bird.scale.setScalar(scale);
  bird.position.set(startX, y, z);

  scene.add(bird);

  flyingBirds.push({
    bird,
    leftWing,
    rightWing,
    startX,
    baseY: y,
    baseZ: z,
    speed,
    waveAmp,
    waveFreq,
    flapSpeed,
    phase
  });
}

const scatteredBirdConfigs = [
  { startX: -22, y: 9.2, z: -4.5, scale: 0.36, speed: 1.85, waveAmp: 0.24, waveFreq: 1.9, flapSpeed: 7.8, phase: 0.3 },
  { startX: -14, y: 7.6, z: -1.5, scale: 0.42, speed: 2.35, waveAmp: 0.32, waveFreq: 2.6, flapSpeed: 9.6, phase: 1.9 },
  { startX: -27, y: 10.4, z: -8.0, scale: 0.31, speed: 1.55, waveAmp: 0.18, waveFreq: 1.5, flapSpeed: 6.9, phase: 3.4 },
  { startX: -9,  y: 8.8, z: -6.2, scale: 0.35, speed: 2.05, waveAmp: 0.28, waveFreq: 2.2, flapSpeed: 8.7, phase: 4.8 },
  { startX: -19, y: 6.9, z: -3.2, scale: 0.39, speed: 2.55, waveAmp: 0.22, waveFreq: 3.1, flapSpeed: 10.4, phase: 2.6 },
  { startX: -25, y: 9.7, z: -2.0, scale: 0.33, speed: 1.72, waveAmp: 0.26, waveFreq: 1.8, flapSpeed: 7.4, phase: 5.5 },
  { startX: -12, y: 11.0, z: -9.5, scale: 0.29, speed: 1.48, waveAmp: 0.20, waveFreq: 1.6, flapSpeed: 6.5, phase: 1.1 }
];

scatteredBirdConfigs.forEach((cfg) => createBird(cfg));

// ========================================
// SUBTLE MOUSE PARALLAX
// ========================================
const pointerTarget = { x: 0, y: 0 };
const pointerCurrent = { x: 0, y: 0 };

window.addEventListener('pointermove', (event) => {
  const nx = (event.clientX / window.innerWidth) * 2 - 1;
  const ny = (event.clientY / window.innerHeight) * 2 - 1;
  pointerTarget.x = nx;
  pointerTarget.y = ny;
});

// ========================================
// ANIMATION
// ========================================
const timer = new THREE.Timer();
timer.connect(document);

const spanX = 44;
const posAttr = particleGeometry.attributes.position;

function animate() {
  requestAnimationFrame(animate);

  timer.update();

  const time = timer.getElapsed();

  pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.04;
  pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.04;

  const swayX = Math.sin(time * 0.12) * 0.18 + pointerCurrent.x * 0.45;
  const swayY = Math.sin(time * 0.2) * 0.04 - pointerCurrent.y * 0.25;

  camera.position.set(
    baseCameraPos.x + swayX,
    baseCameraPos.y + swayY,
    baseCameraPos.z
  );

  camera.lookAt(
    baseLookAt.x + pointerCurrent.x * 0.35,
    baseLookAt.y - pointerCurrent.y * 0.2,
    baseLookAt.z
  );

  treeWind.forEach((tree) => {
    tree.model.rotation.z =
      tree.baseRotation +
      Math.sin(time * tree.speed + tree.offset) * 0.008;
  });

  lightShafts.forEach((shaft) => {
    shaft.mesh.material.opacity =
      shaft.baseOpacity + Math.sin(time * 0.6 + shaft.phase) * 0.006;
  });

  for (let i = 0; i < particleCount; i++) {
    const seed = particleSeeds[i];
    const idx = i * 3;

    posAttr.array[idx] += Math.sin(time * 0.35 + seed) * 0.0025;
    posAttr.array[idx + 1] += Math.cos(time * 0.28 + seed * 1.3) * 0.0018;
    posAttr.array[idx + 2] += Math.sin(time * 0.22 + seed * 0.7) * 0.002;
  }
  posAttr.needsUpdate = true;

  flyingBirds.forEach((b) => {
    const rawX = b.startX + time * b.speed;
    const wrappedX = ((((rawX + 22) % spanX) + spanX) % spanX) - 22;

    const verticalWave = Math.sin(time * b.waveFreq + b.phase) * b.waveAmp;
    const depthDrift = Math.cos(time * (b.waveFreq * 0.65) + b.phase) * 0.35;

    b.bird.position.x = wrappedX;
    b.bird.position.y = b.baseY + verticalWave;
    b.bird.position.z = b.baseZ + depthDrift;

    b.bird.rotation.z =
      Math.cos(time * b.waveFreq + b.phase) * b.waveAmp * 0.45;

    const flap = Math.sin(time * b.flapSpeed + b.phase) * 0.68;
    b.leftWing.rotation.x = flap;
    b.rightWing.rotation.x = -flap;
  });

  renderer.render(scene, camera);
}

animate();

// ========================================
// RESPONSIVE RESIZE
// ========================================
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
});

// ========================================
// FOREST JOURNAL
// ========================================
const journalSheet = document.getElementById('journalSheet');
const journalText = document.getElementById('journalText');
const pageNumber = document.getElementById('pageNumber');
const pageLabel = document.getElementById('pageLabel');
const prevPageButton = document.getElementById('prevPage');
const nextPageButton = document.getElementById('nextPage');
const clearPageButton = document.getElementById('clearPage');
const downloadJournalButton = document.getElementById('downloadJournal');

const pageNames = [
  'Page One',
  'Page Two',
  'Page Three',
  'Page Four',
  'Page Five',
  'Page Six',
  'Page Seven',
  'Page Eight',
  'Page Nine',
  'Page Ten'
];

const STORAGE_KEY = 'forestJournalPages';

let journalPages = Array(10).fill('');

try {
  const savedPages = JSON.parse(localStorage.getItem(STORAGE_KEY));

  if (Array.isArray(savedPages)) {
    journalPages = Array.from(
      { length: 10 },
      (_, i) => savedPages[i] ?? ''
    );
  }
} catch (error) {
  console.error('Could not read journal data:', error);
}

let currentPage = 0;
let flipTimeout = null;

function saveJournal() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(journalPages));
  } catch (error) {
    console.error('Could not save journal:', error);
  }
}

function renderPageContent() {
  if (!journalText || !pageNumber || !pageLabel || !prevPageButton || !nextPageButton) {
    return;
  }

  journalText.value = journalPages[currentPage];
  journalText.scrollTop = 0;

  const formattedPage = String(currentPage + 1).padStart(2, '0');
  pageNumber.textContent = `${formattedPage} / 10`;
  pageLabel.textContent = pageNames[currentPage];

  prevPageButton.disabled = currentPage === 0;
  nextPageButton.disabled = currentPage === 9;
}

function showJournalPage(animateFlip = false) {
  if (!journalText || !pageNumber || !pageLabel || !prevPageButton || !nextPageButton) {
    console.error('Journal HTML elements were not found.');
    return;
  }

  if (!animateFlip || !journalSheet) {
    renderPageContent();
    return;
  }

  clearTimeout(flipTimeout);
  journalSheet.classList.add('is-turning');

  flipTimeout = setTimeout(() => {
    renderPageContent();
    journalSheet.classList.remove('is-turning');
  }, 150);
}

if (journalText) {
  journalText.addEventListener('input', () => {
    journalPages[currentPage] = journalText.value;
    saveJournal();
  });
}

if (prevPageButton) {
  prevPageButton.addEventListener('click', () => {
    if (currentPage > 0) {
      currentPage--;
      showJournalPage(true);
    }
  });
}

if (nextPageButton) {
  nextPageButton.addEventListener('click', () => {
    if (currentPage < 9) {
      currentPage++;
      showJournalPage(true);
    }
  });
}

if (clearPageButton) {
  clearPageButton.addEventListener('click', () => {
    if (!journalPages[currentPage]) return;
    journalPages[currentPage] = '';
    saveJournal();
    showJournalPage(true);
  });
}

if (downloadJournalButton) {
  downloadJournalButton.addEventListener('click', () => {
    const content = journalPages
      .map((text, idx) => {
        const title = `${pageNames[idx]} (${String(idx + 1).padStart(2, '0')} / 10)`;
        return `=== ${title} ===\n${text.trim() || '(Empty)'}`;
      })
      .join('\n\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'whispers-of-the-woods-journal.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });
}

showJournalPage(false);