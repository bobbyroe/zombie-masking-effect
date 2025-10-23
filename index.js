import * as THREE from 'three';
import { color, pass, screenUV, texture } from 'three/tsl';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// background
let bgColor = screenUV.y.mix(color(0x000000), color(0x004488));
let bgVignette = screenUV.distance(.5).remapClamp(0.0, 0.6).oneMinus();
let bgIntensity = 1;

// scene
const baseScene = new THREE.Scene();
baseScene.backgroundNode = bgColor.mul(bgVignette.mul(color(0xa78ff6).mul(bgIntensity)));

const maskScene1 = new THREE.Scene();
const box = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 4));
maskScene1.add(box);

const textureScene = new THREE.Scene();
bgColor = screenUV.y.mix(color(0x000000), color(0x884400));
textureScene.backgroundNode = baseScene.backgroundNode.sub(0.01);
const icoGeo = new THREE.IcosahedronGeometry(1, 0);
const wireMat = new THREE.MeshBasicMaterial({
  color: 0xff0000,
  wireframe: true,
});
const wireSphere = new THREE.Mesh(icoGeo, wireMat);
textureScene.add(wireSphere);

const pbrMat = new THREE.MeshStandardMaterial({
  color: 0x884400,
  // metalness: 1.0,
  roughness: 0.0,
});
const pbrSphere = new THREE.Mesh(icoGeo, pbrMat);
baseScene.add(pbrSphere);


const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x000000, 1);
baseScene.add(hemisphereLight);


const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 1, 1000);
camera.position.z = 10;

// renderer
const w = window.innerWidth;
const h = window.innerHeight;
const renderer = new THREE.WebGPURenderer();
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(w, h);
renderer.setAnimationLoop(animate);
document.body.appendChild(renderer.domElement);

window.addEventListener('resize', onWindowResize);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
const renderTarget = new THREE.RenderTarget(w, h);

// post processing
const base = pass(baseScene, camera);
const sceneMask1 = pass(maskScene1, camera).a;

let compose = base;
compose = sceneMask1.mix(compose, texture(renderTarget.texture));
const postProcessing = new THREE.PostProcessing(renderer);
postProcessing.outputNode = compose;

// Mouse Interactivity
const raycaster = new THREE.Raycaster();
const pointerPos = new THREE.Vector2(0, 0);
const mousePos = new THREE.Vector3(0, 0, 0);

const mousePlaneGeo = new THREE.PlaneGeometry(48, 48, 48, 48);
const mousePlaneMat = new THREE.MeshBasicMaterial({
  wireframe: true,
  color: 0x00ff00,
  transparent: true,
  opacity: 0.0
});
const mousePlane = new THREE.Mesh(mousePlaneGeo, mousePlaneMat);
mousePlane.position.set(0, 0, 0.2);
baseScene.add(mousePlane);


window.addEventListener('mousemove', (evt) => {
  pointerPos.set(
    (evt.clientX / window.innerWidth) * 2 - 1,
    -(evt.clientY / window.innerHeight) * 2 + 1
  );
});

let cameraDirection = new THREE.Vector3();

function handleRaycast() {
  // orient the mouse plane to the camera
  camera.getWorldDirection(cameraDirection);
  cameraDirection.multiplyScalar(-1);
  mousePlane.lookAt(cameraDirection);

  raycaster.setFromCamera(pointerPos, camera);
  const intersects = raycaster.intersectObjects(
    [mousePlane],
    false
  );
  if (intersects.length > 0) {
    mousePos.copy(intersects[0].point);
  }
}

function animate() {
  handleRaycast();
  const time = performance.now() * 0.001 + 6000;

  box.position.x += (mousePos.x - box.position.x) * 0.02;
  box.position.y += (mousePos.y - box.position.y) * 0.02;
  box.rotation.x = time;
  box.rotation.y = time / 2;

  wireSphere.rotation.x = time / 2;
  wireSphere.rotation.y = time / 3;
  wireSphere.rotation.z = time / 4;
  pbrSphere.rotation.copy(wireSphere.rotation);

  renderer.setRenderTarget(renderTarget);
  renderer.render(textureScene, camera);
  renderer.setRenderTarget(null);

  postProcessing.render();
  controls.update();
}

function onWindowResize() {
  const width = window.innerWidth;
  const height = window.innerHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);

}

// add a "hit" quad
// create a mask from rapier physics balls chasing mouse
// have the cube follow the mouse

// composite the 'mask' layer pass too

// load 3 env maps 