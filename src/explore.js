import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { TextureLoader } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { applyResponsiveCamera } from './responsiveScene.js';

// ================= SCENE =================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x87c9ed);
scene.fog = new THREE.Fog(0x87c9ed, 180, 360);

// ================= REALISTIC CLOUDY SKY =================

// ================= CLOUDY SKY =================

const skyTexture = new TextureLoader();

skyTexture.load('/textures/village-sky.png', (texture) => {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.mapping = THREE.EquirectangularReflectionMapping;
  scene.background = texture;
});
// ================= CAMERA =================

const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);

camera.position.set(15, 22, 55);
camera.lookAt(0, 5, -12);

// ================= RENDERER =================

const canvas = document.querySelector('#exploreScene');

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

// camera এবং renderer তৈরি করার পর:
applyResponsiveCamera(camera, renderer, {
  desktopFov: 45,
  mobileFov: 62,
  desktopDistance: 5,
  mobileDistance: 9,
  lookAt: [0, 0, 0],
  maxPixelRatio: 1.5,
});


// ================= MOUSE CAMERA CONTROL =================

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.05;

controls.target.set(0, 5, -12);

controls.minDistance = 8;
controls.maxDistance = 120;

controls.maxPolarAngle = Math.PI / 2.05;

controls.update();



 // ================= DAY NIGHT OBJECTS =================

// SUN
const sun = new THREE.Mesh(
  new THREE.SphereGeometry(5, 48, 48),
  new THREE.MeshBasicMaterial({ color: 0xffd76a })
);
sun.position.set(45, 48, -100);
scene.add(sun);

// MOON
const moon = new THREE.Mesh(
  new THREE.SphereGeometry(4, 48, 48),
  new THREE.MeshBasicMaterial({ color: 0xf2f0dc })
);
moon.position.set(-40, 50, -90);
scene.add(moon);

// STARS
const starGeometry = new THREE.BufferGeometry();
const starPositions = [];

for (let i = 0; i < 350; i++) {
  starPositions.push(
    (Math.random() - 0.5) * 350,
    35 + Math.random() * 100,
    -80 - Math.random() * 220
  );
}

starGeometry.setAttribute(
  'position',
  new THREE.Float32BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({
    color: 0xffffff,
    size: 1.2,
    sizeAttenuation: true
  })
);

scene.add(stars);

// Initially daytime
moon.visible = false;
stars.visible = false;



// ================= LIGHTING =================

const ambientLight = new THREE.HemisphereLight(
  0xdaf0ff,
  0x65734d,
  2.2
);

scene.add(ambientLight);

const sunlight = new THREE.DirectionalLight(0xfff1d8, 3);

sunlight.position.set(-40, 55, 30);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);

sunlight.shadow.camera.left = -100;
sunlight.shadow.camera.right = 100;
sunlight.shadow.camera.top = 100;
sunlight.shadow.camera.bottom = -100;

scene.add(sunlight);

// ================= NIGHT LANTERN LIGHTS =================

const nightLights = [];

function addNightLight(x, y, z) {
  const light = new THREE.PointLight(0xffb85c, 2.5, 13);
  light.position.set(x, y, z);
  light.visible = false;

  scene.add(light);
  nightLights.push(light);
}

// Road lanterns
const roadLanternPositions = [40, 28, 16, 4, -8, -20, -32, -44, -56, -68];

roadLanternPositions.forEach(z => {
  addNightLight(-7.5, 3, z);
  addNightLight(7.5, 3, z);
});

// House lanterns
const houseLanternPositions = [35, 20, 5, -10, -25];

houseLanternPositions.forEach(z => {
  addNightLight(-13, 3, z);
  addNightLight(13, 3, z);
});

addNightLight(-13, 3, -48);
addNightLight(13, 3, -48);
addNightLight(13, 3, -64);

// ================= DAY NIGHT LIGHT CONTROL =================

const timeToggle = document.querySelector('#timeToggle');

let isNight = false;

const nightAmbient = new THREE.Color(0x101a35);
const dayAmbient = new THREE.Color(0xdaf0ff);

timeToggle.addEventListener('click', () => {

  isNight = !isNight;

  if (isNight) {
nightLights.forEach(light => light.visible = true);
    scene.background = new THREE.Color(0x071329);
    scene.fog.color.set(0x071329);

    sun.visible = false;
    moon.visible = true;
    stars.visible = true;

ambientLight.color.set(0x9aadd6);
ambientLight.groundColor.set(0x35445b);
    ambientLight.intensity = 1.2;

    sunlight.intensity = 0.6;
    timeToggle.textContent = '☀️ DAY MODE';

  } else {
nightLights.forEach(light => light.visible = false);
    scene.background = new THREE.TextureLoader().load('/textures/village-sky.png');
    scene.fog.color.set(0x87c9ed);

    sun.visible = true;
    moon.visible = false;
    stars.visible = false;

    ambientLight.color.copy(dayAmbient);
    ambientLight.groundColor.set(0x65734d);
    ambientLight.intensity = 2.2;

    sunlight.intensity = 3;
    timeToggle.textContent = '🌙 NIGHT MODE';

  }

});
// ================= GROUND =================

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(400, 400),
  new THREE.MeshStandardMaterial({
    color: 0x829c65,
    roughness: 1
  })
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.1;
ground.receiveShadow = true;

scene.add(ground);

// ================= MAIN STREET =================

function makeRoad(x, z, width, length, color, y) {

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(width, length),
    new THREE.MeshStandardMaterial({
      color,
      roughness: 1
    })
  );

  road.rotation.x = -Math.PI / 2;
  road.position.set(x, y, z);
  road.receiveShadow = true;

  scene.add(road);
}

// Main village road
makeRoad(0, -8, 11, 150, 0x625f58, 0.02);

// Road shoulders
makeRoad(-6.5, -8, 2, 150, 0x9b927e, 0.015);
makeRoad(6.5, -8, 2, 150, 0x9b927e, 0.015);


// ================= MODEL LOADER =================

const loader = new GLTFLoader();
// ================= COMPRESSION DECODERS =================

const ktx2Loader = new KTX2Loader();

ktx2Loader.setTranscoderPath('/basis/');
ktx2Loader.detectSupport(renderer);

loader.setMeshoptDecoder(MeshoptDecoder);
loader.setKTX2Loader(ktx2Loader);


function addModel(file, position, size, rotation = 0) {

  loader.load(
    `/models/${file}`,

    (gltf) => {

      const object = gltf.scene.clone(true);

      object.rotation.y = rotation;

      const bounds = new THREE.Box3().setFromObject(object);

      const dimensions = bounds.getSize(
        new THREE.Vector3()
      );

      const maxDimension = Math.max(
        dimensions.x,
        dimensions.y,
        dimensions.z
      );

      // Larger models
      if (maxDimension > 0) {
        object.scale.multiplyScalar(
          (size * 2) / maxDimension
        );
      }

      // Place model on ground
      const newBounds = new THREE.Box3().setFromObject(object);

      const center = newBounds.getCenter(
        new THREE.Vector3()
      );

      object.position.x += position[0] - center.x;
      object.position.y += position[1] - newBounds.min.y;
      object.position.z += position[2] - center.z;

      object.traverse((child) => {

        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }

      });

      scene.add(object);

      console.log('Loaded:', file);
    },

    undefined,

    (error) => {
      console.error('Model loading failed:', file, error);
    }
  );
}
// ================= VILLAGE BRIDGE =================

addModel(
  'village-bridge.glb',
  [0, 0, -8],
  8
);
// ================= VILLAGE 1 =================

// 5 LARGE HOUSES ON EACH SIDE

const village1Z = [35, 20, 5, -10, -25];

village1Z.forEach((z, index) => {

  // Left side
  addModel(
    index % 2 === 0
      ? 'village-house.glb'
      : 'village-house-2.glb',
    [-19, 0, z],
    9,
    Math.PI / 2
  );

  // Right side
  addModel(
    index % 2 === 0
      ? 'village-house-2.glb'
      : 'village-house.glb',
    [19, 0, z],
    9,
    -Math.PI / 2
  );

});

// ================= VILLAGE 1 WELL =================

// Beside the Village 1 houses

addModel(
  'village-well.glb',
  [-10, 0, 13],
  4
);

// ================= TORO LANTERNS =================

// Along both sides of the main street

const toroPositions = [
  40, 28, 16, 4, -8, -20, -32, -44, -56, -68
];

toroPositions.forEach((z) => {

  addModel(
    'stone-toro.glb',
    [-7.5, 0, z],
    3
  );

  addModel(
    'stone-toro.glb',
    [7.5, 0, z],
    3
  );

});

// ================= HOUSE FRONT LANTERNS =================

[
  [-13, 0, 35],
  [-13, 0, 20],
  [-13, 0, 5],
  [-13, 0, -10],
  [-13, 0, -25],

  [13, 0, 35],
  [13, 0, 20],
  [13, 0, 5],
  [13, 0, -10],
  [13, 0, -25],

  [-13, 0, -48],
  [13, 0, -48],
  [13, 0, -64]
].forEach((position) => {
  addModel('lantern.glb', position, 2);
});

// ================= VILLAGE 2 =================

// ONLY 3 HOUSES
// Separated from Village 1

addModel(
  'village-house.glb',
  [-19, 0, -48],
  9,
  Math.PI / 2
);

addModel(
  'village-house-2.glb',
  [19, 0, -48],
  9,
  -Math.PI / 2
);

addModel(
  'village-house.glb',
  [19, 0, -64],
  9,
  -Math.PI / 2
);

// ================= MAILBOX =================

// Only in front of Village 2

addModel(
  'village-mailbox.glb',
  [0, 0, -43],
  3
);

// ================= RICE FIELD =================

// One side of the village

addModel(
  'rice-field.glb',
  [-48, 0, -5],
  25
);

// ================= PUMPKINS =================

// In front of the rice field

addModel(
  'pumpkins-corn-stalks.glb',
  [-34, 0, 15],
  7
);

// ================= WATERMILL =================

addModel(
  'village-watermill.glb',
  [-58, 0, -33],
  8
);

// ================= ELECTRIC POLES =================

// One side of the village, near the rice field

[
  [-30, 0, 38],
  [-30, 0, 15],
  [-30, 0, -8],
  [-30, 0, -31],
  [-30, 0, -54]
].forEach((position) => {

  addModel(
    'village-power-lines.glb',
    position,
    8
  );

});

// ================= TREES =================

[
  [-26, 0, 45],
  [-27, 0, 2],
  [-27, 0, -23],
  [-27, 0, -62],

  [27, 0, 40],
  [27, 0, 5],
  [27, 0, -22],
  [27, 0, -63],

  [-62, 0, 20],
  [-65, 0, -20],
  [-62, 0, -52],

  [53, 0, 30],
  [53, 0, -35],

  // BACKGROUND TREES
  [-45, 0, -78],
  [-30, 0, -82],
  [-15, 0, -85],
  [0, 0, -87],
  [15, 0, -85],
  [30, 0, -82],
  [45, 0, -78],

    // LEFT SIDE EXTRA TREES
  [-42, 0, 50],
  [-48, 0, 30],
  [-48, 0, 10],
  [-48, 0, -15],
  [-48, 0, -40],
  [-45, 0, -65],
  // RIGHT SIDE EXTRA TREES
  [43, 0, 48],
  [48, 0, 15],
  [48, 0, -10],
  [48, 0, -55],
  [65, 0, 15],
  [65, 0, -25]


].forEach((position) => {

  addModel(
    'forest-tree.glb',
    position,
    11
  );

});
// ================= WILDFLOWERS =================

[
  [-9, 0, 35],
  [-9, 0, 20],
  [-9, 0, 5],
  [-9, 0, -10],
  [-9, 0, -25],

  [9, 0, 35],
  [9, 0, 20],
  [9, 0, 5],
  [9, 0, -10],
  [9, 0, -25],

  [-35, 0, 35],
  [-35, 0, 5],
  [-35, 0, -25],
  [-35, 0, -45]
].forEach((position) => {

  addModel(
    'wildflower-patch.glb',
    position,
    3
  );

});

// ================= MOUNTAIN BACKGROUND =================

// ================= MOUNTAIN BACKGROUND =================
addModel('mountain-horizon.glb', [0, 0, -100], 100);
addModel('mountain-horizon.glb', [85, 0, -100], 100);





// ================= DISCOVER POPUP =================

const discoverData = {
  houses: ['Traditional Houses', 'Traditional Japanese countryside homes reflect the simplicity and timeless beauty of rural Japan.'],
  well: ['Village Well', 'An old village well represents the traditional lifestyle of countryside communities.'],
  toro: ['Stone Toro', 'Traditional Japanese stone lanterns bring a peaceful atmosphere to village paths.'],
  lantern: ['Garden Lanterns', 'Warm lanterns beside village homes create a beautiful atmosphere.'],
  bridge: ['Wooden Bridge', 'A charming bridge adds character to the village road.'],
  mailbox: ['Mailbox', 'A little mailbox adds an everyday detail to the peaceful village.'],
  rice: ['Rice Fields', 'Rice paddies are an important part of Japanese rural life.'],
  pumpkins: ['Pumpkins & Corn', 'A small harvest area filled with pumpkins and corn.'],
  watermill: ['Watermill', 'A traditional watermill reflects the quiet charm of countryside life.'],
  electric: ['Electric Poles', 'Electric poles and overhead wires bring realistic details to the village.'],
  trees: ['Forest Trees', 'Tall green trees create a refreshing natural environment.'],
  flowers: ['Wildflowers', 'Delicate wildflowers add gentle colours to the landscape.'],
  mountains: ['Mountain Horizon', 'Distant mountains create a beautiful natural background.'],
  sun: ['The Sun', 'The warm golden sun creates a calm atmosphere across the village.']
};

const discoverButtons = document.querySelectorAll('.discover-item');
const discoverDetail = document.querySelector('#discoverDetail');

// Move popup outside the panel
document.body.appendChild(discoverDetail);

discoverButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const item = discoverData[button.dataset.item];
    if (!item) return;

    discoverDetail.innerHTML = `
      <span class="detail-number">DISCOVER MORE</span>
      <h3>${item[0]}</h3>
      <p>${item[1]}</p>
    `;

    const rect = button.getBoundingClientRect();

    let left = rect.right + 12;
    if (left + 245 > window.innerWidth) {
      left = rect.left - 257;
    }

    const top = Math.max(10, Math.min(rect.top, window.innerHeight - 180));

    discoverDetail.style.left = left + 'px';
    discoverDetail.style.top = top + 'px';
    discoverDetail.classList.add('show');
  });
});

document.addEventListener('click', (event) => {
  if (
    !event.target.closest('.discover-item') &&
    !event.target.closest('.discover-detail')
  ) {
    discoverDetail.classList.remove('show');
  }
});


// ================= ANIMATION =================

function animate() {
  requestAnimationFrame(animate);

  controls.update();

  if (isNight) {
    const flicker = 0.92 + Math.random() * 0.16;

    nightLights.forEach(light => {
      light.intensity = 2.5 * flicker;
    });
  }

  renderer.render(scene, camera);
}

animate();

// ================= RESPONSIVE =================

window.addEventListener('resize', () => {

  camera.aspect =
    window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

});