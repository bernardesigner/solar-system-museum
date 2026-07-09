/**
 * base-bodies.js — a camada base dos corpos celestes (Capítulo 0).
 * Cada corpo nasce como esfera texturizada na posição definitiva definida
 * em camera-path.js. As texturas 2K chegam de forma progressiva: a esfera
 * aparece de imediato com a cor média do corpo e recebe o mapa real assim
 * que o download termina — nada bloqueia a abertura do museu.
 *
 * Os capítulos 1–6 ENRIQUECEM cada corpo (emissão e partículas do Sol,
 * atmosferas, nuvens da Terra, luas orbitando, cinturão instanciado)
 * sem mexer na geografia nem no trilho da câmera.
 */

import * as THREE from 'three';
import { BODIES } from '../camera-path.js';
import { loadTexture } from '../loader.js';
import { createAsteroidBelt } from './asteroid-belt.js';

/** Textura e cor média de cada corpo (cor segura enquanto o 2K baixa) */
const APPEARANCE = {
  sun:     { texture: '2k_sun.jpg',              color: 0xffc46b, emissive: true },
  mercury: { texture: '2k_mercury.jpg',          color: 0x9c8e7d },
  venus:   { texture: '2k_venus_atmosphere.jpg', color: 0xd8b678 },
  earth:   { texture: '2k_earth_daymap.jpg',     color: 0x3a6ea5 },
  moon:    { texture: '2k_moon.jpg',             color: 0x9a9a9a },
  mars:    { texture: '2k_mars.jpg',             color: 0xb5533c },
  jupiter: { texture: '2k_jupiter.jpg',          color: 0xc8a97e },
  saturn:  { texture: '2k_saturn.jpg',           color: 0xd8c39a },
  uranus:  { texture: '2k_uranus.jpg',           color: 0x9fd4d9 },
  neptune: { texture: '2k_neptune.jpg',          color: 0x4a6fdd },
  // Solar System Scope não tem Plutão: reaproveita o relevo lunar tingido
  // de tom castanho até o Cap. 6 trazer o mapa real da New Horizons
  pluto:   { texture: '2k_moon.jpg',             color: 0xd9b894, tint: true },
};

/** Anel de Saturno: a textura é uma tira radial — remapeia UV para o raio */
function createSaturnRing(planetRadius) {
  const inner = planetRadius * 1.25;
  const outer = planetRadius * 2.2;
  const geometry = new THREE.RingGeometry(inner, outer, 96, 1);

  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // u = distância radial normalizada (0 = borda interna, 1 = externa)
    uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5);
  }

  const material = new THREE.MeshBasicMaterial({
    color: 0xd8c39a,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  loadTexture('2k_saturn_ring_alpha.png').then((texture) => {
    material.map = texture;
    material.color.set(0xffffff);
    material.needsUpdate = true;
  });

  const ring = new THREE.Mesh(geometry, material);
  ring.rotation.x = -Math.PI / 2;
  return ring;
}

export function addBaseBodies(scene, quality) {
  const group = new THREE.Group();
  group.name = 'bodies';

  // Meshes que giram sobre o próprio eixo (rotation.y local)
  const spinners = [];

  // Cinturão de asteroides: anel instanciado orbitando o Sol,
  // entre as órbitas de Marte e Júpiter
  const belt = createAsteroidBelt(quality);
  group.add(belt.group);

  for (const [id, body] of Object.entries(BODIES)) {
    if (id === 'belt') continue; // representado pelo anel instanciado acima

    const look = APPEARANCE[id];
    const segments = body.radius > 8 ? 48 : 32;

    // O Sol contém a própria fonte de luz — material sem sombreamento;
    // os demais reagem à luz pontual solar
    const material = look.emissive
      ? new THREE.MeshBasicMaterial({ color: look.color })
      : new THREE.MeshStandardMaterial({
          color: look.color,
          roughness: 1,
          metalness: 0,
        });

    loadTexture(look.texture).then((texture) => {
      material.map = texture;
      // Sem tint, a cor multiplicaria (escureceria) a textura
      if (!look.tint) material.color.set(0xffffff);
      material.needsUpdate = true;
    });

    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(body.radius, segments, segments),
      material
    );
    mesh.name = `body-${id}`;
    spinners.push(mesh);

    if (id === 'saturn') {
      // A inclinação vive num grupo-pai: assim o giro (rotation.y local
      // da esfera) acontece em torno do eixo já inclinado e os anéis
      // não precessam
      const tilt = new THREE.Group();
      tilt.rotation.z = THREE.MathUtils.degToRad(-26.7); // inclinação real do eixo
      tilt.position.set(...body.position);
      tilt.add(mesh, createSaturnRing(body.radius));
      group.add(tilt);
      continue;
    }

    mesh.position.set(...body.position);
    group.add(mesh);
  }

  scene.add(group);

  return {
    group,
    /** Rotação individual dos corpos + órbita do cinturão; a cada frame. */
    update(delta) {
      for (const mesh of spinners) mesh.rotation.y += delta * 0.15;
      belt.update(delta);
    },
  };
}
