/**
 * scroll.js — liga o scroll da página ao trilho da câmera.
 * Lenis suaviza o scroll; um único ScrollTrigger com scrub converte a
 * posição de scroll em progresso 0..1 e o entrega ao camera-path.
 * Também anima a entrada/saída das placas de vidro por seção.
 *
 * gsap, ScrollTrigger e Lenis chegam como globais (CDN com defer).
 */

export function initScroll({ camera, path, quality, onStopChange, onProgress }) {
  gsap.registerPlugin(ScrollTrigger);

  let lenis = null;
  if (!quality.reducedMotion) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 });
    lenis.on('scroll', ScrollTrigger.update);
    // Lenis dirige o rAF via ticker do GSAP — um relógio só para scroll+tweens
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  let activeStop = -1;

  // As seções têm alturas diferentes (intro/encerramento são mais longas),
  // então o progresso da câmera não pode ser linear no scroll total: cada
  // parada é ancorada no offsetTop real da sua seção e o progresso é
  // interpolado por trecho — a câmera chega ao corpo celeste exatamente
  // quando a placa dele entra em cena.
  let anchors = [];
  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  function computeAnchors() {
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    anchors = [...document.querySelectorAll('.stop')].map((section) =>
      Math.min(section.offsetTop, maxScroll)
    );
  }

  function progressFromScroll(y) {
    if (anchors.length < 2) return 0;
    const segments = anchors.length - 1;
    let i = segments - 1;
    for (let k = 0; k < segments; k++) {
      if (y < anchors[k + 1]) {
        i = k;
        break;
      }
    }
    const span = Math.max(1, anchors[i + 1] - anchors[i]);
    return clamp01((i + clamp01((y - anchors[i]) / span)) / segments);
  }

  // Antes do create: o ScrollTrigger dispara onUpdate já na inicialização
  computeAnchors();

  ScrollTrigger.create({
    trigger: '#exhibit',
    start: 'top top',
    end: 'bottom bottom',
    // Com preferência por menos movimento o scrub é direto (sem inércia)
    scrub: quality.reducedMotion ? true : 0.8,
    onRefresh: computeAnchors,
    onUpdate(self) {
      const progress = progressFromScroll(self.scroll());
      path.apply(camera, progress);
      onProgress?.(progress);

      const stop = path.stopIndexAt(progress);
      if (stop !== activeStop) {
        activeStop = stop;
        onStopChange?.(stop);
      }
    },
  });

  // Cada placa surge quando sua seção entra na tela e recua ao sair —
  // aparição progressiva pedida pelo brief, sem competir com a câmera
  document.querySelectorAll('.stop .panel').forEach((panel) => {
    gsap.fromTo(
      panel,
      { autoAlpha: 0, y: quality.reducedMotion ? 0 : 48 },
      {
        autoAlpha: 1,
        y: 0,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: panel.closest('.stop'),
          start: 'top 65%',
          end: 'top 25%',
          scrub: quality.reducedMotion ? true : 0.5,
        },
      }
    );
  });

  // Posição inicial da câmera antes do primeiro evento de scroll
  path.apply(camera, 0);
  onStopChange?.(0);

  return {
    /** Rola até uma parada (usado pelos botões anterior/próximo). */
    scrollToStop(index) {
      const section = document.querySelectorAll('.stop')[index];
      if (!section) return;
      if (lenis) lenis.scrollTo(section, { offset: 0, duration: 1.4 });
      else section.scrollIntoView({ behavior: 'auto' });
    },
    get activeStop() {
      return activeStop;
    },
    progressFromScroll,
  };
}
