import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { Sky } from "three/addons/objects/Sky.js";
import { applyResponsiveCamera } from './responsiveScene.js';
/* =====================================
   SCENE
===================================== */

const container = document.querySelector("#pondScene");

if (!container) {
  throw new Error("pondScene element is missing in pond.html");
}

const scene = new THREE.Scene();
scene.background = new THREE.Color("#f6a17e");
scene.fog = new THREE.FogExp2("#e49d7d", 0.011);

// Sunset sky
const sky = new Sky();
sky.scale.setScalar(450000);
scene.add(sky);

const skyUniforms = sky.material.uniforms;

skyUniforms["turbidity"].value = 10;
skyUniforms["rayleigh"].value = 2.2;
skyUniforms["mieCoefficient"].value = 0.006;
skyUniforms["mieDirectionalG"].value = 0.82;

// Sun near the horizon
const sunsetSun = new THREE.Vector3();

sunsetSun.setFromSphericalCoords(
  1,
  THREE.MathUtils.degToRad(88),
  THREE.MathUtils.degToRad(220)
);

skyUniforms["sunPosition"].value.copy(sunsetSun);

const camera = new THREE.PerspectiveCamera(
  48,
  container.clientWidth / container.clientHeight,
  0.1,
  250
);

camera.position.set(16, 12, 19);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

container.appendChild(renderer.domElement);

applyResponsiveCamera(camera, renderer, {
  desktopFov: 45,
  mobileFov: 62,
  desktopDistance: 5,
  mobileDistance: 9,
  lookAt: [0, 0, 0],
  maxPixelRatio: 1.5,
});

/* =====================================
   CAMERA CONTROL
===================================== */

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.045;
controls.target.set(-2, 1.5, 0);
controls.minDistance = 10;
controls.maxDistance = 40;
controls.zoomSpeed = 1.2;
controls.maxPolarAngle = Math.PI / 2.08;

/* =====================================
   WARM SUNSET LIGHTING
===================================== */

scene.add(
  new THREE.HemisphereLight(
    0xdce8ff,
    0x526044,
    1.8
  )
);

const sunlight = new THREE.DirectionalLight(
  0xffd0a0,
  1.8
);

sunlight.position.set(-35, 12, 20);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
sunlight.shadow.camera.left = -45;
sunlight.shadow.camera.right = 45;
sunlight.shadow.camera.top = 45;
sunlight.shadow.camera.bottom = -45;

scene.add(sunlight);

// Soft orange ambient glow
const sunsetGlow = new THREE.AmbientLight(
  0xff9875,
  0.35
);

scene.add(sunsetGlow);

/* =====================================
   GROUND & DISTANT MOUNTAIN RIDGES
===================================== */

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(180, 180),
  new THREE.MeshStandardMaterial({
    color: "#71875b",
    roughness: 1
  })
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.16;
ground.receiveShadow = true;

scene.add(ground);

function createMountainRidge({
  width = 160,
  depth = 34,
  baseHeight = 12,
  peakVariance = 4.5,
  position = [0, 0, -48],
  rotationY = 0,
  color = "#8a6d6b"
}) {
  const geo = new THREE.PlaneGeometry(width, depth, 96, 24);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);

    const nz = (vz + depth / 2) / depth;
    const ridgeProfile = Math.pow(1 - nz, 1.55);
    const noise =
      Math.sin(vx * 0.08 + rotationY * 3) * 0.55 +
      Math.cos(vx * 0.19 - rotationY * 2) * 0.3 +
      Math.sin(vx * 0.34) * 0.15;

    const h = Math.max(0, ridgeProfile * (baseHeight + noise * peakVariance)) - 0.8;
    pos.setY(i, h);
  }

  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 1,
    flatShading: false
  });

  const ridge = new THREE.Mesh(geo, mat);
  ridge.position.set(position[0], position[1], position[2]);
  ridge.rotation.y = rotationY;
  scene.add(ridge);
}

// Far sunset mountains along the horizon & right side
createMountainRidge({
  width: 190,
  depth: 36,
  baseHeight: 14.5,
  peakVariance: 5.2,
  position: [-10, 0, -56],
  rotationY: 0.12,
  color: "#9a7371"
});

createMountainRidge({
  width: 170,
  depth: 32,
  baseHeight: 10.5,
  peakVariance: 3.8,
  position: [26, 0, -34],
  rotationY: -0.68,
  color: "#7e6e65"
});

createMountainRidge({
  width: 150,
  depth: 28,
  baseHeight: 8.2,
  peakVariance: 3.0,
  position: [44, 0, -8],
  rotationY: -1.32,
  color: "#6d745c"
});

/* =====================================
   RIVER CURVE
===================================== */

const riverPoints = [
  new THREE.Vector3(4, 0, 35),
  new THREE.Vector3(2, 0, 27),
  new THREE.Vector3(4.5, 0, 19),
  new THREE.Vector3(3, 0, 11),
  new THREE.Vector3(5.5, 0, 3),
  new THREE.Vector3(3.5, 0, -5),
  new THREE.Vector3(5, 0, -13),
  new THREE.Vector3(3, 0, -21),
  new THREE.Vector3(5, 0, -29),
  new THREE.Vector3(3, 0, -37)
];

const riverCurve = new THREE.CatmullRomCurve3(riverPoints);

function createRiverGeometry(curve, width, segments = 160) {
  const vertices = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const point = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);

    const side = new THREE.Vector3(
      -tangent.z,
      0,
      tangent.x
    ).normalize();

    const left = point.clone().addScaledVector(side, width / 2);
    const right = point.clone().addScaledVector(side, -width / 2);

    vertices.push(
      left.x, 0.105, left.z,
      right.x, 0.105, right.z
    );

    uvs.push(t * 10, 0, t * 10, 1);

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
    "position",
    new THREE.Float32BufferAttribute(vertices, 3)
  );

  geometry.setAttribute(
    "uv",
    new THREE.Float32BufferAttribute(uvs, 2)
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

/* =====================================
   RIVER BED
===================================== */

const riverGeometry = createRiverGeometry(riverCurve, 5.2);

const riverBed = new THREE.Mesh(
  riverGeometry.clone(),
  new THREE.MeshStandardMaterial({
    color: "#344e3e",
    roughness: 1,
    side: THREE.DoubleSide
  })
);

riverBed.position.y = -0.07;
scene.add(riverBed);

/* =====================================
   WATER SURFACE
===================================== */

const waterMaterial = new THREE.MeshPhysicalMaterial({
  color: "#438d86",
  roughness: 0.12,
  metalness: 0.08,
  clearcoat: 1,
  clearcoatRoughness: 0.08,
  transparent: true,
  opacity: 0.91,
  side: THREE.DoubleSide
});

const river = new THREE.Mesh(
  riverGeometry,
  waterMaterial
);

river.position.y = 0.015;
river.receiveShadow = true;

scene.add(river);

/* =====================================
   RIVER BANK STONES
===================================== */

const stoneMaterial = new THREE.MeshStandardMaterial({
  color: "#999888",
  roughness: 0.92
});

const mossMaterial = new THREE.MeshStandardMaterial({
  color: "#63794a",
  roughness: 1
});

function createBankStone(position, size) {
  const rock = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1, 2),
    stoneMaterial
  );

  rock.position.copy(position);

  rock.scale.set(
    size * 1.3,
    size * 0.7,
    size
  );

  rock.rotation.set(
    Math.random() * 0.35,
    Math.random() * 3,
    Math.random() * 0.3
  );

  rock.castShadow = true;
  rock.receiveShadow = true;

  scene.add(rock);

  if (Math.random() > 0.42) {
    const moss = new THREE.Mesh(
      new THREE.SphereGeometry(size * 0.5, 12, 10),
      mossMaterial
    );

    moss.scale.set(1.25, 0.2, 0.9);

    moss.position.set(
      position.x,
      position.y + size * 0.58,
      position.z
    );

    scene.add(moss);
  }
}

for (let i = 0; i < 55; i++) {
  const t = i / 54;
  const point = riverCurve.getPointAt(t);
  const tangent = riverCurve.getTangentAt(t);

  const side = new THREE.Vector3(
    -tangent.z,
    0,
    tangent.x
  ).normalize();

  for (const direction of [-1, 1]) {
    const offset = THREE.MathUtils.randFloat(2.8, 3.8);

    const position = point.clone().addScaledVector(
      side,
      direction * offset
    );

    position.y = 0.16;

    createBankStone(
      position,
      THREE.MathUtils.randFloat(0.4, 0.95)
    );
  }
}

/* =====================================
   SMALL STONE PATH
===================================== */

const pathMaterial = new THREE.MeshStandardMaterial({
  color: "#aaa18c",
  roughness: 1
});

for (let i = 0; i < 34; i++) {
  const t = i / 33;
  const point = riverCurve.getPointAt(t);
  const tangent = riverCurve.getTangentAt(t);

  const side = new THREE.Vector3(
    -tangent.z,
    0,
    tangent.x
  ).normalize();

  for (const direction of [-1, 1]) {
    if (Math.random() > 0.72) continue;

    const pathStone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.52, 0.17, 8),
      pathMaterial
    );

    pathStone.position.copy(point);
    pathStone.position.addScaledVector(
      side,
      direction * THREE.MathUtils.randFloat(4.5, 5.3)
    );

    pathStone.position.y = 0.02;
    pathStone.rotation.y = Math.random();

    pathStone.scale.set(
      THREE.MathUtils.randFloat(0.8, 1.35),
      1,
      THREE.MathUtils.randFloat(0.8, 1.3)
    );

    pathStone.castShadow = true;
    pathStone.receiveShadow = true;

    scene.add(pathStone);
  }
}

/* =====================================
   GLB MODEL LOADER + DECODERS
===================================== */

const loader = new GLTFLoader();

const ktx2Loader = new KTX2Loader();

ktx2Loader.setTranscoderPath("/basis/");
ktx2Loader.detectSupport(renderer);

loader.setKTX2Loader(ktx2Loader);
loader.setMeshoptDecoder(MeshoptDecoder);

const MODEL_PATH = "/models/";

function loadGLB(filename) {
  return loader.loadAsync(MODEL_PATH + filename);
}

function fitModel(model, targetSize) {
  model.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();

  box.getSize(size);

  const maxDimension = Math.max(size.x, size.y, size.z);

  if (maxDimension > 0) {
    model.scale.multiplyScalar(targetSize / maxDimension);
  }

  model.updateMatrixWorld(true);

  const fittedBox = new THREE.Box3().setFromObject(model);
  const center = new THREE.Vector3();

  fittedBox.getCenter(center);

  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y -= fittedBox.min.y;

  model.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  return model;
}

async function addModel(filename, targetSize, position, rotationY = 0) {
  try {
    const gltf = await loadGLB(filename);
    const model = fitModel(gltf.scene, targetSize);

    model.position.x += position.x;
    model.position.y += position.y;
    model.position.z += position.z;
    model.rotation.y = rotationY;

    scene.add(model);

    return model;
  } catch (error) {
    console.error("Could not load:", filename, error);
    return null;
  }
}

/* =====================================
   JAPANESE VILLAGE HOUSES
===================================== */

addModel(
  "village-house.glb",
  7.5,
  { x: -15, y: 0, z: -8 },
  Math.PI * 0.15
);

addModel(
  "village-house.glb",
  7.5,
  { x: -15, y: 0, z: 7 },
  Math.PI * 0.15
);

/* =====================================
   DENSE BAMBOO FOREST + RIGHT BACKDROP
===================================== */

async function createBambooForest() {
  try {
    const gltf = await loadGLB("bamboo.glb");
    const bambooBase = fitModel(gltf.scene, 9);

    const bambooPositions = [
      // Dense forest behind the houses (left)
      [-30, -19], [-30, -14], [-30, -9],
      [-30, -4], [-30, 1], [-30, 6],
      [-30, 11], [-30, 16], [-30, 21],

      [-27, -21], [-27, -16], [-27, -11],
      [-27, -6], [-27, -1], [-27, 4],
      [-27, 9], [-27, 14], [-27, 19],

      [-24, -19], [-24, -13], [-24, -7],
      [-24, -1], [-24, 5], [-24, 11],
      [-24, 17],

      [-21, -17], [-21, -11], [-21, -5],
      [-21, 1], [-21, 13], [-21, 19],

      [-18, -20], [-18, -15],
      [-18, 17], [-18, 22],

      // Dense forest on the RIGHT & far-right horizon
      [19, -20], [19, -15], [19, -10],
      [19, -5], [19, 0], [19, 5],
      [19, 10], [19, 15], [19, 20],

      [22, -22], [22, -17], [22, -12],
      [22, -7], [22, -2], [22, 3],
      [22, 8], [22, 13], [22, 18],

      [25, -24], [25, -19], [25, -13], [25, -7],
      [25, -1], [25, 5], [25, 11], [25, 17],

      [28, -22], [28, -16], [28, -10], [28, -4],
      [28, 2], [28, 8], [28, 14],

      [32, -20], [32, -14], [32, -8], [32, -2],
      [32, 4], [32, 10],

      // Outer background
      [-14, -23], [-7, -24], [0, -24],
      [8, -23], [15, -21],
      [16, 21], [8, 23], [0, 23],
      [-9, 22]
    ];

    bambooPositions.forEach(([x, z], index) => {
      const bamboo = bambooBase.clone(true);
      const scale = 0.85 + (index % 5) * 0.09;
      bamboo.scale.multiplyScalar(scale);

      bamboo.position.set(
        x + (index % 2) * 0.8,
        0,
        z + (index % 3) * 0.5
      );

      bamboo.rotation.y = Math.random() * Math.PI * 2;
      scene.add(bamboo);
    });
  } catch (error) {
    console.error("Could not load bamboo.glb:", error);
  }
}

createBambooForest();

/* =====================================
   REAL GRASS
===================================== */

const grassPositions = [
  [-19, -9], [-18, -2], [-18, 6],
  [-16, 12], [-13, 14], [-9, 15],
  [-5, 13], [-2, 16], [8, -15],
  [11, -12], [14, -8], [17, -3],
  [17, 5], [15, 11], [11, 15],
  [7, 17], [-11, -15], [-5, -16],
  [1, -17], [19, 12], [-20, 15],
  [4, 13], [13, 17], [-8, 18]
];

grassPositions.forEach(([x, z], index) => {
  addModel(
    "real-grass.glb",
    1.8 + (index % 3) * 0.25,
    { x, y: 0, z },
    Math.random() * Math.PI * 2
  );
});

/* =====================================
   WILDFLOWERS AROUND THE RIVER & RIGHT BANK
===================================== */

async function addWildflowers() {
  try {
    const gltf = await loadGLB("wildflower-patch.glb");
    const original = gltf.scene;

    const flowerPositions = [
      [-5, 15], [-8, 11], [-6, 6],
      [-7, 0], [-6, -6], [-8, -12],
      [-9, -17], [10, 15], [11, 10],
      [10, 5], [11, -2], [10, -8],
      [9, -14], [13, -18], [-12, 17],
      [15, 17], [-15, -16], [16, -12],
      [14, -19], [18, -17], [21, -14]
    ];

    flowerPositions.forEach(([x, z], index) => {
      const flowers = fitModel(
        original.clone(true),
        2.8 + (index % 3) * 0.3
      );

      flowers.position.set(x, 0, z);
      flowers.rotation.y = Math.random() * Math.PI * 2;
      scene.add(flowers);
    });
  } catch (error) {
    console.error("Could not load wildflower-patch.glb:", error);
  }
}

addWildflowers();

/* =====================================
   SAKURA TREES
===================================== */

addModel(
  "sakura-tree.glb",
  10,
  { x: -17, y: 0, z: 8 },
  -0.3
);

addModel(
  "sakura-tree.glb",
  8.5,
  { x: -19, y: 0, z: -9 },
  0.5
);

addModel(
  "sakura-tree.glb",
  9.2,
  { x: 16, y: 0, z: -16 },
  0.8
);

/* =====================================
   STONE TORO LANTERNS
===================================== */

async function addToroAtRiver(t, direction) {
  const point = riverCurve.getPointAt(t);
  const tangent = riverCurve.getTangentAt(t);

  const side = new THREE.Vector3(
    -tangent.z,
    0,
    tangent.x
  ).normalize();

  const position = point.clone().addScaledVector(
    side,
    direction * 4.2
  );

  return addModel(
    "stone-toro.glb",
    2.8,
    {
      x: position.x,
      y: 0,
      z: position.z
    },
    direction === 1 ? 0.2 : -0.2
  );
}

[
  [0.13, -1],
  [0.3, 1],
  [0.48, -1],
  [0.66, 1],
  [0.83, -1],
  [0.94, 1]
].forEach(([t, direction]) => {
  addToroAtRiver(t, direction);
});

/* =====================================
   KOI CARP FISH
===================================== */

const koiFish = [];

async function createKoiFish() {
  try {
    const gltf = await loadGLB("koi-carp.glb");
    const original = gltf.scene;

    for (let i = 0; i < 10; i++) {
      const fish = fitModel(original.clone(true), 1.15);

      fish.position.y = 0.12;
      scene.add(fish);

      koiFish.push({
        model: fish,
        progress: i / 10,
        speed: THREE.MathUtils.randFloat(0.018, 0.032),
        sideOffset: THREE.MathUtils.randFloat(-1.2, 1.2)
      });
    }
  } catch (error) {
    console.error("Could not load koi-carp.glb:", error);
  }
}

createKoiFish();

/* =====================================
   WATER RIPPLE
===================================== */

const ripples = [];

for (let i = 0; i < 22; i++) {
  const ripple = new THREE.Mesh(
    new THREE.RingGeometry(0.1, 0.17, 32),
    new THREE.MeshBasicMaterial({
      color: "#d8eee5",
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide
    })
  );

  ripple.rotation.x = -Math.PI / 2;

  const point = riverCurve.getPointAt(Math.random());

  ripple.position.set(
    point.x + THREE.MathUtils.randFloat(-1.2, 1.2),
    0.135,
    point.z + THREE.MathUtils.randFloat(-1.2, 1.2)
  );

  ripple.userData.phase = Math.random() * Math.PI * 2;

  scene.add(ripple);
  ripples.push(ripple);
}

/* =====================================
   FLOATING SAKURA PETALS & DISTANT BIRDS
===================================== */

const petalCount = 260;
const petalPositions = new Float32Array(petalCount * 3);

for (let i = 0; i < petalCount; i++) {
  petalPositions[i * 3] = THREE.MathUtils.randFloat(-24, 24);
  petalPositions[i * 3 + 1] = THREE.MathUtils.randFloat(0.5, 11);
  petalPositions[i * 3 + 2] = THREE.MathUtils.randFloat(-24, 20);
}

const petalGeo = new THREE.BufferGeometry();
petalGeo.setAttribute("position", new THREE.BufferAttribute(petalPositions, 3));

const petalMat = new THREE.PointsMaterial({
  color: "#ffc5d6",
  size: 0.14,
  transparent: true,
  opacity: 0.85,
  depthWrite: false
});

const sakuraPetals = new THREE.Points(petalGeo, petalMat);
scene.add(sakuraPetals);

// Distant birds gliding across the upper sky
const birds = [];
const birdMat = new THREE.MeshBasicMaterial({
  color: "#5d3f44",
  side: THREE.DoubleSide
});

function createBird() {
  const birdGroup = new THREE.Group();
  const wingGeo = new THREE.PlaneGeometry(0.45, 0.14);

  const leftWing = new THREE.Mesh(wingGeo, birdMat);
  leftWing.position.set(-0.22, 0, 0);

  const rightWing = new THREE.Mesh(wingGeo, birdMat);
  rightWing.position.set(0.22, 0, 0);

  birdGroup.add(leftWing, rightWing);
  return { group: birdGroup, leftWing, rightWing };
}

for (let i = 0; i < 6; i++) {
  const bird = createBird();
  bird.group.position.set(
    THREE.MathUtils.randFloat(-18, 12),
    THREE.MathUtils.randFloat(8.5, 13.5),
    THREE.MathUtils.randFloat(-26, -12)
  );
  bird.group.rotation.x = Math.PI / 2.3;
  bird.phase = Math.random() * Math.PI * 2;
  bird.speed = THREE.MathUtils.randFloat(1.1, 1.7);

  scene.add(bird.group);
  birds.push(bird);
}

/* =====================================
   ANIMATION
===================================== */

const timer = new THREE.Timer();

function animate() {
  requestAnimationFrame(animate);

  timer.update();

  const delta = Math.min(timer.getDelta(), 0.05);
  const elapsed = timer.getElapsed();

  // Fish swimming
  koiFish.forEach((fish) => {
    fish.progress = (fish.progress + fish.speed * delta) % 1;

    const point = riverCurve.getPointAt(fish.progress);
    const tangent = riverCurve.getTangentAt(fish.progress);

    const side = new THREE.Vector3(
      -tangent.z,
      0,
      tangent.x
    ).normalize();

    const fishPosition = point.clone().addScaledVector(
      side,
      fish.sideOffset
    );

    fish.model.position.set(
      fishPosition.x,
      0.14 + Math.sin(elapsed * 2 + fish.progress * 10) * 0.025,
      fishPosition.z
    );

    fish.model.rotation.y = Math.atan2(tangent.x, tangent.z);
  });

  // Water ripples
  ripples.forEach((ripple) => {
    const phase = elapsed * 1.1 + ripple.userData.phase;
    const scale = 1 + (Math.sin(phase) + 1) * 0.6;

    ripple.scale.set(scale, scale, scale);
    ripple.material.opacity = 0.1 + (Math.sin(phase) + 1) * 0.07;
  });

  // Floating sakura petals
  const pArr = petalGeo.attributes.position.array;
  for (let i = 0; i < petalCount; i++) {
    const ix = i * 3;
    const iy = i * 3 + 1;
    const iz = i * 3 + 2;

    pArr[iy] -= 0.55 * delta;
    pArr[ix] += (0.35 + Math.sin(elapsed * 1.3 + i) * 0.25) * delta;
    pArr[iz] += Math.cos(elapsed + i) * 0.15 * delta;

    if (pArr[iy] < 0.2) {
      pArr[iy] = THREE.MathUtils.randFloat(9, 12);
      pArr[ix] = THREE.MathUtils.randFloat(-24, 18);
      pArr[iz] = THREE.MathUtils.randFloat(-24, 18);
    }
  }
  petalGeo.attributes.position.needsUpdate = true;

  // Distant birds flapping & drifting
  birds.forEach((bird) => {
    bird.group.position.x += bird.speed * delta;
    if (bird.group.position.x > 26) {
      bird.group.position.x = -26;
    }

    const flap = Math.sin(elapsed * 5.5 + bird.phase) * 0.45;
    bird.leftWing.rotation.y = flap;
    bird.rightWing.rotation.y = -flap;
  });

  controls.update();
  renderer.render(scene, camera);
}

animate();

/* =====================================
   RESIZE
===================================== */

window.addEventListener("resize", () => {
  const width = container.clientWidth;
  const height = container.clientHeight;

  if (!width || !height) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
});