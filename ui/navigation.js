/**
 * navigation.js — barra de visita: anterior/próximo, nome da parada
 * (anunciado a leitores de tela via aria-live) e barra de progresso.
 * Os modos livre/guiado e a visão geral entram no Capítulo 7.
 */

export function initNavigation({ stops, scrollControl }) {
  const nameEl = document.getElementById('nav-stop-name');
  const fillEl = document.getElementById('nav-progress-fill');
  const prevBtn = document.getElementById('nav-prev');
  const nextBtn = document.getElementById('nav-next');

  prevBtn.addEventListener('click', () => {
    scrollControl.scrollToStop(Math.max(0, scrollControl.activeStop - 1));
  });
  nextBtn.addEventListener('click', () => {
    scrollControl.scrollToStop(Math.min(stops.length - 1, scrollControl.activeStop + 1));
  });

  // Setas do teclado navegam entre paradas quando o foco não está em um controle
  window.addEventListener('keydown', (event) => {
    if (event.target instanceof HTMLElement && event.target.closest('button, a, input')) return;
    if (event.key === 'ArrowRight' || event.key === 'PageDown') {
      event.preventDefault();
      nextBtn.click();
    } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
      event.preventDefault();
      prevBtn.click();
    }
  });

  return {
    setActiveStop(index) {
      nameEl.textContent = stops[index]?.name ?? '';
      prevBtn.disabled = index === 0;
      nextBtn.disabled = index === stops.length - 1;
    },
    setProgress(progress) {
      fillEl.style.width = `${(progress * 100).toFixed(2)}%`;
    },
  };
}
