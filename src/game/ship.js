import * as THREE from 'three';
import { CONFIG } from './config.js';

export function createShip(scene) {
  const ship = new THREE.Group();
  scene.add(ship);
  console.log('Ship created');
  const red = new THREE.MeshStandardMaterial({
    color: 0xb92535, roughness: 0.32, metalness: 0.25
  });
  const white = new THREE.MeshStandardMaterial({
    color: 0xe8edf0, roughness: 0.35
  });
  const dark = new THREE.MeshStandardMaterial({
    color: 0x172c40, roughness: 0.4
  });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x41bce5, roughness: 0.12, metalness: 0.5, clearcoat: 1
  });

  function part(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    ship.add(mesh);
    return mesh;
  }

  part(new THREE.BoxGeometry(1.5, 0.6, 3.3), red, 0, 0.1, 0);

  const bow = part(new THREE.ConeGeometry(0.77, 1.6, 4), red, 0, 0.1, -2);
  bow.rotation.x = -Math.PI / 2;

  part(new THREE.BoxGeometry(1.35, 0.12, 2.5), white, 0, 0.46, 0);
  part(new THREE.BoxGeometry(0.9, 0.85, 1.2), white, 0, 0.95, 0.4);
  part(new THREE.BoxGeometry(0.94, 0.4, 0.06), glass, 0, 1.15, -0.22);
  part(new THREE.BoxGeometry(1.1, 0.14, 1.4), dark, 0, 1.42, 0.4);
  part(new THREE.CylinderGeometry(0.13, 0.16, 0.7, 12), dark, 0.3, 1.8, 0.6);
  part(new THREE.BoxGeometry(0.08, 0.16, 3.3), dark, -0.74, 0.25, 0);
  part(new THREE.BoxGeometry(0.08, 0.16, 3.3), dark, 0.74, 0.25, 0);

  resetShip(ship);
  return ship;
}

export function resetShip(ship) {
  ship.position.set(
    CONFIG.ship.startX,
    CONFIG.ship.startY,
    CONFIG.ship.startZ
  );
  ship.rotation.set(0, 0, 0);
  ship.scale.set(1, 1, 1);
}
