import * as THREE from 'three';
import { CONFIG } from './config.js';

export class EntityManager {
  constructor(scene) {
    this.scene = scene;
    this.items = [];
  }

  createRock() {
    const group = new THREE.Group();
    const geometry = new THREE.DodecahedronGeometry(1 + Math.random() * 0.5, 1);
    const material = new THREE.MeshStandardMaterial({
      color: 0x575c5e,
      roughness: 1
    });

    const rock = new THREE.Mesh(geometry, material);
    rock.scale.set(
      1 + Math.random(),
      0.8 + Math.random(),
      1 + Math.random()
    );
    rock.castShadow = true;
    group.add(rock);
    group.position.set(
      (Math.random() - 0.5) * 13,
      0.2,
      CONFIG.spawning.spawnZ
    );

    this.scene.add(group);
    this.items.push({ mesh: group, type: 'rock' });
  }

  createCoin() {
    const coin = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.13, 12, 24),
      new THREE.MeshStandardMaterial({
        color: 0xffc928,
        metalness: 0.9,
        roughness: 0.18,
        emissive: 0x664000
      })
    );

    coin.position.set(
      (Math.random() - 0.5) * 12,
      1.3,
      CONFIG.spawning.spawnZ
    );
    coin.rotation.x = Math.PI / 2;
    this.scene.add(coin);
    this.items.push({ mesh: coin, type: 'coin' });
  }

  remove(index) {
    const item = this.items[index];
    this.scene.remove(item.mesh);

    item.mesh.traverse((child) => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach((material) => material.dispose());
        } else {
          child.material.dispose();
        }
      }
    });

    this.items.splice(index, 1);
  }

  clear() {
    for (let i = this.items.length - 1; i >= 0; i--) {
      this.remove(i);
    }
  }
}
