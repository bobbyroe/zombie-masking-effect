import * as THREE from 'three';
import { color, screenUV } from 'three/tsl';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";

const w = window.innerWidth;
const h = window.innerHeight;
const camera = new THREE.PerspectiveCamera(50, w / h, 1, 1000);
camera.position.z = 20;
const renderer = new THREE.WebGPURenderer();
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(w, h);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

let bgColor = screenUV.y.mix(color(0x000000), color(0x004488));
let bgVignette = screenUV.distance(.5).remapClamp(0.0, 0.6).oneMinus();
let bgNode = bgColor.mul(bgVignette.mul(color(0xa78ff6)));

// base scene, mask scene, other (zombie) scene
const baseScene = new THREE.Scene();
baseScene.backgroundNode = bgNode;
// Y-bot
const fbxLoader = new FBXLoader();
const bot = await fbxLoader.loadAsync('./assets/bot.fbx');
bot.scale.setScalar(0.045);
bot.position.set(0, -2, 0);
bot.traverse((c) => {
  if (c.isMesh) {
    c.castShadow = true;
  }
});
baseScene.add(bot);

// add a ground plane
const groundGeometry = new THREE.PlaneGeometry(20, 20, 20, 20);
const groundMaterial = new THREE.ShadowMaterial({ opacity: 0.6 });
// const debugMaterial = new THREE.MeshBasicMaterial({ wireframe: true });
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -2;
ground.receiveShadow = true;
baseScene.add(ground);

const keyLight = new THREE.DirectionalLight(0xffffff, 4);
keyLight.castShadow = true;
keyLight.position.set(1, 1, 1);
baseScene.add(keyLight);

const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x000000, 2);
baseScene.add(hemisphereLight);

function animate() {

  renderer.render(baseScene, camera);
  controls.update();
}
renderer.setAnimationLoop(animate);

window.addEventListener('resize', onWindowResize);
function onWindowResize() {
  const width = window.innerWidth;
  const height = window.innerHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
}