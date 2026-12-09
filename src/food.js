
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { applyResponsiveCamera } from './responsiveScene.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
// ============================================
// 1. SCENE SETUP
// ============================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x081326);
scene.fog = new THREE.Fog(0x10182c, 38, 95);
const camera = new THREE.PerspectiveCamera(
  48,
  window.innerWidth / window.innerHeight,
  0.1,
  150
);

camera.position.set(0, 9, 23);
camera.lookAt(0, 4, -12);

const canvas = document.querySelector('#foodScene');

if (!canvas) {
  throw new Error('foodScene canvas not found');
}

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

applyResponsiveCamera(camera, renderer, {
  desktopFov: 45,
  mobileFov: 62,
  desktopDistance: 5,
  mobileDistance: 9,
  lookAt: [0, 0, 0],
  maxPixelRatio: 1.5,
});

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 4, -12);
controls.enableDamping = true;
controls.dampingFactor = 0.04;
controls.minDistance = 12;
controls.maxDistance = 42;
controls.maxPolarAngle = Math.PI / 2.05;

// ============================================
// ============================================
// NIGHT LIGHTING
// ============================================

// Cool moonlight
scene.add(
  new THREE.HemisphereLight(
    0x9bb9e8,
    0x171326,
    1.1
  )
);

// Moon directional light
const moonLight = new THREE.DirectionalLight(
  0xa8c8ff,
  2.0
);

moonLight.position.set(-12, 25, -15);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(2048, 2048);
scene.add(moonLight);

// Soft night ambient light
scene.add(
  new THREE.AmbientLight(0x7186bd, 0.45)
);

// Moon in the sky
const moon = new THREE.Mesh(
  new THREE.SphereGeometry(2.2, 32, 32),
  new THREE.MeshBasicMaterial({
    color: 0xfff1ce
  })
);

moon.position.set(-17, 19, -35);
scene.add(moon);

// Moon glow
const moonGlow = new THREE.PointLight(
  0x9bbcff,
  3,
  45
);

moonGlow.position.copy(moon.position);
scene.add(moonGlow);

// ============================================
// 3. MATERIALS
// ============================================

const material = {
  darkWood: new THREE.MeshStandardMaterial({ color: 0x30221d }),
  wood: new THREE.MeshStandardMaterial({ color: 0x70442c }),
  lightWood: new THREE.MeshStandardMaterial({ color: 0xa36b43 }),
  plank: new THREE.MeshStandardMaterial({ color: 0xb17b50 }),
  roof: new THREE.MeshStandardMaterial({ color: 0x343b43 }),
  roofEdge: new THREE.MeshStandardMaterial({ color: 0x202b35 }),
  cream: new THREE.MeshStandardMaterial({ color: 0xe8d6b8 }),
  glass: new THREE.MeshStandardMaterial({
    color: 0x9bb9bd,
    transparent: true,
    opacity: 0.35
  }),
  red: new THREE.MeshStandardMaterial({ color: 0xc83b27 }),
  lantern: new THREE.MeshStandardMaterial({
    color: 0xff5b26,
    emissive: 0xc52d0c,
    emissiveIntensity: 0.8
  }),
  stone: new THREE.MeshStandardMaterial({ color: 0x77736b }),
  road: new THREE.MeshStandardMaterial({ color: 0x9b9385 }),
  grass: new THREE.MeshStandardMaterial({ color: 0x617d4f }),
  pink: new THREE.MeshStandardMaterial({ color: 0xf2a9c1 }),
  palePink: new THREE.MeshStandardMaterial({ color: 0xffd1dc }),
  white: new THREE.MeshStandardMaterial({ color: 0xfff2df }),
  rice: new THREE.MeshStandardMaterial({ color: 0xfff5df }),
  green: new THREE.MeshStandardMaterial({ color: 0x568344 }),
  darkGreen: new THREE.MeshStandardMaterial({ color: 0x294b32 }),
  yellow: new THREE.MeshStandardMaterial({ color: 0xe8b94e }),
  orange: new THREE.MeshStandardMaterial({ color: 0xd67a36 }),
  brown: new THREE.MeshStandardMaterial({ color: 0x92502d }),
  black: new THREE.MeshStandardMaterial({ color: 0x222321 }),
  soup: new THREE.MeshStandardMaterial({ color: 0xc87935 }),
  salmon: new THREE.MeshStandardMaterial({ color: 0xe68b68 })
};

// ============================================
// 4. BASIC HELPERS
// ============================================

function addBox(parent, w, h, d, mat, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    mat
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addCylinder(parent, rt, rb, h, mat, x, y, z, segments = 12) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(rt, rb, h, segments),
    mat
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addSphere(parent, radius, mat, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 12, 10),
    mat
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

// ============================================
// 5. PROCEDURAL TEXTURES
// ============================================

function makeWoodTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;

  const ctx = c.getContext('2d');
  ctx.fillStyle = '#75472f';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 64) {
    ctx.fillStyle = y % 128 === 0 ? '#865638' : '#65402c';
    ctx.fillRect(0, y, 512, 5);

    for (let x = 0; x < 512; x += 5) {
      ctx.fillStyle = `rgba(35,18,10,${Math.random() * 0.12})`;
      ctx.fillRect(x, y, 2, 64);
    }
  }

  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);

  return texture;
}

function makeStoneTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;

  const ctx = c.getContext('2d');
  ctx.fillStyle = '#aaa294';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 1800; i++) {
    const shade = 100 + Math.random() * 90;
    ctx.fillStyle = `rgba(${shade},${shade - 5},${shade - 15},0.16)`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const woodTexture = makeWoodTexture();
const stoneTexture = makeStoneTexture();

const woodMaterial = new THREE.MeshStandardMaterial({
  map: woodTexture,
  roughness: 0.85
});

const stoneMaterial = new THREE.MeshStandardMaterial({
  map: stoneTexture,
  roughness: 0.95
});

// ============================================
// 6. GROUND AND STONE STREET
// ============================================

// Ground
addBox(scene, 65, 0.5, 90, material.grass, 0, -0.4, -7);

// Main stone road
addBox(scene, 9, 0.12, 80, stoneMaterial, 0, -0.04, -7);

// Side gravel strips
addBox(scene, 1.4, 0.08, 80, material.stone, -5.2, 0, -7);
addBox(scene, 1.4, 0.08, 80, material.stone, 5.2, 0, -7);

// Stone pavement tiles
for (let z = -45; z < 32; z += 1.8) {
  for (let x = -4.35; x <= 4.35; x += 1.8) {
    addBox(
      scene,
      1.72,
      0.035,
      1.68,
      new THREE.MeshStandardMaterial({
        color: Math.random() > 0.5 ? 0xb6ad9d : 0x9f9687
      }),
      x,
      0.035,
      z
    );
  }
}

// Sidewalk stone borders
for (const side of [-1, 1]) {
  addBox(scene, 0.35, 0.2, 80, material.cream, side * 4.7, 0.04, -7);
}

// ============================================
// 7. SHOP INFORMATION
// ============================================

const shopData = [
  {
    name: 'RAMEN HOUSE',
    category: 'Japanese Noodles',
    description: 'Traditional Japanese ramen with rich broth and delicious toppings.',
    items: ['Classic Ramen', 'Miso Ramen', 'Spicy Ramen', 'Chicken Ramen', 'Seafood Ramen']
  },
  {
    name: 'SUSHI BAR',
    category: 'Japanese Sushi',
    description: 'Fresh sushi made with Japanese rice and delicious fillings.',
    items: ['Salmon Sushi', 'Tuna Sushi', 'Avocado Roll', 'Shrimp Sushi', 'California Roll']
  },
  {
    name: 'TAKOYAKI',
    category: 'Japanese Street Food',
    description: 'Popular Japanese street food made with round savory batter balls.',
    items: ['Classic Takoyaki', 'Cheese Takoyaki', 'Octopus Takoyaki', 'Spicy Takoyaki', 'Mayo Takoyaki']
  },
  {
    name: 'DANGO HOUSE',
    category: 'Japanese Sweets',
    description: 'Soft and chewy Japanese rice dumplings served on bamboo skewers.',
    items: ['Mitarashi Dango', 'Pink Dango', 'Green Dango', 'Anko Dango', 'Three Color Dango']
  },
  {
    name: 'MATCHA CAFE',
    category: 'Japanese Tea',
    description: 'Traditional Japanese matcha drinks and desserts.',
    items: ['Matcha Latte', 'Iced Matcha', 'Matcha Tea', 'Matcha Float', 'Matcha Parfait']
  },
  {
    name: 'BENTO SHOP',
    category: 'Japanese Meals',
    description: 'Japanese lunch boxes with rice, vegetables and side dishes.',
    items: ['Chicken Bento', 'Salmon Bento', 'Vegetable Bento', 'Katsu Bento', 'Teriyaki Bento']
  },
  {
    name: 'ONIGIRI',
    category: 'Japanese Rice Balls',
    description: 'Japanese rice balls wrapped with seaweed and savory fillings.',
    items: ['Salmon Onigiri', 'Tuna Onigiri', 'Ume Onigiri', 'Seaweed Onigiri', 'Chicken Onigiri']
  },
  {
    name: 'WAGASHI',
    category: 'Traditional Sweets',
    description: 'Beautiful traditional Japanese sweets made for tea time.',
    items: ['Sakura Mochi', 'Nerikiri', 'Daifuku', 'Yokan', 'Kusa Mochi']
  },
  {
    name: 'TEMPURA',
    category: 'Japanese Fried Food',
    description: 'Crispy Japanese tempura made with a light batter.',
    items: ['Shrimp Tempura', 'Pumpkin Tempura', 'Sweet Potato Tempura', 'Vegetable Tempura', 'Fish Tempura']
  },
  {
    name: 'MOCHI CORNER',
    category: 'Japanese Rice Cakes',
    description: 'Soft Japanese mochi with sweet fillings and colorful flavors.',
    items: ['Strawberry Mochi', 'Matcha Mochi', 'Chocolate Mochi', 'Red Bean Mochi', 'Mango Mochi']
  },
  {
    name: 'YAKITORI',
    category: 'Japanese Grill',
    description: 'Japanese grilled skewers with a delicious glaze.',
    items: ['Chicken Yakitori', 'Negima Skewer', 'Mushroom Skewer', 'Beef Skewer', 'Vegetable Skewer']
  },
  {
    name: 'TAIYAKI',
    category: 'Japanese Street Dessert',
    description: 'Fish-shaped Japanese cakes with sweet fillings.',
    items: ['Red Bean Taiyaki', 'Custard Taiyaki', 'Chocolate Taiyaki', 'Matcha Taiyaki', 'Strawberry Taiyaki']
  }
];

// ============================================
// 8. JAPANESE SHOP SIGNS
// ============================================

function makeSignTexture(text) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;

  const ctx = c.getContext('2d');

  ctx.fillStyle = '#38251d';
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = '#c99b61';
  ctx.lineWidth = 12;
  ctx.strokeRect(10, 10, 1004, 236);

  ctx.fillStyle = '#fff0d3';
  ctx.font = 'bold 88px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 512, 128, 940);

  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// ============================================
// 9. LANTERNS
// ============================================

function createLantern(parent, x, y, z, scale = 1) {
  const group = new THREE.Group();

  addCylinder(group, 0.27, 0.27, 0.08, material.darkWood, 0, 0.48, 0);
  addCylinder(group, 0.23, 0.23, 0.72, material.lantern, 0, 0, 0);
  addCylinder(group, 0.27, 0.27, 0.08, material.darkWood, 0, -0.42, 0);

  for (let i = -2; i <= 2; i++) {
    addBox(
      group,
      0.025,
      0.66,
      0.025,
      material.darkWood,
      i * 0.075,
      0,
      0.22
    );
  }

  const glow = new THREE.PointLight(0xff7639, 5, 7);
  glow.position.set(0, 0, 0.3);
  group.add(glow);

  group.scale.setScalar(scale);
  group.position.set(x, y, z);
  parent.add(group);

  return group;
}

// ============================================
// 10. JAPANESE SHOP BUILDINGS
// ============================================

function createShop(data, side, z, index) {
  const group = new THREE.Group();

  const centerX = side * 9.1;
  const frontX = side * 6.35;
  const backX = side * 12;

  // Main building
  addBox(
    group, 5.5, 6.2, 7.4,
    woodMaterial,
    centerX, 3.1, z
  );

  // Dark facade front
  addBox(
    group, 0.22, 5.7, 7.2,
    material.darkWood,
    frontX, 3.1, z
  );

  // Wooden facade panels
  for (let i = -3; i <= 3; i++) {
    addBox(
      group,
      0.13,
      5.8,
      0.12,
      material.lightWood,
      frontX - side * 0.15,
      3,
      z + i * 0.95
    );
  }

  // Upper wall and windows
  addBox(
    group, 0.2, 1.9, 7.1,
    material.wood,
    frontX - side * 0.1, 5.2, z
  );

  for (let i = -2; i <= 2; i++) {
    addBox(
      group,
      0.12,
      1.4,
      0.12,
      material.darkWood,
      frontX - side * 0.25,
      5.15,
      z + i * 1.2
    );
  }

  // Wooden shop roof
  const roofBase = addBox(
    group,
    6.5,
    0.28,
    8.4,
    material.roofEdge,
    centerX,
    6.4,
    z
  );

  roofBase.rotation.z = side * 0.03;

  const roofLeft = addBox(
    group,
    3.6,
    0.25,
    8.8,
    material.roof,
    centerX - 1.6,
    6.8,
    z
  );

  const roofRight = addBox(
    group,
    3.6,
    0.25,
    8.8,
    material.roof,
    centerX + 1.6,
    6.8,
    z
  );

  roofLeft.rotation.z = 0.16;
  roofRight.rotation.z = -0.16;

  // Roof tile lines
  for (let i = -4; i <= 4; i++) {
    addBox(
      group,
      0.045,
      0.04,
      8.9,
      material.roofEdge,
      centerX + i * 0.65,
      6.96,
      z
    );
  }

  // Roof front edge
  addBox(
    group,
    0.25,
    0.3,
    8.9,
    material.darkWood,
    frontX,
    6.25,
    z
  );

  // Shop sign
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.9, 0.85),
    new THREE.MeshStandardMaterial({
      map: makeSignTexture(data.name),
      side: THREE.DoubleSide
    })
  );

  sign.position.set(frontX - side * 0.18, 4.4, z);
  sign.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
  group.add(sign);

  // Front shop display counter
  addBox(
    group,
    0.9,
    1.15,
    6.8,
    material.darkWood,
    side * 5.95,
    0.7,
    z
  );

  addBox(
    group,
    1.15,
    0.17,
    7,
    material.plank,
    side * 5.9,
    1.32,
    z
  );

  // Counter front wooden panels
  for (let i = -3; i <= 3; i++) {
    addBox(
      group,
      0.08,
      0.75,
      0.08,
      material.lightWood,
      side * 5.45,
      0.7,
      z + i * 0.9
    );
  }

  // Hanging lanterns
  for (const offset of [-2.7, -0.9, 0.9, 2.7]) {
    addBox(
      group,
      0.08,
      0.8,
      0.08,
      material.darkWood,
      frontX - side * 0.25,
      5.5,
      z + offset
    );

    createLantern(
      group,
      frontX - side * 0.35,
      4.9,
      z + offset,
      0.8
    );
  }

  // Wooden side beams
  addBox(
    group,
    0.25,
    5.8,
    0.25,
    material.darkWood,
    frontX - side * 0.2,
    3,
    z - 3.5
  );

  addBox(
    group,
    0.25,
    5.8,
    0.25,
    material.darkWood,
    frontX - side * 0.2,
    3,
    z + 3.5
  );

  // Shop curtain
  const curtainMat = new THREE.MeshStandardMaterial({
    color: 0xa33b2e
  });

  for (let i = -2; i <= 2; i++) {
    addBox(
      group,
      0.12,
      1.0,
      0.85,
      curtainMat,
      frontX - side * 0.25,
      2.6,
      z + i * 0.9
    );
  }

  scene.add(group);

  return {
    data,
    side,
    z,
    counterX: side * 5.9
  };
}

// ============================================
// 11. FOOD MODELS
// ============================================

function makeFood(parent, shopIndex, itemIndex) {
  const kind = shopIndex % 12;

  if (kind === 0) {
    // Ramen
    addCylinder(parent, 0.3, 0.36, 0.25, material.white, 0, 0.18, 0);
    addCylinder(parent, 0.28, 0.28, 0.04, material.soup, 0, 0.32, 0);
    addSphere(parent, 0.07, material.yellow, -0.1, 0.38, 0);
    addSphere(parent, 0.07, material.green, 0.1, 0.38, 0.05);
    addSphere(parent, 0.07, material.salmon, 0.02, 0.38, -0.12);
  } else if (kind === 1) {
    // Sushi
    addBox(parent, 0.38, 0.2, 0.32, material.rice, 0, 0.16, 0);
    addBox(parent, 0.4, 0.12, 0.34, material.salmon, 0, 0.3, 0);
  } else if (kind === 2) {
    // Takoyaki
    addSphere(parent, 0.19, material.brown, 0, 0.2, 0);
    addSphere(parent, 0.04, material.white, -0.04, 0.34, 0);
    addSphere(parent, 0.04, material.green, 0.06, 0.34, 0.03);
  } else if (kind === 3) {
    // Dango
    addCylinder(parent, 0.015, 0.015, 0.65, material.lightWood, 0, 0.32, 0, 6);

    [material.pink, material.white, material.green].forEach((m, i) => {
      addSphere(parent, 0.105, m, 0, 0.12 + i * 0.2, 0);
    });
  } else if (kind === 4) {
    // Matcha
    addCylinder(parent, 0.17, 0.2, 0.38, material.white, 0, 0.2, 0);
    addCylinder(parent, 0.16, 0.16, 0.035, material.green, 0, 0.4, 0);
  } else if (kind === 5) {
    // Bento
    addBox(parent, 0.65, 0.14, 0.58, material.darkWood, 0, 0.1, 0);
    addBox(parent, 0.25, 0.07, 0.48, material.rice, -0.18, 0.21, 0);
    addBox(parent, 0.25, 0.07, 0.22, material.green, 0.18, 0.21, -0.12);
    addBox(parent, 0.25, 0.07, 0.22, material.salmon, 0.18, 0.21, 0.12);
  } else if (kind === 6) {
    // Onigiri
    const rice = new THREE.Mesh(
      new THREE.ConeGeometry(0.25, 0.42, 3),
      material.rice
    );
    rice.position.y = 0.25;
    rice.rotation.y = Math.PI / 2;
    parent.add(rice);
    addBox(parent, 0.25, 0.12, 0.3, material.black, 0, 0.08, 0);
  } else if (kind === 7) {
    // Wagashi
    addSphere(parent, 0.21, material.pink, 0, 0.2, 0);
    addSphere(parent, 0.07, material.white, 0, 0.38, 0);
  } else if (kind === 8) {
    // Tempura
    addSphere(parent, 0.22, material.yellow, 0, 0.2, 0);
  } else if (kind === 9) {
    // Mochi
    const colors = [material.pink, material.green, material.white];
    addSphere(parent, 0.22, colors[itemIndex % 3], 0, 0.22, 0);
  } else if (kind === 10) {
    // Yakitori
    addCylinder(parent, 0.015, 0.015, 0.7, material.lightWood, 0, 0.3, 0, 6);

    for (let i = 0; i < 3; i++) {
      addSphere(parent, 0.11, material.brown, 0, 0.1 + i * 0.2, 0);
    }
  } else {
    // Taiyaki
    const fish = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.22, 0),
      material.brown
    );

    fish.scale.set(1.3, 0.65, 0.6);
    fish.position.y = 0.2;
    parent.add(fish);
  }
}

// ============================================
// 12. FOOD DISPLAY
// ============================================

const clickableFoods = [];

function createFoodDisplay(shop, shopIndex) {
  shop.data.items.forEach((itemName, i) => {
    const food = new THREE.Group();

    // Small serving plate
    addCylinder(
      food,
      0.31,
      0.34,
      0.07,
      material.white,
      0,
      0.04,
      0
    );

    makeFood(food, shopIndex, i);

    // Position on shop counter
    const spacing = 1.15;
    const startZ = -((shop.data.items.length - 1) * spacing) / 2;

    food.position.set(
      shop.counterX,
      1.48,
      shop.z + startZ + i * spacing
    );

    food.userData.itemName = itemName;
    food.userData.shopName = shop.data.name;
    food.userData.category = shop.data.category;
    food.userData.description =
      `${itemName} is a special item at ${shop.data.name}. ${shop.data.description}`;

    scene.add(food);
    clickableFoods.push(food);
  });
}

// ============================================
// 13. CREATE 12 SHOPS
// ============================================

const shopZPositions = [
  13, 5, -3, -11, -19, -27
];

shopData.forEach((data, index) => {
  const side = index < 6 ? -1 : 1;
  const z = shopZPositions[index % 6];

  const shop = createShop(data, side, z, index);
  createFoodDisplay(shop, index);
});

// ============================================

 
// ============================================
// 14. REAL SAKURA TREE MODEL
// ============================================

const sakuraLoader = new GLTFLoader();
sakuraLoader.setMeshoptDecoder(MeshoptDecoder);
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const sakuraPositions = [];

function createSakuraTree(x, z, scale = 1) {
  sakuraPositions.push({ x, z, scale });
}

sakuraLoader.load(
  '/models/sakura-tree.glb',

  (gltf) => {
    const originalTree = gltf.scene;

    // Calculate model dimensions
    const originalBox = new THREE.Box3().setFromObject(originalTree);
    const originalSize = new THREE.Vector3();
    originalBox.getSize(originalSize);

    // Normalize tree height
    const targetHeight = 9;
    const modelScale = targetHeight / originalSize.y;

    sakuraPositions.forEach((position) => {
      const tree = originalTree.clone(true);

      tree.scale.setScalar(modelScale * position.scale);

      // Ground alignment
      const box = new THREE.Box3().setFromObject(tree);

      tree.position.set(
        position.x,
        -box.min.y,
        position.z
      );

      // Enable shadows
      tree.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      scene.add(tree);
    });

    console.log('Sakura tree models loaded successfully!');
  },

  undefined,

  (error) => {
    console.error('Sakura model loading failed:', error);
  }
);
 

// ============================================
// 15. SAKURA CANOPY ABOVE STREET
// ============================================

// Trees outside both rows of shops
for (const side of [-1, 1]) {
  for (let z = -32; z <= 20; z += 5) {
    createSakuraTree(
      side * 13.7,
      z,
      1.05 + Math.random() * 0.2
    );
  }

  // Trees slightly closer to street
  for (let z = -30; z <= 18; z += 9) {
    createSakuraTree(
      side * 6.8,
      z,
      0.85
    );
  }
}


// ============================================
// 15.1 FALLING SAKURA PETALS
// ============================================

const fallingPetals = [];


const petalMaterials = [
  new THREE.MeshBasicMaterial({
    color: 0xffa9ca,
    side: THREE.DoubleSide
  }),

  new THREE.MeshBasicMaterial({
    color: 0xffd6e5,
    side: THREE.DoubleSide
  }),

  new THREE.MeshBasicMaterial({
    color: 0xf27eaa,
    side: THREE.DoubleSide
  })
];    

const petalGeometry = new THREE.CircleGeometry(0.09, 5);

for (let i = 0; i < 220; i++) {

  const petal = new THREE.Mesh(
    petalGeometry,
    petalMaterials[i % petalMaterials.length]
  );

  petal.scale.set(
    1 + Math.random(),
    0.6 + Math.random(),
    1
  );

  petal.position.set(
    (Math.random() - 0.5) * 32,
    3 + Math.random() * 12,
    -35 + Math.random() * 55
  );

  petal.rotation.set(
    Math.random() * Math.PI,
    Math.random() * Math.PI,
    Math.random() * Math.PI
  );

  scene.add(petal);

  fallingPetals.push({
    mesh: petal,
    speed: 0.5 + Math.random() * 1.1,
    drift: 0.3 + Math.random() * 0.8,
    rotationSpeed: 0.5 + Math.random() * 2,
    phase: Math.random() * Math.PI * 2
  });
}


/* =====================================
   MOON GLOW
===================================== */

const moonGlowGroup = new THREE.Group();

const moonGlowLayers = [
  { size: 3.8, opacity: 0.07 },
  { size: 3.0, opacity: 0.10 },
  { size: 2.5, opacity: 0.13 }
];

moonGlowLayers.forEach(layer => {
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(layer.size, 32, 32),
    new THREE.MeshBasicMaterial({
      color: 0xfff1b8,
      transparent: true,
      opacity: layer.opacity,
      depthWrite: false
    })
  );

  moonGlowGroup.add(glow);
});

moonGlowGroup.position.set(-17, 19, -35);
scene.add(moonGlowGroup);


/* =====================================
   TWINKLING STARS
===================================== */

const stars = [];

for (let i = 0; i < 300; i++) {
  const material = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.8,
    depthWrite: false
  });

  const star = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.035 + Math.random() * 0.045,
      6,
      6
    ),
    material
  );

  star.position.set(
    (Math.random() - 0.5) * 100,
    12 + Math.random() * 35,
    -30 - Math.random() * 35
  );

  scene.add(star);

  stars.push({
    mesh: star,
    speed: 1 + Math.random() * 4,
    phase: Math.random() * Math.PI * 2
  });
}


/* =====================================
   SHOOTING STARS
===================================== */

const shootingStars = [];

function createShootingStar() {
  const group = new THREE.Group();

  const material = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    blending: THREE.AdditiveBlending
  });

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.10, 8, 8),
    material
  );

  const trail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.07, 2.2, 6),
    material
  );

  trail.rotation.z = Math.PI / 2;
  trail.position.x = -1;

  group.add(head, trail);

  group.position.set(
    (Math.random() - 0.5) * 25,
    25 + Math.random() * 10,
    -20
  );

  scene.add(group);

  shootingStars.push({
    group,
    life: 1,
    speed: 12 + Math.random() * 8
  });
}

let shootingStarTimer = 0;



// ============================================
// NIGHT SKY FIREWORKS
// ============================================

const fireworks = [];

const fireworkColors = [
  0xff1744,
  0xffd600,
  0x00e5ff,
  0xff00cc,
  0x76ff03,
  0xffffff
];

function createFirework() {
  const group = new THREE.Group();
  const particles = [];

  const color = fireworkColors[
    Math.floor(Math.random() * fireworkColors.length)
  ];

  const particleCount = 120;

  // Fireworks position in front of the camera
  const x = (Math.random() - 0.5) * 12;
  const y = 15 + Math.random() * 7;
  const z = -5;

  const geometry = new THREE.SphereGeometry(0.12, 8, 8);

  for (let i = 0; i < particleCount; i++) {
    const material = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const particle = new THREE.Mesh(geometry, material);
    particle.position.set(x, y, z);
    group.add(particle);

    const angle = Math.random() * Math.PI * 2;
    const vertical = Math.random() * 2 - 1;
    const speed = 3 + Math.random() * 6;
    const horizontal = Math.sqrt(1 - vertical * vertical);

    particles.push({
      mesh: particle,
      vx: Math.cos(angle) * horizontal * speed,
      vy: vertical * speed,
      vz: Math.sin(angle) * horizontal * speed,
      life: 1
    });
  }

  scene.add(group);

  fireworks.push({
    group,
    particles
  });

  console.log("Firework created!");
}

let fireworkTimer = 0;



// ============================================
// 16. STONE LANTERNS
// ============================================

function createStoneLantern(x, z) {
  const group = new THREE.Group();

  addBox(group, 0.9, 0.2, 0.9, material.stone, 0, 0.1, 0);
  addBox(group, 0.48, 0.9, 0.48, material.stone, 0, 0.65, 0);
  addBox(group, 0.85, 0.16, 0.85, material.stone, 0, 1.2, 0);
  addBox(group, 0.7, 0.55, 0.7, material.stone, 0, 1.55, 0);
  addBox(group, 1.05, 0.18, 1.05, material.stone, 0, 1.95, 0);

  const glow = new THREE.PointLight(0xffc16b, 2, 5);
  glow.position.set(0, 1.5, 0);
  group.add(glow);

  group.position.set(x, 0, z);
  scene.add(group);
}

for (const side of [-1, 1]) {
  for (let z = -29; z <= 18; z += 9) {
    createStoneLantern(side * 5.6, z);
  }
}

// ============================================
// 17. SMALL PLANTS AND FLOWERS
// ============================================

function createBush(x, z) {
  const group = new THREE.Group();

  const bushMaterials = [
    material.darkGreen,
    material.green,
    new THREE.MeshStandardMaterial({ color: 0x769654 })
  ];

  for (let i = 0; i < 9; i++) {
    addSphere(
      group,
      0.4 + Math.random() * 0.2,
      bushMaterials[i % 3],
      (Math.random() - 0.5) * 1.5,
      0.35 + Math.random() * 0.3,
      (Math.random() - 0.5) * 1.3
    );
  }

  group.position.set(x, 0, z);
  scene.add(group);
}

function createFlowerBed(x, z) {
  const group = new THREE.Group();

  addBox(group, 2, 0.3, 1.3, material.darkWood, 0, 0.15, 0);
  addBox(group, 1.85, 0.1, 1.15, material.grass, 0, 0.35, 0);

  const flowers = [
    material.pink,
    material.yellow,
    material.white
  ];

  for (let i = 0; i < 12; i++) {
    const px = -0.75 + Math.random() * 1.5;
    const pz = -0.45 + Math.random() * 0.9;

    addCylinder(
      group, 0.025, 0.03, 0.4,
      material.green, px, 0.55, pz, 6
    );

    addSphere(
      group,
      0.13,
      flowers[i % flowers.length],
      px,
      0.78,
      pz
    );
  }

  group.position.set(x, 0, z);
  scene.add(group);
}

for (const side of [-1, 1]) {
  for (let z = -30; z <= 20; z += 7) {
    createBush(side * 14.5, z);
    createFlowerBed(side * 5.4, z + 2);
  }
}

// ============================================
// 18. SHOP DETAILS
// ============================================

// Hanging decorative signs
function createHangingSign(x, z, side, text) {
  const group = new THREE.Group();

  addBox(group, 0.12, 1.1, 0.12, material.darkWood, 0, 0.5, 0);

  const board = addBox(
    group, 0.25, 0.9, 1.2,
    material.darkWood, 0, -0.2, 0
  );

  board.rotation.y = Math.PI / 2;

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.85, 0.7),
    new THREE.MeshStandardMaterial({
      map: makeSignTexture(text),
      side: THREE.DoubleSide
    })
  );

  sign.position.set(0, -0.2, 0);
  group.add(sign);

  group.position.set(x, 5.7, z);
  group.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
  scene.add(group);
}

shopData.forEach((data, index) => {
  const side = index < 6 ? -1 : 1;
  const z = shopZPositions[index % 6];

  createHangingSign(
    side * 6.1,
    z - 2.7,
    side,
    data.name
  );
});




// ============================================
// 19. FOOD DETAILS + FOOD JOURNAL MENU
// ============================================

const popup = document.querySelector('#foodPopup');
const popupCategory = document.querySelector('#foodCategory');
const popupName = document.querySelector('#foodName');
const popupDescription = document.querySelector('#foodDescription');
const popupIngredients = document.querySelector('#foodIngredients');
const popupFamous = document.querySelector('#foodFamous');
const popupPlaces = document.querySelector('#foodPlaces');
const popupClose = document.querySelector('#foodClose');
const foodMenuList = document.querySelector('#foodMenuList');

// Food descriptions for all 12 shops
const foodDetails = {
  'Japanese Noodles': {
    what: 'Ramen is a popular Japanese noodle soup served in a rich broth with noodles and different toppings.',
    ingredients: 'Wheat noodles, pork or chicken broth, soy sauce or miso, sliced meat, green onions, seaweed and a soft-boiled egg.',
    famous: 'Ramen is loved for its rich broth, comforting taste and many regional varieties.',
    places: 'Fukuoka is famous for Hakata Tonkotsu Ramen, Sapporo for Miso Ramen and Tokyo for Shoyu Ramen.'
  },

  'Japanese Sushi': {
    what: 'Sushi is a traditional Japanese dish made with seasoned vinegared rice, usually paired with seafood or other toppings.',
    ingredients: 'Japanese short-grain rice, fresh fish or seafood, nori seaweed, vegetables and sometimes egg. Soy sauce and wasabi are common accompaniments.',
    famous: 'Sushi is famous for its freshness, careful preparation and beautiful presentation.',
    places: 'Tokyo, especially the Toyosu area, is famous for sushi. You can also find excellent sushi in Osaka and Hokkaido.'
  },

  'Japanese Street Food': {
    what: 'Takoyaki are small, round savoury batter balls traditionally filled with pieces of octopus.',
    ingredients: 'Wheat-flour batter, octopus, green onion, pickled ginger and tempura scraps. They are topped with takoyaki sauce, mayonnaise, seaweed and bonito flakes.',
    famous: 'They are crispy outside, soft inside and one of Japan’s most popular street foods.',
    places: 'Osaka is the best-known home of Takoyaki. Dotonbori is especially famous for its Takoyaki stalls.'
  },

  'Japanese Sweets': {
    what: 'Dango are soft and chewy Japanese rice dumplings commonly served on bamboo skewers.',
    ingredients: 'Rice flour, water and sometimes sugar. They may be served with sweet soy glaze, red bean paste or soybean powder.',
    famous: 'Their chewy texture and colourful seasonal varieties make them a popular Japanese sweet.',
    places: 'Dango can be found throughout Japan. Kyoto is particularly known for traditional Japanese sweets.'
  },

  'Japanese Tea': {
    what: 'Matcha is finely powdered green tea traditionally whisked with water and also used in drinks and desserts.',
    ingredients: 'Shade-grown green tea leaves ground into a fine powder. Matcha latte also contains milk and sometimes sweetener.',
    famous: 'Matcha is famous for its vivid green colour, earthy flavour and important role in Japanese tea culture.',
    places: 'Uji in Kyoto Prefecture is particularly famous for Matcha. Shizuoka is another well-known tea-producing region.'
  },

  'Japanese Meals': {
    what: 'Bento is a packed Japanese meal arranged in a box with several portions for a convenient and balanced meal.',
    ingredients: 'Rice, fish or meat, egg, vegetables, pickles and different side dishes. Ingredients vary by region and season.',
    famous: 'Bento is appreciated for its neat presentation, variety and convenience for work, school and travel.',
    places: 'Bento is sold throughout Japan at railway stations, convenience stores and department stores. Ekiben are especially popular at train stations.'
  },

  'Japanese Rice Balls': {
    what: 'Onigiri are hand-shaped portions of Japanese rice, often formed into triangles and filled with savoury ingredients.',
    ingredients: 'Japanese short-grain rice, salt and fillings such as salmon, tuna, pickled plum or seasoned kelp. They are often wrapped in nori seaweed.',
    famous: 'Onigiri is one of Japan’s most popular everyday snacks because it is simple, portable and delicious.',
    places: 'You can find Onigiri everywhere in Japan, especially in convenience stores, supermarkets and dedicated Onigiri shops.'
  },

  'Traditional Sweets': {
    what: 'Wagashi is the name for traditional Japanese confectionery, often served alongside green tea and shaped to reflect the seasons.',
    ingredients: 'Common ingredients include sweet azuki bean paste, rice flour, mochi, sugar, agar and seasonal ingredients such as chestnut or cherry blossom.',
    famous: 'Wagashi is admired for its delicate flavours, craftsmanship and beautiful seasonal designs.',
    places: 'Kyoto is especially famous for traditional Wagashi. You can also find it in tea houses and specialist sweet shops throughout Japan.'
  },

  'Japanese Fried Food': {
    what: 'Tempura is seafood or vegetables coated in a light batter and quickly deep-fried until crisp.',
    ingredients: 'Seafood or vegetables, wheat flour, egg and cold water for the batter. It is usually served with dipping sauce or salt.',
    famous: 'Its delicate and crispy coating allows the natural flavour of each ingredient to stand out.',
    places: 'Tokyo has a long Tempura tradition. Excellent Tempura is also found in Kyoto, Osaka and restaurants across Japan.'
  },

  'Japanese Rice Cakes': {
    what: 'Mochi is a soft and stretchy Japanese rice cake made from pounded glutinous rice or glutinous rice flour.',
    ingredients: 'Glutinous rice or mochiko flour. Sweet varieties may contain red bean paste, strawberry, chocolate or matcha.',
    famous: 'Mochi is famous for its unique chewy texture and many sweet and savoury varieties.',
    places: 'Mochi is enjoyed throughout Japan. Nara is known for its traditional mochi-making culture.'
  },

  'Japanese Grill': {
    what: 'Yakitori is Japanese grilled chicken served on skewers, often cooked over charcoal.',
    ingredients: 'Chicken pieces, spring onion and sometimes vegetables. It is seasoned with salt or a sweet sauce made from soy sauce, mirin and sugar.',
    famous: 'Its smoky charcoal flavour and variety of chicken cuts make Yakitori a popular Japanese food.',
    places: 'Yakitori is popular throughout Japan, especially in Tokyo’s Omoide Yokocho and traditional Izakaya districts.'
  },

  'Japanese Street Dessert': {
    what: 'Taiyaki is a fish-shaped Japanese cake traditionally filled with sweet red bean paste.',
    ingredients: 'Flour, egg, sugar and milk batter, filled with azuki bean paste or modern fillings such as custard and chocolate.',
    famous: 'Its fish shape, crispy outside and warm sweet filling make it a popular Japanese street dessert.',
    places: 'Taiyaki is sold at street stalls and specialist shops throughout Japan. Tokyo is particularly well known for Taiyaki shops.'
  }
};

// Get the correct description for each food
function getFoodDetails(data) {
  const details = foodDetails[data.category] || {
    what: data.description || 'A popular Japanese food.',
    ingredients: 'Ingredients vary depending on the recipe.',
    famous: 'It is enjoyed as part of Japanese food culture.',
    places: 'You can find it in restaurants and food shops throughout Japan.'
  };

  return {
    ...data,
    description: details.what,
    ingredients: details.ingredients,
    famous: details.famous,
    places: details.places
  };
}

// Open food details popup
function openFoodPopup(data) {
  if (!popup) return;

  const details = getFoodDetails(data);

  if (popupCategory) {
    popupCategory.textContent = details.category;
  }

  if (popupName) {
    popupName.textContent = details.itemName;
  }

  if (popupDescription) {
    popupDescription.textContent = details.description;
  }

  if (popupIngredients) {
    popupIngredients.textContent = details.ingredients;
  }

  if (popupFamous) {
    popupFamous.textContent = details.famous;
  }

  if (popupPlaces) {
    popupPlaces.textContent = details.places;
  }

  popup.classList.add('show');
  popup.setAttribute('aria-hidden', 'false');
}

// Close popup
function closeFoodPopup() {
  if (!popup) return;

  popup.classList.remove('show');
  popup.setAttribute('aria-hidden', 'true');
}

// Close using X
if (popupClose) {
  popupClose.addEventListener('click', closeFoodPopup);
}

// Close by clicking outside the popup card
if (popup) {
  popup.addEventListener('click', (event) => {
    if (event.target === popup) {
      closeFoodPopup();
    }
  });
}

// Build the right-side Food Journal
if (foodMenuList) {
  foodMenuList.innerHTML = '';

  shopData.forEach((shop, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'food-menu-item';

    const number = document.createElement('span');
    number.className = 'food-menu-number';
    number.textContent = String(index + 1).padStart(2, '0');

    const copy = document.createElement('span');
    copy.className = 'food-menu-copy';

    const name = document.createElement('span');
    name.className = 'food-menu-name';
    name.textContent = shop.name;

    const category = document.createElement('span');
    category.className = 'food-menu-category';
    category.textContent = shop.category;

    const arrow = document.createElement('span');
    arrow.className = 'food-menu-arrow';
    arrow.textContent = '↗';

    copy.append(name, category);
    button.append(number, copy, arrow);

    button.addEventListener('click', () => {
      const itemName = shop.items[0] || shop.name;

      openFoodPopup({
        itemName,
        shopName: shop.name,
        category: shop.category,
        description: shop.description
      });
    });

    foodMenuList.appendChild(button);
  });
}


// ============================================
// 20. CLICK FOOD
// ============================================

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

renderer.domElement.addEventListener('click', (event) => {
  const rect = renderer.domElement.getBoundingClientRect();

  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);

  const hits = raycaster.intersectObjects(clickableFoods, true);

  if (hits.length > 0) {
    let selected = hits[0].object;

    while (selected && selected.userData.itemName === undefined) {
      selected = selected.parent;
    }

    if (selected && selected.userData.itemName) {
      openFoodPopup(selected.userData);
    }
  }
});

// ============================================
// 21. CAMERA AND RESIZE
// ============================================

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ============================================
// ============================================
// ============================================
// NIGHT ANIMATION
// ============================================

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.04);
  const elapsed = clock.elapsedTime;

  fallingPetals.forEach((petal) => {
    const p = petal.mesh;

    // Falling movement
    p.position.y -= petal.speed * delta;

    // Wind movement
    p.position.x +=
      Math.sin(elapsed * 1.8 + petal.phase) *
      petal.drift * delta * 2;

    p.position.z +=
      Math.cos(elapsed * 1.3 + petal.phase) *
      0.7 * delta;

    // Rotation
    p.rotation.x += petal.rotationSpeed * delta;
    p.rotation.y += petal.rotationSpeed * delta * 1.5;
    p.rotation.z += petal.rotationSpeed * delta * 2;

    // Reset after reaching ground
    if (p.position.y < 0.2) {
      p.position.y = 12 + Math.random() * 8;
      p.position.x = (Math.random() - 0.5) * 32;
      p.position.z = -35 + Math.random() * 55;
    }
  });


// ============================================
// FIREWORKS ANIMATION
// ============================================

fireworkTimer += delta;

if (fireworkTimer > 1) {
  createFirework();
  fireworkTimer = 0;
}

for (let i = fireworks.length - 1; i >= 0; i--) {
  const firework = fireworks[i];

  firework.particles.forEach((particle) => {
    const p = particle.mesh;

    p.position.x += particle.vx * delta;
    p.position.y += particle.vy * delta;
    p.position.z += particle.vz * delta;

    particle.vy -= 2.5 * delta;
    particle.life -= delta * 0.65;

    p.material.opacity = Math.max(0, particle.life);
    p.scale.setScalar(Math.max(0.05, particle.life));
  });

  if (firework.particles.every(p => p.life <= 0)) {
    scene.remove(firework.group);

    firework.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });

    fireworks.splice(i, 1);
  }
}


// Twinkling stars
stars.forEach(star => {
  const glow =
    0.25 +
    Math.abs(
      Math.sin(clock.elapsedTime * star.speed + star.phase)
    ) * 0.75;

  star.mesh.material.opacity = glow;
  star.mesh.scale.setScalar(0.7 + glow * 0.6);
});

// Shooting stars
shootingStarTimer += delta;

if (shootingStarTimer > 5) {
  createShootingStar();
  shootingStarTimer = 0;
}

for (let i = shootingStars.length - 1; i >= 0; i--) {
  const star = shootingStars[i];

  star.group.position.x += star.speed * delta;
  star.group.position.y -= star.speed * 0.35 * delta;
  star.life -= delta * 0.7;

  star.group.children.forEach(child => {
    child.material.opacity = Math.max(0, star.life);
  });

  if (star.life <= 0) {
    scene.remove(star.group);

    star.group.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
    });

    star.group.children[0].material.dispose();
    shootingStars.splice(i, 1);
  }
}

  controls.update();
  renderer.render(scene, camera);
}

animate();