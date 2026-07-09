/**
 * asteroid-belt.js — o cinturão de asteroides.
 * Um único InstancedMesh (um draw call) espalha milhares de rochas em um
 * anel centrado no Sol, entre as órbitas de Marte (raio 175) e Júpiter
 * (raio 270). O anel inteiro gira devagar em torno do Sol — movimento
 * orbital do cinturão — e cada rocha nasce com orientação e escala
 * aleatórias para quebrar a repetição.
 *
 * A parada da câmera ('belt', alvo em [215, 0, 0]) cai exatamente sobre
 * a faixa: raio 215 está dentro da banda 195–245.
 */

import * as THREE from 'three';
import { loadTexture } from '../loader.js';

const INNER_RADIUS = 195;
const OUTER_RADIUS = 245;
const VERTICAL_SPREAD = 6;

export function createAsteroidBelt(quality) {
  // Icosaedro sem subdivisão: a silhueta facetada já lê como rocha
  const geometry = new THREE.IcosahedronGeometry(1, 0);

  // O tom terroso multiplica o relevo lunar reaproveitado como
  // superfície rochosa genérica (nenhuma textura extra para baixar)
  const material = new THREE.MeshStandardMaterial({
    color: 0x9a8a76,
    roughness: 1,
    metalness: 0,
  });
  loadTexture('2k_moon.jpg').then((texture) => {
    material.map = texture;
    material.needsUpdate = true;
  });

  const mesh = new THREE.InstancedMesh(geometry, material, quality.asteroidCount);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < quality.asteroidCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    // sqrt no sorteio radial distribui por ÁREA (sem adensar o miolo)
    const t = Math.sqrt(Math.random());
    const radius = INNER_RADIUS + t * (OUTER_RADIUS - INNER_RADIUS);

    dummy.position.set(
      Math.cos(angle) * radius,
      (Math.random() - 0.5) * VERTICAL_SPREAD,
      Math.sin(angle) * radius
    );
    dummy.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );

    // Escala não uniforme: cada rocha vira um seixo irregular único
    const size = 0.12 + Math.random() * 0.5;
    dummy.scale.set(
      size,
      size * (0.5 + Math.random() * 0.9),
      size * (0.5 + Math.random() * 0.9)
    );

    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }

  mesh.name = 'body-belt';
  mesh.instanceMatrix.needsUpdate = true;

  const group = new THREE.Group();
  group.name = 'asteroid-belt';
  group.add(mesh);

  return {
    group,
    /** Movimento orbital: o anel inteiro gira em torno do Sol. */
    update(delta) {
      group.rotation.y += delta * 0.008;
    },
  };
}
