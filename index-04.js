import * as THREE from 'three';
import { color, pass, screenUV, texture } from 'three/tsl';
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
let bgIntensity = 1;

// base scene, mask scene, other (zombie) scene
const baseScene = new THREE.Scene();
baseScene.backgroundNode = bgColor.mul(bgVignette.mul(color(0xa78ff6).mul(bgIntensity)));

const otherScene = new THREE.Scene();
bgColor = screenUV.y.mix(color(0x000000), color(0xff9900));
otherScene.backgroundNode = bgColor.mul(bgVignette.mul(color(0xa78ff6).mul(bgIntensity)));

// Y-bot
const texLoader = new THREE.TextureLoader();
const fbxLoader = new FBXLoader();
const matcap = texLoader.load('./assets/silver.jpg');
matcap.colorSpace = THREE.SRGBColorSpace;
const bot = await fbxLoader.loadAsync('./assets/bot.fbx');
bot.scale.setScalar(0.045);
bot.position.set(0, -2, 0);
bot.traverse((c) => {
  if (c.isMesh && c.material.name === "Alpha_Body_MAT") {
    c.material = new THREE.MeshMatcapMaterial({ matcap });
    c.castShadow = true;
  }
});
baseScene.add(bot);

// Zombie setup
const zombie = await fbxLoader.loadAsync('./assets/zombie.fbx');
zombie.scale.setScalar(0.04);
zombie.position.set(0, -1.8, 0);
zombie.traverse((c) => { if (c.isMesh) { c.castShadow = true; } });
otherScene.add(zombie);

// add a ground plane
const groundGeometry = new THREE.PlaneGeometry(20, 20, 20, 20);
const groundMaterial = new THREE.ShadowMaterial({ opacity: 0.6 });
// const groundMaterial = new THREE.MeshBasicMaterial({ wireframe: true }); // debug
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -2;
ground.receiveShadow = true;
baseScene.add(ground);

const ground2 = ground.clone();
otherScene.add(ground2);

const keyLight = new THREE.DirectionalLight(0xffffff, 1);
keyLight.castShadow = true;
keyLight.position.set(1, 1, 1);
baseScene.add(keyLight);

const keyLightClone = keyLight.clone();
keyLightClone.color = new THREE.Color(0xff0000);
keyLightClone.intensity = 10;
otherScene.add(keyLightClone);

const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x000000, 2);
baseScene.add(hemisphereLight);

const otherHemiLight = new THREE.HemisphereLight(0xffffff, 0x000000, 1);
otherScene.add(otherHemiLight);

// post processing
const base = pass(baseScene, camera);
const postProcessing = new THREE.PostProcessing(renderer);
postProcessing.outputNode = pass(otherScene, camera); // temp, to show other scene

function animate() {

  postProcessing.render();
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