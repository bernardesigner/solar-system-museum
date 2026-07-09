/**
 * loader.js — carregamento de texturas (e futuros modelos .glb).
 * - Cache: cada textura é carregada uma única vez.
 * - Lazy: nada é baixado na carga inicial; cada corpo pede sua textura
 *   quando o capítulo correspondente for construído / o scroll se aproximar.
 * - LoadingManager alimenta a barra da tela de carregamento.
 */

import * as THREE from 'three';

const manager = new THREE.LoadingManager();
const textureLoader = new THREE.TextureLoader(manager);
const cache = new Map();

/** Liga a barra de progresso da tela de carregamento ao manager. */
export function bindLoadingUI({ onProgress, onDone }) {
  manager.onProgress = (_url, loaded, total) => onProgress(loaded / total);
  manager.onLoad = onDone;
}

/** Carrega (ou reaproveita) uma textura de /textures. */
export function loadTexture(file, { colorSpace = THREE.SRGBColorSpace } = {}) {
  if (cache.has(file)) return cache.get(file);
  const promise = new Promise((resolve, reject) => {
    textureLoader.load(
      `textures/${file}`,
      (texture) => {
        texture.colorSpace = colorSpace;
        texture.anisotropy = 4;
        resolve(texture);
      },
      undefined,
      reject
    );
  });
  cache.set(file, promise);
  return promise;
}

/**
 * Ponto de extensão para modelos 3D reais (sondas, naves) nos próximos
 * capítulos: GLTFLoader + DRACOLoader já configurados, sem custo até
 * o primeiro uso (import dinâmico).
 */
export async function loadModel(file) {
  const [{ GLTFLoader }, { DRACOLoader }] = await Promise.all([
    import('three/addons/loaders/GLTFLoader.js'),
    import('three/addons/loaders/DRACOLoader.js'),
  ]);
  const draco = new DRACOLoader();
  draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.1/examples/jsm/libs/draco/');
  const gltf = new GLTFLoader(manager);
  gltf.setDRACOLoader(draco);
  return new Promise((resolve, reject) => {
    gltf.load(`models/${file}`, resolve, undefined, reject);
  });
}
