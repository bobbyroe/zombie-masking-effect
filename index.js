import * as THREE from 'three';
import { color, pass, screenUV, texture } from 'three/tsl';

let camera, postProcessing, renderer;
let box, torus, torusKnot;

init();

function init() {
  // background
  const bgColor = screenUV.y.mix(color(0x000000), color(0x004488));
  const bgVignette = screenUV.distance(.5).remapClamp(0.0, 0.6).oneMinus();
  const bgIntensity = 1;

  // scene
  const baseScene = new THREE.Scene();
  baseScene.backgroundNode = bgColor.mul(bgVignette.mul(color(0xa78ff6).mul(bgIntensity)));

  const maskScene1 = new THREE.Scene();
  box = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 4));
  maskScene1.add(box);

  const maskScene2 = new THREE.Scene();
  torus = new THREE.Mesh(new THREE.TorusGeometry(3, 1, 16, 32));
  maskScene2.add(torus);

  const maskScene3 = new THREE.Scene();
  torusKnot = new THREE.Mesh(new THREE.TorusKnotGeometry(1, 0.4, 256, 32));
  maskScene3.add(torusKnot);

  camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 1, 1000);
  camera.position.z = 10;

  // textures
  const texture1 = new THREE.TextureLoader().load('./img/torus-knot.png');
  texture1.colorSpace = THREE.SRGBColorSpace;
  texture1.minFilter = THREE.LinearFilter;
  texture1.generateMipmaps = false;
  texture1.flipY = false;

  const texture2 = new THREE.TextureLoader().load('./img/2294472375_24a3b8ef46_o.jpg');
  texture2.colorSpace = THREE.SRGBColorSpace;
  texture2.flipY = false;

  const texture3 = new THREE.TextureLoader().load('./img/758px-Canestra_di_frutta_(Caravaggio).jpg');
  texture3.colorSpace = THREE.SRGBColorSpace;
  texture3.flipY = false;

  // renderer
  renderer = new THREE.WebGPURenderer();
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setAnimationLoop(animate);
  document.body.appendChild(renderer.domElement);

  window.addEventListener('resize', onWindowResize);

  // post processing
  const base = pass(baseScene, camera);
  const sceneMask1 = pass(maskScene1, camera).a;
  const sceneMask2 = pass(maskScene2, camera).a;
  const sceneMask3 = pass(maskScene3, camera).a;

  let compose = base;
  compose = sceneMask1.mix(compose, texture(texture1));
  compose = sceneMask2.mix(compose, texture(texture2));
  compose = sceneMask3.mix(compose, texture(texture3));


  postProcessing = new THREE.PostProcessing(renderer);
  postProcessing.outputNode = compose;

}

function onWindowResize() {
  const width = window.innerWidth;
  const height = window.innerHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);

}

function animate() {
  const time = performance.now() * 0.001 + 6000;

  box.position.x = Math.cos(time / 1.5) * 2;
  box.position.y = Math.sin(time) * 2;
  box.rotation.x = time;
  box.rotation.y = time / 2;

  torus.position.x = Math.cos(time) * 2;
  torus.position.y = Math.sin(time / 1.5) * 2;
  torus.rotation.x = time;
  torus.rotation.y = time / 2;

  torusKnot.position.x = Math.cos(time) * 1;
  torusKnot.position.y = Math.sin(time / 1.0) * 1.5;
  torusKnot.rotation.x = time;
  torusKnot.rotation.y = time / 2;

  postProcessing.render();

}