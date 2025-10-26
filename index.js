import * as THREE from 'three';
import { color, pass, screenUV, texture } from 'three/tsl';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";
import RAPIER from 'rapier';
import { getBody, getMouseBall } from './getBodies.js';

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

const maskScene = new THREE.Scene();
const otherScene = new THREE.Scene();
bgColor = screenUV.y.mix(color(0x000000), color(0x884400));
otherScene.backgroundNode = baseScene.backgroundNode.sub(0.01); // slightly darker

// animations
const fbxLoader = new FBXLoader();
const dancingFbxs = [
  "Bboy Hip Hop Move",
  "Breakdance Freeze Var 2",
  "Breakdance Ready",
  "Dancing",
  "Hip Hop Dancing",
  "Hip Hop Dancing2",
  "Robot Hip Hop Dance",
  "Rumba Dancing",
  "Swing Dancing",
];
const apath = "./assets/dancing/";
const animations = await Promise.all(
  dancingFbxs.map(async (name) => {
    let fbx = await fbxLoader.loadAsync(`${apath}${name}.fbx`);
    let anim = fbx.animations[0];
    anim.name = name;
    return anim;
  })
);

// Y-bot setup
const bot = await fbxLoader.loadAsync('./assets/bot.fbx');
bot.scale.setScalar(0.045);
bot.position.set(0, -2, 0);
bot.traverse((c) => { if (c.isMesh) { c.castShadow = true; } });
{
  const mixer = new THREE.AnimationMixer(bot);
  const actions = animations.map((anim) => {
    return mixer.clipAction(anim);
  });
  let previousAction = null;
  function playAnimationClip(index) {
    const action = actions[index];
    if (action !== previousAction) {
      previousAction?.fadeOut(2);
      action.reset();
      action.fadeIn(2);
      action.play();
      previousAction = action;
    }
  }
  function update(t) {
    mixer.update(t); // animation speed
  }
  bot.userData = { mixer, update, playAnimationClip };
}
baseScene.add(bot);

// Zombie setup
const zombie = await fbxLoader.loadAsync('./assets/zombie.fbx');
zombie.scale.setScalar(0.04);
zombie.position.set(0, -1.8, 0);
zombie.traverse((c) => { if (c.isMesh) { c.castShadow = true; } });
{
  const mixer = new THREE.AnimationMixer(zombie);
  const actions = animations.map((anim) => {
    return mixer.clipAction(anim);
  });
  let previousAction = null;
  function playAnimationClip(index) {
    const action = actions[index];
    if (action !== previousAction) {
      previousAction?.fadeOut(2);
      action.reset();
      action.fadeIn(2);
      action.play();
      previousAction = action;
    }
  }
  function update(t) {
    mixer.update(t); // animation speed
  }
  zombie.userData = { mixer, update, playAnimationClip };
}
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

// physics
await RAPIER.init();
const gravity = { x: 0.0, y: 0, z: 0.0 };
const world = new RAPIER.World(gravity);

const bodiesGroup = new THREE.Group();
bodiesGroup.userData.update = () => {
  bodiesGroup.children.forEach((c) => c.userData.update(mousePos));
};
maskScene.add(bodiesGroup);
const numBodies = 120;
for (let i = 0; i < numBodies; i++) {
  const body = getBody(RAPIER, world);
  bodiesGroup.add(body);
}

// post processing
const base = pass(baseScene, camera);
const sceneMask = pass(maskScene, camera).a;

const renderTarget = new THREE.RenderTarget(w, h);
const compose = sceneMask.mix(base, texture(renderTarget.texture));
const postProcessing = new THREE.PostProcessing(renderer);
postProcessing.outputNode = compose;

// Mouse Interactivity
const mouseBall = getMouseBall(RAPIER, world);
maskScene.add(mouseBall);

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

const clock = new THREE.Clock();
let nextTime = 2;
function animate() {
  const delta = clock.getDelta();
  handleRaycast();
  world.step();
  bodiesGroup.userData.update();
  mouseBall.userData.update(mousePos);

  bot.userData.update(delta);
  zombie.userData.update(delta);

  renderer.setRenderTarget(renderTarget);
  renderer.render(otherScene, camera);
  renderer.setRenderTarget(null);

  postProcessing.render();
  controls.update();

  if (clock.getElapsedTime() > nextTime) {
    let index = Math.floor(Math.random() * animations.length);
    bot.userData.playAnimationClip(index);
    zombie.userData.playAnimationClip(index);
    nextTime += 4;
  }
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

// try a chrome material for the bot

// replace zombie with skeleton

