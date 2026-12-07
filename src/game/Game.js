import * as THREE from 'three';
import { CONFIG } from './config.js';
import { createScene } from './scene.js';
import { createOcean } from './ocean.js';
import { createShip, resetShip } from './ship.js';
import { EngineAudio } from './audio.js';
import { WakeEffect, createClouds } from './effects.js';
import { EntityManager } from './entities.js';
import { Controls } from './controls.js';

export class Game {
  constructor() {
    const { scene, camera, renderer } = createScene();

    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;

    this.ocean = createOcean(scene, camera);
    this.ship = createShip(scene);
    this.clouds = createClouds(scene);
    this.wake = new WakeEffect(scene);
    this.entities = new EntityManager(scene);
    this.controls = new Controls();
    this.audio = new EngineAudio();

    this.clock = new THREE.Clock();
    this.running = false;
    this.distance = 0;
    this.coins = 0;
    this.speed = CONFIG.movement.normalSpeed;
    this.boostEnergy = 100;
    this.spawnTimer = 0;
    this.coinTimer = 0;
    this.wakeTimer = 0;

    this.bindUI();
    window.addEventListener('resize', () => this.resize());
  }

  bindUI() {
    document.getElementById('start').addEventListener('click', () => {
      this.startGame();
    });
  }

  start() {
    this.animate();
  }

  startGame() {
    this.distance = 0;
    this.coins = 0;
    this.speed = CONFIG.movement.normalSpeed;
    this.boostEnergy = 100;
    this.spawnTimer = 0;
    this.coinTimer = 0;
    this.wakeTimer = 0;

    this.entities.clear();
    this.wake.clear();
    resetShip(this.ship);
    this.camera.position.set(0, 8, 15);

    document.getElementById('distance').textContent = '0';
    document.getElementById('coins').textContent = '0';
    document.getElementById('boostFill').style.width = '100%';

    document.getElementById('title').textContent = 'Ocean Route';
    document.getElementById('description').textContent =
      'Explore the endless ocean, avoid rocks, collect gold and use nitro to escape dangerous situations.';
    document.getElementById('start').textContent = 'START GAME';
    document.getElementById('overlay').style.display = 'none';

    this.audio.start();
    this.running = true;
  }

  gameOver() {
    this.running = false;
    this.audio.stop();

    document.getElementById('title').textContent = 'GAME OVER';
    document.getElementById('description').innerHTML =
      `Distance: ${Math.floor(this.distance)} meters<br>Coins collected: ${this.coins}`;
    document.getElementById('start').textContent = 'PLAY AGAIN';
    document.getElementById('overlay').style.display = 'flex';
  }

  updateEnvironment(delta, time) {
    this.ocean.update(time);

    this.clouds.forEach((cloud) => {
      cloud.position.x += delta * 0.3;
      if (cloud.position.x > 70) cloud.position.x = -70;
    });

    this.ship.position.y =
      CONFIG.ship.startY + Math.sin(time * 2.5) * 0.12;
  }

  updateMovement(delta) {
    const { controls, ship } = this;
    const movement = CONFIG.movement;
    const moveSpeed = movement.horizontalSpeed * delta;

    if (controls.left) ship.position.x -= moveSpeed;
    if (controls.right) ship.position.x += moveSpeed;
    if (controls.forward) ship.position.z -= moveSpeed * movement.forwardSpeed;
    if (controls.backward) ship.position.z += moveSpeed * movement.forwardSpeed;

    ship.position.x = THREE.MathUtils.clamp(
      ship.position.x, CONFIG.ship.minX, CONFIG.ship.maxX
    );
    ship.position.z = THREE.MathUtils.clamp(
      ship.position.z, CONFIG.ship.minZ, CONFIG.ship.maxZ
    );

    const targetTilt = controls.left ? 0.32 : controls.right ? -0.32 : 0;
    ship.rotation.z = THREE.MathUtils.lerp(
      ship.rotation.z, targetTilt, delta * 5
    );
  }

  updateBoost(delta) {
    const movement = CONFIG.movement;
    const boosting = this.controls.boosting && this.boostEnergy > 0;

    if (boosting) {
      this.boostEnergy -= movement.boostDrain * delta;
    } else {
      this.boostEnergy += movement.boostRecharge * delta;
    }

    this.boostEnergy = THREE.MathUtils.clamp(this.boostEnergy, 0, 100);

    document.getElementById('boostFill').style.width =
      `${this.boostEnergy}%`;

    const normalSpeed = Math.min(
      movement.normalSpeed + this.distance * movement.speedGrowth,
      movement.maxSpeed
    );

    this.speed = boosting
      ? normalSpeed * movement.boostMultiplier
      : normalSpeed;

    const targetScale = boosting ? 1.15 : 1;
    this.ship.scale.x = THREE.MathUtils.lerp(
      this.ship.scale.x, targetScale, delta * 4
    );

    this.audio.update(delta, boosting, this.speed);
    return boosting;
  }

  updateCamera(delta, boosting) {
    this.camera.position.x = THREE.MathUtils.lerp(
      this.camera.position.x, this.ship.position.x * 0.55, delta * 3
    );
    this.camera.position.y = THREE.MathUtils.lerp(
      this.camera.position.y, boosting ? 9 : 8, delta * 2
    );
    this.camera.position.z = THREE.MathUtils.lerp(
      this.camera.position.z, this.ship.position.z + 10, delta * 2
    );
    this.camera.lookAt(this.ship.position.x * 0.4, 0, -10);
  }

  updateSpawning(delta) {
    this.spawnTimer += delta;
    this.coinTimer += delta;

    const rockInterval = Math.max(
      CONFIG.spawning.minRockInterval,
      CONFIG.spawning.rockInterval - this.distance * 0.0008
    );

    if (this.spawnTimer > rockInterval) {
      this.entities.createRock();
      this.spawnTimer = 0;
    }

    if (this.coinTimer > CONFIG.spawning.coinInterval) {
      this.entities.createCoin();
      this.coinTimer = 0;
    }
  }

  updateEntities(delta, time) {
    for (let i = this.entities.items.length - 1; i >= 0; i--) {
      const item = this.entities.items[i];
      const object = item.mesh;

      object.position.z += this.speed * delta * 22;

      if (item.type === 'coin') {
        object.rotation.y += delta * 3;
        object.position.y = 1.3 + Math.sin(time * 3 + i) * 0.2;
      }

      const dx = object.position.x - this.ship.position.x;
      const dz = object.position.z - this.ship.position.z;

      if (item.type === 'coin' && Math.sqrt(dx * dx + dz * dz) < 1.5) {
        this.coins += 1;
        document.getElementById('coins').textContent = this.coins;
        this.entities.remove(i);
        continue;
      }

      if (item.type === 'rock' && Math.abs(dx) < 1.5 && Math.abs(dz) < 2) {
        this.gameOver();
        return;
      }

      if (object.position.z > 15) {
        this.entities.remove(i);
      }
    }
  }

  updateGame(delta, time) {
    this.updateMovement(delta);
    const boosting = this.updateBoost(delta);

    this.wakeTimer += delta;
    if (this.wakeTimer > (boosting ? 0.025 : 0.08)) {
      this.wake.spawn(this.ship);
      this.wakeTimer = 0;
    }

    this.wake.update(delta);
    this.updateCamera(delta, boosting);

    this.distance += this.speed * delta * 12;
    document.getElementById('distance').textContent =
      Math.floor(this.distance);

    this.updateSpawning(delta);
    this.updateEntities(delta, time);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = Math.min(this.clock.getDelta(), 0.04);
    const time = this.clock.elapsedTime;

    this.updateEnvironment(delta, time);

    if (this.running) {
      this.updateGame(delta, time);
    } else {
      this.ship.rotation.z = Math.sin(time) * 0.04;
      this.camera.position.x = Math.sin(time * 0.2) * 1.2;
      this.camera.lookAt(0, 0, -10);
    }

    this.renderer.render(this.scene, this.camera);
  }

  resize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }
}
