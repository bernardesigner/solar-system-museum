/**
 * camera-path.js — o trilho da visita.
 * Define as PARADAS (posição de câmera + alvo de olhar por corpo celeste)
 * e a spline CatmullRom que liga as posições. O scroll (scroll.js) entrega
 * um progresso 0..1; aqui ele vira posição + lookAt de câmera.
 *
 * As posições dos CORPOS também vivem aqui: são a geografia do museu,
 * consumida pelos placeholders (Cap. 0) e pelos corpos reais (Caps. 1–6).
 */

import * as THREE from 'three';

/** Geografia do museu: posição no mundo + raio visual (escala educativa, não real) */
export const BODIES = {
  sun:     { position: [0, 0, 0],       radius: 20 },
  mercury: { position: [60, 0, -10],    radius: 1.2 },
  venus:   { position: [95, 0, 8],      radius: 2.9 },
  earth:   { position: [135, 0, -6],    radius: 3 },
  moon:    { position: [142, 1.2, -2],  radius: 0.8 },
  mars:    { position: [175, 0, 10],    radius: 1.9 },
  belt:    { position: [215, 0, 0],     radius: 15 },   // raio = centro da faixa
  jupiter: { position: [270, 0, -12],   radius: 11 },
  saturn:  { position: [330, 0, 10],    radius: 9.5 },
  uranus:  { position: [385, 0, -8],    radius: 5 },
  neptune: { position: [435, 0, 6],     radius: 4.8 },
  pluto:   { position: [480, 0, -4],    radius: 1 },
};

/**
 * Paradas na ordem da visita. `camera` é onde a câmera estaciona;
 * `target` é para onde ela olha. Os ids casam com data/celestial-bodies.json.
 */
export const STOPS = [
  { id: 'intro',   camera: [0, 90, 240],    target: [120, 0, 0] },
  { id: 'sun',     camera: [0, 10, 70],     target: BODIES.sun.position },
  { id: 'mercury', camera: [52, 2, -16],    target: BODIES.mercury.position },
  { id: 'venus',   camera: [86, 3, 16],     target: BODIES.venus.position },
  { id: 'earth',   camera: [124, 3, -14],   target: BODIES.earth.position },
  { id: 'moon',    camera: [139, 2, -9],    target: BODIES.moon.position },
  { id: 'mars',    camera: [167, 2, 18],    target: BODIES.mars.position },
  { id: 'belt',    camera: [205, 26, 26],   target: BODIES.belt.position },
  { id: 'jupiter', camera: [240, 6, -34],   target: BODIES.jupiter.position },
  { id: 'saturn',  camera: [300, 10, 38],   target: BODIES.saturn.position },
  { id: 'uranus',  camera: [368, 4, -24],   target: BODIES.uranus.position },
  { id: 'neptune', camera: [418, 4, 22],    target: BODIES.neptune.position },
  { id: 'pluto',   camera: [474, 1.5, -10], target: BODIES.pluto.position },
  { id: 'finale',  camera: [240, 220, 420], target: [240, 0, 0] },
];

export function createCameraPath() {
  const points = STOPS.map((s) => new THREE.Vector3(...s.camera));
  // 'centripetal' evita laços/oscilações da spline entre paradas próximas
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5);

  const segments = STOPS.length - 1;
  const currentTarget = new THREE.Vector3();
  const targetA = new THREE.Vector3();
  const targetB = new THREE.Vector3();

  // easeInOutCubic: cria os "platôs" — a câmera demora perto de cada
  // parada e acelera no vazio entre elas, como uma visita guiada
  const dwell = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  return {
    curve,
    /**
     * Aplica o progresso global (0..1) à câmera.
     * Usa curve.getPoint (paramétrico): u = i/segments cai exatamente
     * na parada i, mantendo scroll e paradas sincronizados.
     */
    apply(camera, progress) {
      const clamped = THREE.MathUtils.clamp(progress, 0, 1);
      const scaled = clamped * segments;
      const i = Math.min(Math.floor(scaled), segments - 1);
      const localT = dwell(scaled - i);

      curve.getPoint((i + localT) / segments, camera.position);

      targetA.set(...STOPS[i].target);
      targetB.set(...STOPS[i + 1].target);
      currentTarget.copy(targetA).lerp(targetB, localT);
      camera.lookAt(currentTarget);
    },
    /** Índice da parada mais próxima do progresso atual (para a UI). */
    stopIndexAt(progress) {
      return Math.round(THREE.MathUtils.clamp(progress, 0, 1) * segments);
    },
  };
}
