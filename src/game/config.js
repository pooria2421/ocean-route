export const CONFIG = {
  ocean: {
    size: 180,
    segments: 220,
    positionZ: -35
  },
  ship: {
    startX: 0,
    startY: 0.15,
    startZ: 4,
    minX: -6.5,
    maxX: 6.5,
    minZ: 1,
    maxZ: 7
  },
  movement: {
    horizontalSpeed: 9,
    forwardSpeed: 0.5,
    normalSpeed: 0.35,
    maxSpeed: 0.85,
    speedGrowth: 0.0008,
    boostMultiplier: 2.1,
    boostDrain: 35,
    boostRecharge: 12
  },
  spawning: {
    rockInterval: 1.8,
    minRockInterval: 0.9,
    coinInterval: 2.6,
    spawnZ: -85
  }
};
