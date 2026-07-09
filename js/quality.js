/**
 * quality.js — decide o tier de qualidade gráfica uma única vez, na carga.
 * Todos os módulos consomem este perfil em vez de consultar o dispositivo
 * por conta própria: um só lugar para calibrar performance.
 */

export function detectQuality() {
  const isMobile = matchMedia('(max-width: 48rem)').matches || 'ontouchstart' in window;
  const memory = navigator.deviceMemory ?? 8;           // Chrome/Edge; outros assumem 8
  const cores = navigator.hardwareConcurrency ?? 8;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Tier baixo: mobile fraco ou desktop antigo — menos partículas, DPR menor
  const low = (isMobile && (memory <= 4 || cores <= 4)) || memory <= 2;

  return {
    tier: low ? 'low' : 'high',
    isMobile,
    reducedMotion,
    dpr: Math.min(window.devicePixelRatio || 1, low ? 1.5 : 2),
    starCount: low ? 2500 : 7000,
    antialias: !low,
    // Cinturão instanciado é 1 draw call: aguenta milhares de rochas
    asteroidCount: low ? 800 : 3000,
    sunParticles: low ? 200 : 800,
  };
}
