import * as THREE from 'three';

export class WakeEffect {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.geometry = new THREE.SphereGeometry(0.12, 8, 8);
  }

  spawn(ship) {
    const material = new THREE.MeshBasicMaterial({
      color: 0xc5f4ff,
      transparent: true,
      opacity: 0.55
    });

    const mesh = new THREE.Mesh(this.geometry, material);
    mesh.position.set(
      ship.position.x + (Math.random() - 0.5) * 0.9,
      -0.15,
      ship.position.z + 1.7
    );
    mesh.scale.setScalar(0.5 + Math.random());
    this.scene.add(mesh);
    this.particles.push({ mesh, life: 1, speed: 0.7 + Math.random() });
  }

  update(delta) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      particle.life -= delta * 0.75;
      particle.mesh.position.z += delta * particle.speed * 3;
      particle.mesh.scale.multiplyScalar(1 + delta * 0.8);
      particle.mesh.material.opacity = Math.max(0, particle.life * 0.5);

      if (particle.life <= 0) {
        this.removeParticle(i);
      }
    }
  }

  clear() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.removeParticle(i);
    }
  }

  removeParticle(index) {
    const particle = this.particles[index];
    this.scene.remove(particle.mesh);
    particle.mesh.material.dispose();
    this.particles.splice(index, 1);
  }
}

export function createClouds(scene) {
  const clouds = [];

  for (let i = 0; i < 22; i++) {
    const cloud = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 1
    });

    for (let j = 0; j < 5; j++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(1.3 + Math.random(), 16, 12),
        material
      );
      puff.position.set(j * 1.3, Math.random(), 0);
      puff.scale.y = 0.5;
      cloud.add(puff);
    }

    cloud.position.set(
      (Math.random() - 0.5) * 120,
      19 + Math.random() * 18,
      -Math.random() * 160
    );

    scene.add(cloud);
    clouds.push(cloud);
  }

  return clouds;
}
