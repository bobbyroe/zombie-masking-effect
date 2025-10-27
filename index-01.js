import * as THREE from 'three';
import { color, pass, screenUV } from 'three/tsl';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const w = window.innerWidth;
const h = window.innerHeight;
const camera = new THREE.PerspectiveCamera(50, w / h, 1, 1000);
camera.position.z = 20;
const renderer = new THREE.WebGPURenderer();
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(w, h);
document.body.appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

let bgColor = screenUV.y.mix(color(0x000000), color(0x004488));
let bgVignette = screenUV.distance(.5).remapClamp(0.0, 0.6).oneMinus();
let bgNode = bgColor.mul(bgVignette.mul(color(0xa78ff6)));

const baseScene = new THREE.Scene();
baseScene.backgroundNode = bgNode;

const boxGeometry = new THREE.BoxGeometry(2, 2, 2);
const boxMaterial = new THREE.MeshLambertMaterial();
const box = new THREE.Mesh(boxGeometry, boxMaterial);
baseScene.add(box);

const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x000000, 2);
baseScene.add(hemisphereLight);

function animate() {

  box.rotation.x += 0.01;
  box.rotation.y += 0.006;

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