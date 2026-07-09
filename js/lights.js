/**
 * lights.js — iluminação da exposição.
 * Uma única fonte real (o Sol, no centro) + ambiente fraca para que o
 * lado noturno dos planetas não fique 100% preto na tela.
 */

import * as THREE from 'three';

export function addLights(scene) {
  // decay = 0: luz não atenua com a distância — nas escalas comprimidas
  // do museu, a atenuação física apagaria os planetas externos
  const sunLight = new THREE.PointLight(0xfff4e0, 2.4, 0, 0);
  sunLight.position.set(0, 0, 0);
  scene.add(sunLight);

  const ambient = new THREE.AmbientLight(0x2a3348, 0.55);
  scene.add(ambient);

  return { sunLight, ambient };
}
