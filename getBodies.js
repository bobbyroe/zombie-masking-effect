import * as THREE from "three";

function getBody(RAPIER, world) {
  const size = 0.3 + Math.random() * 0.2;
  const range = 6;
  const density = 0.1;
  let x = Math.random() * range - range * 0.5;
  let y = Math.random() * range - range * 0.5 + 3;
  let z = Math.random() * range - range * 0.5;
  // physics
  let rigidBodyDesc = RAPIER.RigidBodyDesc.dynamic()
    .setTranslation(x, y, z)
    .setLinearDamping(1.0);
  let rigid = world.createRigidBody(rigidBodyDesc);
  let colliderDesc = RAPIER.ColliderDesc.ball(size)
    .setDensity(density);
  world.createCollider(colliderDesc, rigid);

  const geometry = new THREE.IcosahedronGeometry(size, 4);
  const material = new THREE.MeshBasicMaterial({
    color: 0xe0e0e0
  });
  const mesh = new THREE.Mesh(geometry, material);

  // const wireMat = new THREE.MeshBasicMaterial({
  //   color: 0x990000,
  //   wireframe: true
  // });
  // const wireMesh = new THREE.Mesh(geometry, wireMat);
  // wireMesh.scale.setScalar(1.001);
  // mesh.add(wireMesh);

  function update(mousePos) {
    rigid.resetForces(true);
    let { x, y, z } = rigid.translation();
    let pos = new THREE.Vector3(x, y, z);
    let dir = pos.clone().sub(mousePos).normalize();
    rigid.addForce(dir.multiplyScalar(-1), true);
    mesh.position.set(x, y, z);
  }
  mesh.userData = { update };
  return mesh;
}

function getMouseBall(RAPIER, world) {
  const mouseSize = 0.25;
  const geometry = new THREE.IcosahedronGeometry(mouseSize, 8);
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
  });
  // const mouseLight = new THREE.PointLight(0xffffff, 1);
  const mouseMesh = new THREE.Mesh(geometry, material);
  // mouseMesh.add(mouseLight);
  // RIGID BODY
  let bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, 0, 0)
  let mouseRigid = world.createRigidBody(bodyDesc);
  let dynamicCollider = RAPIER.ColliderDesc.ball(mouseSize * 6.0);
  world.createCollider(dynamicCollider, mouseRigid);
  function update(mousePos) {
    mouseRigid.setTranslation({ x: mousePos.x, y: mousePos.y, z: mousePos.z });
    let { x, y, z } = mouseRigid.translation();
    mouseMesh.position.set(x, y, z);
  }
  mouseMesh.userData = { update };
  return mouseMesh;
}

export { getBody, getMouseBall };