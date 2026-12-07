# Ocean Route

A small 3D endless-Ocean Route game built with Three.js and Vite.

## Features

- Animated ocean shader with stylized reflections and highlights
- 3D player ship with a follow camera
- Procedural ship-engine audio using the Web Audio API
- Engine pitch and volume respond to speed and Nitro
- Wake particles, clouds, rocks and collectible coins
- Nitro boost with an energy meter
- Keyboard and touch steering
- Distance and coin HUD

## Requirements

- Node.js 18 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

## Controls

| Key | Action |
|---|---|
| A / Left Arrow | Steer left |
| D / Right Arrow | Steer right |
| W / Up Arrow | Move forward |
| S / Down Arrow | Move backward |
| Space | Nitro boost |

On touch devices, use the left and right buttons.

## Project structure

```text
ocean-survival/
├── index.html
├── package.json
├── README.md
└── src/
    ├── main.js
    ├── style.css
    └── game/
        ├── Game.js
        ├── config.js
        ├── scene.js
        ├── ocean.js
        ├── ship.js
        ├── audio.js
        ├── effects.js
        ├── entities.js
        └── controls.js
```

## Audio note

The engine is synthesized in real time with oscillators and filters. It is an engine-like procedural sound, not a recording of a real marine engine. Browsers require a user interaction before audio can start, so sound begins when the Start Game button is clicked.
# ocean-route
