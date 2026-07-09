/**
 * scene.js — renderer, cena, câmera e loop de animação.
 * O loop usa requestAnimationFrame e expõe um registro de callbacks:
 * cada módulo (rotação de planetas, partículas...) registra o seu
 * em vez de criar loops paralelos.
 */

import * as THREE from 'three';

export function createScene(canvas, quality) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: quality.antialias,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(quality.dpr);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // ACES dá o rolloff cinematográfico nos brancos do Sol sem estourar
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  // Sombras dinâmicas ficam desligadas por decisão de performance
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070f); // = --color-bg

  const camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / window.innerHeight,
    0.1,
    4000
  );

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const tickCallbacks = new Set();
  const clock = new THREE.Clock();

  function loop() {
    const delta = clock.getDelta();
    const elapsed = clock.elapsedTime;
    for (const cb of tickCallbacks) cb(delta, elapsed);
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }

  return {
    renderer,
    scene,
    camera,
    /** Registra um callback (delta, elapsed) chamado a cada frame. */
    onTick(cb) {
      tickCallbacks.add(cb);
      return () => tickCallbacks.delete(cb);
    },
    start() {
      requestAnimationFrame(loop);
    },
  };
}
