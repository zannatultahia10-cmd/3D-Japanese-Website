import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { applyResponsiveCamera } from './responsiveScene.js';
/* =====================================
   1. SCENE, CAMERA & RENDERER
===================================== */

const canvas = document.querySelector('#libraryScene');

if (!canvas) {
  throw new Error('libraryScene element is missing in hobbies.html');
}

const scene = new THREE.Scene();
scene.background = new THREE.Color('#e8dec8');
scene.fog = new THREE.Fog('#e6d7be', 18, 52);

const camera = new THREE.PerspectiveCamera(
  48,
  window.innerWidth / window.innerHeight,
  0.1,
  120
);

camera.position.set(0.35, 2.05, 5.4);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

applyResponsiveCamera(camera, renderer, {
  desktopFov: 45,
  mobileFov: 62,
  desktopDistance: 5,
  mobileDistance: 9,
  lookAt: [0, 0, 0],
  maxPixelRatio: 1.5,
});

/* =====================================
   2. CAMERA CONTROLS
===================================== */

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.target.set(-0.25, 1.35, -1.5);
controls.minDistance = 2.2;
controls.maxDistance = 7.4;
controls.minPolarAngle = Math.PI * 0.28;
controls.maxPolarAngle = Math.PI * 0.54;
controls.minAzimuthAngle = -Math.PI * 0.34;
controls.maxAzimuthAngle = Math.PI * 0.32;

/* =====================================
   3. PROCEDURAL TEXTURES
===================================== */

function createWoodTexture(baseColor = '#7d5233', grainColor = '#56351f', repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 160; i++) {
    const y = Math.random() * 512;
    const h = 1 + Math.random() * 3.5;
    ctx.fillStyle = grainColor;
    ctx.globalAlpha = 0.08 + Math.random() * 0.14;
    ctx.fillRect(0, y, 512, h);
  }

  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#2d1a0e';
  for (let y = 0; y < 512; y += 128) {
    ctx.fillRect(0, y, 512, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

function createTatamiTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#a8a675';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? '#979563' : '#b7b585';
    ctx.globalAlpha = 0.45;
    ctx.fillRect(0, y, 512, 2);
  }

  for (let x = 0; x < 512; x += 8) {
    ctx.fillStyle = '#8b8858';
    ctx.globalAlpha = 0.12;
    ctx.fillRect(x, 0, 1, 512);
  }

  ctx.globalAlpha = 1;
  ctx.fillStyle = '#3c4534';
  ctx.fillRect(0, 0, 512, 16);
  ctx.fillRect(0, 496, 512, 16);
  ctx.fillRect(0, 0, 14, 512);
  ctx.fillRect(498, 0, 14, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 5);
  return tex;
}

function createWashiTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#fff6e4';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 400; i++) {
    ctx.strokeStyle = '#e7d5b5';
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 0.8;
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 28, y + (Math.random() - 0.5) * 28);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* =====================================
   4. MATERIALS
===================================== */

const woodWarmMat = new THREE.MeshStandardMaterial({
  map: createWoodTexture('#8a5a36', '#5c381f', 2, 2),
  roughness: 0.65,
  metalness: 0.04
});

const woodDarkMat = new THREE.MeshStandardMaterial({
  map: createWoodTexture('#4e311e', '#2c190e', 1, 1),
  roughness: 0.72,
  metalness: 0.05
});

const woodEngawaMat = new THREE.MeshStandardMaterial({
  map: createWoodTexture('#9b6d46', '#6b4628', 3, 1),
  roughness: 0.45,
  metalness: 0.06
});

const tatamiMat = new THREE.MeshStandardMaterial({
  map: createTatamiTexture(),
  roughness: 0.92
});

const washiGlowMat = new THREE.MeshStandardMaterial({
  map: createWashiTexture(),
  color: '#fff6e3',
  emissive: '#ffb969',
  emissiveIntensity: 0.72,
  roughness: 0.8
});

const shojiPaperMat = new THREE.MeshStandardMaterial({
  map: createWashiTexture(),
  color: '#fff9ed',
  emissive: '#ffe7c4',
  emissiveIntensity: 0.25,
  roughness: 0.85,
  transparent: true,
  opacity: 0.9
});

const plasterMat = new THREE.MeshStandardMaterial({
  color: '#e5dac7',
  roughness: 0.94
});

/* =====================================
   5. LIGHTING
===================================== */

scene.add(new THREE.HemisphereLight('#fff3dc', '#5b422d', 1.15));

const sunLight = new THREE.DirectionalLight('#ffe4b8', 3.1);
sunLight.position.set(4.5, 8.5, -14);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -10;
sunLight.shadow.camera.right = 10;
sunLight.shadow.camera.top = 10;
sunLight.shadow.camera.bottom = -6;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const doorwayBounce = new THREE.PointLight('#ffdfad', 2.2, 12, 1.5);
doorwayBounce.position.set(0, 2.2, -5.0);
scene.add(doorwayBounce);

const lanternLight1 = new THREE.PointLight('#ffad5a', 2.8, 10, 1.6);
lanternLight1.position.set(0, 3.15, -1.3);
lanternLight1.castShadow = true;
scene.add(lanternLight1);

const lanternLight2 = new THREE.PointLight('#ffad5a', 2.4, 9.5, 1.6);
lanternLight2.position.set(0, 3.15, 2.1);
scene.add(lanternLight2);

const deskLampLight = new THREE.PointLight('#ffaa55', 1.8, 5, 1.8);
deskLampLight.position.set(-0.95, 1.05, -0.8);
scene.add(deskLampLight);

/* =====================================
   6. ROOM ARCHITECTURE
===================================== */

const room = new THREE.Group();
scene.add(room);

const roomW = 8.4;
const roomH = 4.25;
const roomD = 11.2;

const floor = new THREE.Mesh(
  new THREE.BoxGeometry(roomW, 0.2, roomD),
  tatamiMat
);
floor.position.set(0, -0.1, 0.2);
floor.receiveShadow = true;
room.add(floor);

for (const side of [-1, 1]) {
  const sideWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, roomH, roomD + 0.4),
    plasterMat
  );
  sideWall.position.set(side * (roomW / 2 + 0.1), roomH / 2, 0.2);
  sideWall.receiveShadow = true;
  room.add(sideWall);

  const topBeam = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.22, roomD + 0.4),
    woodDarkMat
  );
  topBeam.position.set(side * (roomW / 2 - 0.05), roomH - 0.12, 0.2);
  room.add(topBeam);
}

const frontWall = new THREE.Mesh(
  new THREE.BoxGeometry(roomW + 0.4, roomH, 0.24),
  plasterMat
);
frontWall.position.set(0, roomH / 2, 6.2);
room.add(frontWall);

const ceilingBase = new THREE.Mesh(
  new THREE.PlaneGeometry(roomW + 0.4, roomD + 0.6),
  woodDarkMat
);
ceilingBase.rotation.x = Math.PI / 2;
ceilingBase.position.set(0, roomH, 0.2);
room.add(ceilingBase);

for (let z = -5.2; z <= 5.6; z += 1.35) {
  const crossBeam = new THREE.Mesh(
    new THREE.BoxGeometry(roomW, 0.16, 0.16),
    woodDarkMat
  );
  crossBeam.position.set(0, roomH - 0.08, z);
  room.add(crossBeam);
}

for (let x = -3.8; x <= 3.8; x += 0.38) {
  const slat = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.05, roomD + 0.2),
    woodWarmMat
  );
  slat.position.set(x, roomH - 0.025, 0.2);
  room.add(slat);
}

/* =====================================
   7. HANGING LANTERNS
===================================== */

function createHangingLantern(x, z) {
  const g = new THREE.Group();
  g.position.set(x, roomH, z);

  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.85, 8),
    woodDarkMat
  );
  cord.position.y = -0.425;
  g.add(cord);

  const shade = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.56, 0.52),
    washiGlowMat
  );
  shade.position.y = -1.05;
  g.add(shade);

  const frameSize = 0.56;
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(frameSize, 0.04, frameSize), woodDarkMat);
  topCap.position.y = -0.76;
  g.add(topCap);

  const botCap = new THREE.Mesh(new THREE.BoxGeometry(frameSize, 0.04, frameSize), woodDarkMat);
  botCap.position.y = -1.34;
  g.add(botCap);

  for (const cx of [-0.26, 0.26]) {
    for (const cz of [-0.26, 0.26]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.6, 0.035), woodDarkMat);
      post.position.set(cx, -1.05, cz);
      g.add(post);
    }
  }

  for (const ry of [-0.95, -1.15]) {
    const ribX1 = new THREE.Mesh(new THREE.BoxGeometry(frameSize, 0.022, 0.022), woodDarkMat);
    ribX1.position.set(0, ry, 0.265);
    const ribX2 = ribX1.clone();
    ribX2.position.z = -0.265;
    const ribZ1 = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, frameSize), woodDarkMat);
    ribZ1.position.set(0.265, ry, 0);
    const ribZ2 = ribZ1.clone();
    ribZ2.position.x = -0.265;
    g.add(ribX1, ribX2, ribZ1, ribZ2);
  }

  room.add(g);
  return g;
}

const lantern1 = createHangingLantern(0, -1.3);
const lantern2 = createHangingLantern(0, 2.1);

/* =====================================
   8. FLOOR-TO-CEILING BOOKSHELVES
===================================== */

const bookPalette = [
  '#8c3b36', '#3d5a6c', '#b57b3e', '#4c664a', '#6b4c5e',
  '#c9b38c', '#2f4550', '#9e5a44', '#5c5346', '#7d8c68',
  '#a64942', '#4a5d6e', '#d6c6a8'
];

const bookMaterials = bookPalette.map(
  (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.78 })
);

const ceramicMaterials = [
  new THREE.MeshStandardMaterial({ color: '#d9cfc1', roughness: 0.4 }),
  new THREE.MeshStandardMaterial({ color: '#5b7265', roughness: 0.35 }),
  new THREE.MeshStandardMaterial({ color: '#8f5b43', roughness: 0.45 })
];

function createFullHeightBookshelfBay(x, z, facingDir, bayWidth = 2.0) {
  const unit = new THREE.Group();
  unit.position.set(x, 0, z);
  unit.rotation.y = facingDir === 1 ? Math.PI / 2 : -Math.PI / 2;

  const height = roomH - 0.14;
  const depth = 0.5;

  const back = new THREE.Mesh(
    new THREE.BoxGeometry(bayWidth, height, 0.04),
    woodDarkMat
  );
  back.position.set(0, height / 2, -depth / 2 + 0.02);
  back.receiveShadow = true;
  unit.add(back);

  for (const s of [-1, 1]) {
    const upright = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, height, depth),
      woodWarmMat
    );
    upright.position.set(s * (bayWidth / 2 - 0.04), height / 2, 0);
    upright.castShadow = true;
    upright.receiveShadow = true;
    unit.add(upright);
  }

  const shelves = 7;
  const bottomMargin = 0.14;
  const usableH = height - bottomMargin - 0.1;

  for (let i = 0; i <= shelves; i++) {
    const sy = bottomMargin + (i / shelves) * usableH;
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(bayWidth - 0.12, 0.055, depth - 0.02),
      woodWarmMat
    );
    plank.position.set(0, sy, 0);
    plank.castShadow = true;
    plank.receiveShadow = true;
    unit.add(plank);

    if (i < shelves) {
      let cx = -bayWidth / 2 + 0.14;
      const maxX = bayWidth / 2 - 0.14;
      let bIdx = 0;

      while (cx < maxX - 0.05) {
        const decorRoll = Math.sin(z * 13.7 + i * 7.3 + bIdx * 3.1);

        if (decorRoll > 0.88 && cx + 0.28 < maxX) {
          const vase = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.085, 0.22, 14),
            ceramicMaterials[(i + bIdx) % ceramicMaterials.length]
          );
          vase.position.set(cx + 0.14, sy + 0.135, 0.02);
          vase.castShadow = true;
          unit.add(vase);
          cx += 0.3;
          bIdx++;
          continue;
        }

        const thick = 0.042 + ((bIdx * 7 + i * 3) % 4) * 0.014;
        const bHeight = 0.25 + ((bIdx * 5 + i * 2) % 5) * 0.036;
        const bDepth = 0.24 + ((bIdx + i) % 3) * 0.03;

        if (cx + thick > maxX) break;

        const book = new THREE.Mesh(
          new THREE.BoxGeometry(thick, bHeight, bDepth),
          bookMaterials[(bIdx * 3 + i * 5 + Math.abs(Math.round(z))) % bookMaterials.length]
        );
        book.position.set(
          cx + thick / 2,
          sy + 0.028 + bHeight / 2,
          0.03 + ((bIdx % 3) - 1) * 0.015
        );

        if (bIdx % 11 === 0) {
          book.rotation.z = -0.08;
        }

        book.castShadow = true;
        book.receiveShadow = true;
        unit.add(book);

        cx += thick + 0.008;
        bIdx++;
      }
    }
  }

  room.add(unit);
}

const bayZPositions = [-4.0, -1.95, 0.1, 2.15, 4.2];
bayZPositions.forEach((bz) => {
  createFullHeightBookshelfBay(-roomW / 2 + 0.28, bz, 1, 2.02);
  createFullHeightBookshelfBay(roomW / 2 - 0.28, bz, -1, 2.02);
});

/* =====================================
   9. BACK WALL: ENGAWA & SLIDING SHOJI DOORS
===================================== */

const backZ = -5.25;

const lintel = new THREE.Mesh(
  new THREE.BoxGeometry(roomW, 0.72, 0.26),
  plasterMat
);
lintel.position.set(0, roomH - 0.36, backZ);
room.add(lintel);

const lintelBeam = new THREE.Mesh(
  new THREE.BoxGeometry(roomW, 0.14, 0.3),
  woodDarkMat
);
lintelBeam.position.set(0, roomH - 0.74, backZ);
room.add(lintelBeam);

for (const px of [-3.65, 3.65]) {
  const post = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, roomH, 0.24),
    woodDarkMat
  );
  post.position.set(px, roomH / 2, backZ);
  room.add(post);
}

function createShojiDoor(x, z) {
  const door = new THREE.Group();
  door.position.set(x, 1.72, z);

  const w = 1.65;
  const h = 3.44;

  const topBar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.06), woodWarmMat);
  topBar.position.y = h / 2 - 0.04;
  const botBar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.32, 0.06), woodWarmMat);
  botBar.position.y = -h / 2 + 0.16;
  const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.06), woodWarmMat);
  leftBar.position.x = -w / 2 + 0.04;
  const rightBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.06), woodWarmMat);
  rightBar.position.x = w / 2 - 0.04;
  door.add(topBar, botBar, leftBar, rightBar);

  const paper = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, h - 0.36), shojiPaperMat);
  paper.position.y = 0.12;
  door.add(paper);

  for (let gx = -0.52; gx <= 0.52; gx += 0.34) {
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.025, h - 0.36, 0.03), woodWarmMat);
    v.position.set(gx, 0.12, 0.01);
    door.add(v);
  }
  for (let gy = -1.1; gy <= 1.5; gy += 0.36) {
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(w - 0.12, 0.025, 0.03), woodWarmMat);
    hBar.position.set(0, gy, 0.01);
    door.add(hBar);
  }

  room.add(door);
}

createShojiDoor(-2.82, backZ + 0.04);
createShojiDoor(2.82, backZ + 0.04);

const engawa = new THREE.Mesh(
  new THREE.BoxGeometry(roomW + 4, 0.22, 2.2),
  woodEngawaMat
);
engawa.position.set(0, -0.09, backZ - 1.15);
engawa.receiveShadow = true;
room.add(engawa);

/* =====================================
   10. CENTERPIECE: LOW READING TABLE, CUSHIONS & TEA SET
===================================== */

const centerTable = new THREE.Group();
centerTable.position.set(0, 0, -0.65);
room.add(centerTable);

const tableTop = new THREE.Mesh(
  new THREE.BoxGeometry(2.55, 0.09, 1.45),
  woodWarmMat
);
tableTop.position.y = 0.52;
tableTop.castShadow = true;
tableTop.receiveShadow = true;
centerTable.add(tableTop);

const tableTrim = new THREE.Mesh(
  new THREE.BoxGeometry(2.62, 0.04, 1.52),
  woodDarkMat
);
tableTrim.position.y = 0.49;
centerTable.add(tableTrim);

for (const lx of [-1.1, 1.1]) {
  for (const lz of [-0.56, 0.56]) {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.48, 0.11),
      woodDarkMat
    );
    leg.position.set(lx, 0.24, lz);
    leg.castShadow = true;
    centerTable.add(leg);
  }
}

function createZabuton(x, z, rotY, colorHex) {
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.9 });
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.11, 0.84), mat);
  cushion.position.set(x, 0.055, z);
  cushion.rotation.y = rotY;
  cushion.castShadow = true;
  cushion.receiveShadow = true;
  room.add(cushion);
}

createZabuton(-0.65, 0.65, 0.08, '#7d4a44');
createZabuton(0.65, 0.65, -0.06, '#646e50');
createZabuton(-0.65, -1.95, -0.07, '#646e50');
createZabuton(0.65, -1.95, 0.05, '#7d4a44');

const openBook = new THREE.Group();
openBook.position.set(0.38, 0.575, 0.12);
openBook.rotation.y = -0.18;
centerTable.add(openBook);

const bookCover = new THREE.Mesh(
  new THREE.BoxGeometry(0.52, 0.015, 0.36),
  new THREE.MeshStandardMaterial({ color: '#394b59', roughness: 0.75 })
);
openBook.add(bookCover);

const pageMat = new THREE.MeshStandardMaterial({ color: '#fbf3e2', roughness: 0.9 });
for (const s of [-0.125, 0.125]) {
  const p = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.33), pageMat);
  p.position.set(s, 0.012, 0);
  p.rotation.z = s < 0 ? 0.06 : -0.06;
  openBook.add(p);
}

[
  { y: 0.585, w: 0.36, d: 0.26, c: '#8f463d', r: 0.12 },
  { y: 0.625, w: 0.33, d: 0.24, c: '#48606e', r: -0.05 },
  { y: 0.662, w: 0.3, d: 0.22, c: '#b8945e', r: 0.18 }
].forEach((b) => {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(b.w, 0.038, b.d),
    new THREE.MeshStandardMaterial({ color: b.c, roughness: 0.8 })
  );
  m.position.set(-0.78, b.y, 0.22);
  m.rotation.y = b.r;
  m.castShadow = true;
  centerTable.add(m);
});

const tray = new THREE.Mesh(
  new THREE.BoxGeometry(0.64, 0.024, 0.42),
  woodDarkMat
);
tray.position.set(-0.18, 0.577, -0.22);
tray.rotation.y = 0.08;
tray.castShadow = true;
centerTable.add(tray);

const teapot = new THREE.Mesh(
  new THREE.SphereGeometry(0.095, 18, 14),
  new THREE.MeshStandardMaterial({ color: '#343b3d', roughness: 0.45, metalness: 0.2 })
);
teapot.scale.set(1.05, 0.78, 1.05);
teapot.position.set(-0.28, 0.645, -0.24);
teapot.castShadow = true;
centerTable.add(teapot);

const cupMat = new THREE.MeshStandardMaterial({ color: '#e6dccb', roughness: 0.42 });
const matchaMat = new THREE.MeshStandardMaterial({ color: '#5c7f43', roughness: 0.2 });

[
  [-0.04, -0.16],
  [-0.08, -0.32]
].forEach(([cx, cz]) => {
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.036, 0.072, 16), cupMat);
  cup.position.set(cx, 0.625, cz);
  cup.castShadow = true;
  centerTable.add(cup);

  const tea = new THREE.Mesh(new THREE.CircleGeometry(0.04, 14), matchaMat);
  tea.rotation.x = -Math.PI / 2;
  tea.position.set(cx, 0.656, cz);
  centerTable.add(tea);
});

const deskLamp = new THREE.Group();
deskLamp.position.set(-0.95, 0.565, -0.35);
centerTable.add(deskLamp);

const dlBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 16), woodDarkMat);
dlBase.position.y = 0.02;
const dlShade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.28, 18), washiGlowMat);
dlShade.position.y = 0.18;
deskLamp.add(dlBase, dlShade);

/* =====================================
   11. SUNLIT GARDEN, DETAILED BUSHES & VILLAGE MAILBOX
===================================== */

const garden = new THREE.Group();
scene.add(garden);

const gardenGround = new THREE.Mesh(
  new THREE.PlaneGeometry(60, 40),
  new THREE.MeshStandardMaterial({ color: '#648248', roughness: 1 })
);
gardenGround.rotation.x = -Math.PI / 2;
gardenGround.position.set(0, -0.35, -24);
gardenGround.receiveShadow = true;
garden.add(gardenGround);

// Stepping stones
const stepStoneMat = new THREE.MeshStandardMaterial({ color: '#a59e8d', roughness: 0.95 });
for (let i = 0; i < 6; i++) {
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.08, 12), stepStoneMat);
  st.position.set(Math.sin(i * 0.7) * 0.6, -0.31, -8.2 - i * 1.45);
  st.scale.set(1.2, 1, 0.85);
  garden.add(st);
}

// Organic, sculpted layered Japanese garden shrubs (instead of plain round balls)
const shrubLeafPalette = ['#3f6134', '#50753f', '#648a4a', '#2f4d28'];
const blossomAccentMat = new THREE.MeshStandardMaterial({
  color: '#f2b8c6',
  roughness: 0.85,
  flatShading: true
});

function createNaturalShrub(x, y, z, scale = 1, hasBlossoms = false) {
  const shrub = new THREE.Group();
  shrub.position.set(x, y, z);

  // Subtle woody stem base
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04 * scale, 0.07 * scale, 0.35 * scale, 6),
    woodDarkMat
  );
  stem.position.y = 0.15 * scale;
  shrub.add(stem);

  // Multi-clustered organic foliage puffs using flat-shaded icosahedrons
  const clusterOffsets = [
    [0, 0.38, 0, 0.55, 0.42, 0.52],
    [-0.36, 0.28, 0.18, 0.42, 0.32, 0.4],
    [0.38, 0.3, -0.14, 0.44, 0.34, 0.38],
    [0.08, 0.52, -0.18, 0.38, 0.3, 0.36],
    [-0.18, 0.32, -0.28, 0.36, 0.28, 0.35]
  ];

  clusterOffsets.forEach(([ox, oy, oz, sx, sy, sz], idx) => {
    const mat = new THREE.MeshStandardMaterial({
      color: shrubLeafPalette[idx % shrubLeafPalette.length],
      roughness: 0.88,
      flatShading: true
    });
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mat);
    puff.position.set(ox * scale, oy * scale, oz * scale);
    puff.scale.set(sx * scale, sy * scale, sz * scale);
    puff.rotation.set(idx * 0.5, idx * 1.1, idx * 0.3);
    puff.castShadow = true;
    puff.receiveShadow = true;
    shrub.add(puff);
  });

  // Optional tiny spring blossoms on top
  if (hasBlossoms) {
    for (let b = 0; b < 5; b++) {
      const bud = new THREE.Mesh(new THREE.DodecahedronGeometry(0.07 * scale, 0), blossomAccentMat);
      bud.position.set(
        Math.cos(b * 1.3) * 0.32 * scale,
        (0.55 + (b % 2) * 0.1) * scale,
        Math.sin(b * 1.3) * 0.28 * scale
      );
      shrub.add(bud);
    }
  }

  garden.add(shrub);
}

const shrubConfigs = [
  [-2.5, -0.35, -8.3, 1.05, true],
  [-3.8, -0.35, -9.6, 1.25, false],
  [-2.1, -0.35, -10.8, 0.9, true],
  [-3.3, -0.35, -12.4, 1.35, false],
  [2.3, -0.35, -8.5, 1.0, false],
  [3.6, -0.35, -9.8, 1.3, true],
  [2.0, -0.35, -11.2, 0.95, false],
  [3.4, -0.35, -12.6, 1.25, true],
  [-1.2, -0.35, -13.8, 1.15, false],
  [1.4, -0.35, -14.2, 1.2, false]
];

shrubConfigs.forEach(([sx, sy, sz, sc, bl]) => {
  createNaturalShrub(sx, sy, sz, sc, bl);
});

// Bamboo stalks visible in the garden
const bambooMat = new THREE.MeshStandardMaterial({ color: '#6c8a47', roughness: 0.75 });
[-4.2, -3.5, -2.9, 3.1, 3.8, 4.5].forEach((bx, idx) => {
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 7.5, 8), bambooMat);
  stalk.position.set(bx, 3.2, -10.5 - (idx % 3) * 1.6);
  garden.add(stalk);
});

/* =====================================
   12. GLB MODELS: VILLAGE-MAILBOX & SAKURA TREE
===================================== */

const loader = new GLTFLoader();
const ktx2Loader = new KTX2Loader();
ktx2Loader.setTranscoderPath('/basis/');
ktx2Loader.detectSupport(renderer);
loader.setKTX2Loader(ktx2Loader);
loader.setMeshoptDecoder(MeshoptDecoder);

function fitAndPlaceGLB(model, targetHeight, position, rotationY = 0) {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  box.getSize(size);

  if (size.y > 0) {
    model.scale.multiplyScalar(targetHeight / size.y);
  }

  model.updateMatrixWorld(true);
  const fittedBox = new THREE.Box3().setFromObject(model);
  const center = new THREE.Vector3();
  fittedBox.getCenter(center);

  model.position.set(
    position.x - center.x,
    position.y - fittedBox.min.y,
    position.z - center.z
  );
  model.rotation.y = rotationY;

  model.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  garden.add(model);
}

// Add village-mailbox.glb just outside the window on the left side by the veranda
loader.load(
  '/models/village-mailbox.glb',
  (gltf) => {
    fitAndPlaceGLB(
      gltf.scene,
      1.35,
      { x: -1.45, y: -0.35, z: -7.55 },
      0.35
    );
  },
  undefined,
  (err) => {
    console.warn('Could not load village-mailbox.glb:', err);
  }
);

// Sakura trees outside in the sunlit garden
loader.load(
  '/models/sakura-tree.glb',
  (gltf) => {
    const baseTree = gltf.scene;
    fitAndPlaceGLB(
      baseTree.clone(true),
      5.6,
      { x: -2.6, y: -0.35, z: -11.5 },
      0.4
    );
    fitAndPlaceGLB(
      baseTree.clone(true),
      6.2,
      { x: 2.7, y: -0.35, z: -12.6 },
      -0.6
    );
  },
  undefined,
  () => {}
);

/* =====================================
   13. SUNBEAMS & DUST MOTES
===================================== */

const sunbeamGroup = new THREE.Group();
scene.add(sunbeamGroup);

const beamMat = new THREE.MeshBasicMaterial({
  color: '#ffe9be',
  transparent: true,
  opacity: 0.055,
  side: THREE.DoubleSide,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});

[
  { x: -0.8, y: 1.8, z: -3.2, w: 1.8 },
  { x: 0.7, y: 1.9, z: -2.8, w: 2.1 }
].forEach((b) => {
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(b.w, 6.5), beamMat);
  beam.position.set(b.x, b.y, b.z);
  beam.rotation.x = -0.58;
  beam.rotation.y = 0.22;
  sunbeamGroup.add(beam);
});

const moteCount = 120;
const motePositions = new Float32Array(moteCount * 3);

for (let i = 0; i < moteCount; i++) {
  motePositions[i * 3] = THREE.MathUtils.randFloat(-3.2, 3.2);
  motePositions[i * 3 + 1] = THREE.MathUtils.randFloat(0.4, 3.6);
  motePositions[i * 3 + 2] = THREE.MathUtils.randFloat(-4.8, 3.2);
}

const moteGeo = new THREE.BufferGeometry();
moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));

const moteMat = new THREE.PointsMaterial({
  color: '#fff0cc',
  size: 0.042,
  transparent: true,
  opacity: 0.65,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});

const dustMotes = new THREE.Points(moteGeo, moteMat);
scene.add(dustMotes);

/* =====================================
   14. RIGHT SIDE BOOK LIST & POPUP DETAILS
===================================== */

/* =====================================
   14. RIGHT SIDE BOOK LIST & POPUP DETAILS (WITH LOCALSTORAGE SAVE)
===================================== */

const STORAGE_KEY = 'japanese_library_books_v1';

const defaultBooksData = [
  {
    id: 'book-1',
    title: 'Norwegian Wood',
    author: 'Haruki Murakami',
    genre: 'Literary Fiction',
    description:
      'A nostalgic, bittersweet story set in late-1960s Tokyo exploring memory, quiet grief, youth, and human connection.',
    quote: '“Memories warm you up from the inside. But they also tear you apart.”'
  },
  {
    id: 'book-2',
    title: 'Before the Coffee Gets Cold',
    author: 'Toshikazu Kawaguchi',
    genre: 'Magical Realism',
    description:
      'In a small back-alley café in Tokyo, visitors can travel back in time—as long as they return before their cup of coffee goes cold.',
    quote: '“At the very least, if the present can be changed, the future can also be changed.”'
  },
  {
    id: 'book-3',
    title: 'The Book of Tea',
    author: 'Kakuzō Okakura',
    genre: 'Philosophy & Culture',
    description:
      'A classic meditation on Japanese aesthetics, Zen simplicity, mindfulness, and how a humble cup of tea reflects harmony with nature.',
    quote: '“In the liquid amber within the ivory-porcelain, the initiated may touch the sweet reticence of Confucius.”'
  },
  {
    id: 'book-4',
    title: 'Sweet Bean Paste',
    author: 'Durian Sukegawa',
    genre: 'Contemporary Fiction',
    description:
      'A gentle tale about a dorayaki shopkeeper and an elderly woman whose quiet craft of making red bean paste changes both of their lives.',
    quote: '“We are born in order to see and listen to the world.”'
  },
  {
    id: 'book-5',
    title: 'Kokoro',
    author: 'Natsume Sōseki',
    genre: 'Japanese Classic',
    description:
      'An introspective masterpiece examining friendship, isolation, and the shifting values between Meiji-era tradition and modernity.',
    quote: '“Loneliness is the price we have to pay for being born in this modern age.”'
  },
  {
    id: 'book-6',
    title: 'In Praise of Shadows',
    author: 'Jun’ichirō Tanizaki',
    genre: 'Aesthetics & Design',
    description:
      'An essay celebrating subtle dim light, natural wood grain, shoji screens, and the quiet beauty hidden in shadows.',
    quote: '“Were it not for shadows, there would be no beauty.”'
  }
];

function loadSavedBooks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...defaultBooksData];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : [...defaultBooksData];
  } catch {
    return [...defaultBooksData];
  }
}

function saveBooksToStorage(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (err) {
    console.warn('Could not save books to localStorage:', err);
  }
}

let booksData = loadSavedBooks();
let activeBookId = null;

const bookListEl = document.querySelector('#bookList');
const toggleAddBookBtn = document.querySelector('#toggleAddBookBtn');
const addBookForm = document.querySelector('#addBookForm');
const cancelAddBookBtn = document.querySelector('#cancelAddBookBtn');
const newBookTitleInput = document.querySelector('#newBookTitle');
const newBookAuthorInput = document.querySelector('#newBookAuthor');
const newBookGenreInput = document.querySelector('#newBookGenre');
const newBookDescInput = document.querySelector('#newBookDesc');
const newBookQuoteInput = document.querySelector('#newBookQuote');

const modalBackdrop = document.querySelector('#bookModalBackdrop');
const modalCloseBtn = document.querySelector('#modalCloseBtn');
const modalGenreEl = document.querySelector('#modalBookGenre');
const modalTitleEl = document.querySelector('#modalBookTitle');
const modalAuthorEl = document.querySelector('#modalBookAuthor');
const modalDescEl = document.querySelector('#modalBookDesc');
const modalQuoteEl = document.querySelector('#modalBookQuote');

function openBookModal(book) {
  activeBookId = book.id;
  modalGenreEl.textContent = book.genre || 'Reading Notes';
  modalTitleEl.textContent = book.title;
  modalAuthorEl.textContent = `by ${book.author}`;
  modalDescEl.textContent = book.description;
  modalQuoteEl.textContent = book.quote || '';
  modalQuoteEl.style.display = book.quote ? 'block' : 'none';
  modalBackdrop.classList.add('open');
  modalBackdrop.setAttribute('aria-hidden', 'false');
}

function closeBookModal() {
  activeBookId = null;
  modalBackdrop.classList.remove('open');
  modalBackdrop.setAttribute('aria-hidden', 'true');
}

function renderBookList() {
  if (!bookListEl) return;
  bookListEl.innerHTML = '';

  booksData.forEach((book) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'book-item-btn';
    btn.innerHTML = `
      <span class="book-item-info">
        <span class="book-item-title">${book.title}</span>
        <span class="book-item-author">${book.author}</span>
      </span>
      <span class="book-item-arrow">↗</span>
    `;
    btn.addEventListener('click', () => openBookModal(book));
    li.appendChild(btn);
    bookListEl.appendChild(li);
  });
}

if (toggleAddBookBtn && addBookForm) {
  toggleAddBookBtn.addEventListener('click', () => {
    addBookForm.hidden = !addBookForm.hidden;
    if (!addBookForm.hidden) {
      newBookTitleInput?.focus();
    }
  });
}

if (cancelAddBookBtn && addBookForm) {
  cancelAddBookBtn.addEventListener('click', () => {
    addBookForm.reset();
    addBookForm.hidden = true;
  });
}

if (addBookForm) {
  addBookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = newBookTitleInput?.value.trim();
    const author = newBookAuthorInput?.value.trim();
    const genre = newBookGenreInput?.value.trim() || 'Personal Pick';
    const description = newBookDescInput?.value.trim();
    const rawQuote = newBookQuoteInput?.value.trim();
    const quote = rawQuote
      ? (rawQuote.startsWith('“') ? rawQuote : `“${rawQuote}”`)
      : '';

    if (!title || !author || !description) return;

    const newBook = {
      id: `book-${Date.now()}`,
      title,
      author,
      genre,
      description,
      quote
    };

    booksData = [newBook, ...booksData];
    saveBooksToStorage(booksData);
    renderBookList();

    addBookForm.reset();
    addBookForm.hidden = true;
  });
}

renderBookList();

if (modalCloseBtn) {
  modalCloseBtn.addEventListener('click', closeBookModal);
}

if (modalBackdrop) {
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) {
      closeBookModal();
    }
  });
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeBookModal();
  }
});

/* =====================================
   15. ANIMATION LOOP & RESIZE
===================================== */

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

   lanternLight1.intensity = 2.75 + Math.sin(elapsed * 3.8) * 0.35;
lanternLight2.intensity = 2.35 + Math.cos(elapsed * 3.4) * 0.3;
deskLampLight.intensity = 1.75 + Math.sin(elapsed * 4.5) * 0.25;

  lantern1.rotation.z = Math.sin(elapsed * 1.4) * 0.035;
  lantern2.rotation.z = Math.cos(elapsed * 1.2) * 0.03;

  const arr = moteGeo.attributes.position.array;
  for (let i = 0; i < moteCount; i++) {
    const ix = i * 3;
    const iy = i * 3 + 1;
    const iz = i * 3 + 2;

   arr[iy] += Math.sin(elapsed * 1.5 + i) * 0.22 * delta;
arr[ix] += Math.cos(elapsed * 1.2 + i) * 0.28 * delta;
arr[iz] += Math.sin(elapsed * 1.1 + i) * 0.2 * delta;
  }
  moteGeo.attributes.position.needsUpdate = true;

  controls.update();
  renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});