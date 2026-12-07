import * as THREE from 'three';
import { CONFIG } from './config.js';

const vertexShader = `
uniform float uTime;
varying vec3 vWorldPosition;
varying vec3 vNormal;
varying float vFoam;

float wave(vec2 p) {
  float a = sin(p.x * 0.12 + uTime * 1.1) * 0.28;
  float b = sin(p.y * 0.17 - uTime * 1.4) * 0.18;
  float c = sin((p.x + p.y) * 0.09 + uTime * 0.8) * 0.12;
  float d = sin(p.x * 0.3 + p.y * 0.2 + uTime * 2.0) * 0.035;
  return a + b + c + d;
}

void main() {
  vec3 pos = position;
  pos.z += wave(pos.xy);

  float eps = 0.1;
  float dx = (wave(pos.xy + vec2(eps, 0.0)) -
              wave(pos.xy - vec2(eps, 0.0))) / (2.0 * eps);
  float dy = (wave(pos.xy + vec2(0.0, eps)) -
              wave(pos.xy - vec2(0.0, eps))) / (2.0 * eps);

  vNormal = normalize(normalMatrix * normalize(vec3(-dx, -dy, 1.0)));
  vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
  vWorldPosition = worldPosition.xyz;
  vFoam = smoothstep(0.22, 0.42, abs(dx) + abs(dy));
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}`;

const fragmentShader = `
uniform vec3 uCamera;
uniform vec3 uSunDirection;
uniform float uTime;
varying vec3 vWorldPosition;
varying vec3 vNormal;
varying float vFoam;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(uCamera - vWorldPosition);
  vec3 L = normalize(uSunDirection);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

  vec3 deepColor = vec3(0.005, 0.13, 0.25);
  vec3 shallowColor = vec3(0.02, 0.38, 0.53);
  float depth = 0.5 + 0.5 * sin(
    vWorldPosition.x * 0.025 +
    vWorldPosition.z * 0.018 + uTime * 0.2
  );

  vec3 waterColor = mix(deepColor, shallowColor, depth * 0.6);
  vec3 reflection = reflect(-L, N);
  float sunGlint = pow(max(dot(reflection, V), 0.0), 100.0);
  float broadGlint = pow(max(dot(reflection, V), 0.0), 12.0);

  waterColor += vec3(0.25, 0.65, 0.82) * fresnel * 0.65;
  waterColor += vec3(1.0, 0.85, 0.58) * sunGlint * 2.5;
  waterColor += vec3(0.3, 0.65, 0.8) * broadGlint * 0.25;
  waterColor = mix(waterColor, vec3(0.75, 0.92, 0.98), vFoam * 0.28);

  gl_FragColor = vec4(waterColor, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createOcean(scene, camera) {
  const geometry = new THREE.PlaneGeometry(
    CONFIG.ocean.size,
    CONFIG.ocean.size,
    CONFIG.ocean.segments,
    CONFIG.ocean.segments
  );

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uCamera: { value: camera.position },
      uSunDirection: {
        value: new THREE.Vector3(-0.5, 0.8, 0.4).normalize()
      }
    },
    vertexShader,
    fragmentShader
  });

  const ocean = new THREE.Mesh(geometry, material);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.set(0, -0.5, CONFIG.ocean.positionZ);
  scene.add(ocean);

  return {
    update(time) {
      material.uniforms.uTime.value = time;
      material.uniforms.uCamera.value.copy(camera.position);
    }
  };
}
