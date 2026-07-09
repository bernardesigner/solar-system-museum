/**
 * main.js — ponto de entrada e orquestração.
 * Ordem importa: dados → DOM das placas → cena 3D → scroll↔câmera → UI.
 * As placas precisam existir antes do ScrollTrigger medir a página.
 */

import { detectQuality } from './js/quality.js';
import { createScene } from './js/scene.js';
import { addLights } from './js/lights.js';
import { addStarfield } from './js/starfield.js';
import { createCameraPath, STOPS } from './js/camera-path.js';
import { initScroll } from './js/scroll.js';
import { addBaseBodies } from './js/bodies/base-bodies.js';
import { bindLoadingUI } from './js/loader.js';
import { buildPanels } from './ui/panels.js';
import { initNavigation } from './ui/navigation.js';

async function init() {
  const quality = detectQuality();

  const response = await fetch('data/celestial-bodies.json');
  const data = await response.json();

  // Placas de museu no DOM (define a altura total do percurso de scroll)
  buildPanels(data, document.getElementById('exhibit'));

  // Cena 3D
  const { renderer, scene, camera, onTick, start } = createScene(
    document.getElementById('scene'),
    quality
  );
  addLights(scene);
  addStarfield(scene, quality);

  // Tela de preload ligada ao carregamento REAL das texturas.
  // Ligamos ANTES de addBaseBodies (que enfileira todas as texturas no
  // LoadingManager) para capturar todo o progresso desde o primeiro item.
  const loading = document.getElementById('loading');
  const loadingFill = document.getElementById('loading-fill');
  const loadStart = performance.now();
  let revealed = false;

  const revealMuseum = () => {
    if (revealed) return;
    revealed = true;
    // Tempo mínimo de exibição para as órbitas serem vistas mesmo quando
    // as texturas chegam quase instantaneamente (cache / localhost)
    const wait = Math.max(0, 1400 - (performance.now() - loadStart));
    setTimeout(() => {
      loading.classList.add('is-done');
      setTimeout(() => (loading.hidden = true), 900);
    }, wait);
  };

  bindLoadingUI({
    onProgress: (ratio) => {
      loadingFill.style.width = `${Math.round(ratio * 100)}%`;
    },
    onDone: revealMuseum,
  });

  // Rede de segurança: uma textura que falhe ou trave não pode prender o
  // visitante na tela de preload indefinidamente
  setTimeout(() => {
    loadingFill.style.width = '100%';
    revealMuseum();
  }, 8000);

  const bodies = addBaseBodies(scene, quality);

  // Rotação individual de cada corpo (velocidades diferenciadas por
  // capítulo virão depois; a base já gira para a cena respirar)
  onTick((delta) => bodies.update(delta));

  // Scroll → câmera + placas
  const path = createCameraPath();
  // Os stops da UI vêm do JSON (nomes); a ordem casa com STOPS por contrato
  const stopsData = data.stops;
  console.assert(
    stopsData.length === STOPS.length,
    'data/celestial-bodies.json e camera-path.js devem ter o mesmo nº de paradas'
  );

  let navigation;
  const scrollControl = initScroll({
    camera,
    path,
    quality,
    onStopChange: (index) => navigation?.setActiveStop(index),
    onProgress: (progress) => navigation?.setProgress(progress),
  });

  navigation = initNavigation({ stops: stopsData, scrollControl });
  navigation.setActiveStop(0);

  start();

  // Handle de depuração/validação: permite dirigir a câmera pelo console
  // (ex.: __museum.goTo(0.5)) sem depender do scroll — usado na validação
  // visual de cada capítulo
  window.__museum = {
    camera,
    path,
    stops: STOPS,
    progressFromScroll: scrollControl.progressFromScroll,
    goTo(progress) {
      path.apply(camera, progress);
      renderer.render(scene, camera);
    },
  };
}

init().catch((error) => {
  console.error('Falha ao abrir o museu:', error);
  document.querySelector('.loading-hint').textContent =
    'Algo falhou ao carregar a exposição. Recarregue a página para tentar de novo.';
});
