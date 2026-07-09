/**
 * starfield.js — campo de estrelas envolvendo todo o percurso.
 * Points em casca esférica gigante: barato (um draw call) e convincente.
 * A contagem vem do tier de qualidade.
 */

import * as THREE from 'three';

export function addStarfield(scene, quality) {
  const count = quality.starCount;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const color = new THREE.Color();
  for (let i = 0; i < count; i++) {
    // Distribuição uniforme numa casca entre 900 e 1800 unidades —
    // longe o bastante para nenhuma parada do percurso "furar" o céu
    const radius = 900 + Math.random() * 900;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta) + 240; // centrado no meio do percurso
    positions[i * 3 + 1] = radius * Math.cos(phi);
    positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

    // Leve variação de temperatura de cor: azuladas, brancas e âmbar
    const t = Math.random();
    if (t < 0.15) color.setHex(0x9db8ff);
    else if (t < 0.85) color.setHex(0xf2f4ff);
    else color.setHex(0xffd9a0);
    color.toArray(colors, i * 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 1.6,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });

  const stars = new THREE.Points(geometry, material);
  scene.add(stars);
  return stars;
}
