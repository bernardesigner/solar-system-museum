/**
 * panels.js — as placas de museu.
 * Gera as seções de parada (<section class="stop">) e as placas de vidro
 * a partir de data/celestial-bodies.json. O conteúdo vive em HTML real:
 * leitores de tela leem o documento na ordem da visita, sem depender do 3D.
 */

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function proseTemplate(stop) {
  return `
    <p class="panel-chapter">${esc(stop.chapter)}</p>
    <h2 class="panel-title">${esc(stop.name)}</h2>
    ${stop.subtitle ? `<p class="panel-subtitle">${esc(stop.subtitle)}</p>` : ''}
    ${stop.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
    ${stop.scaleNote ? `<p class="panel-note">${esc(stop.scaleNote)}</p>` : ''}
  `;
}

function factsTemplate(stop) {
  const facts = stop.facts
    ?.map(
      (f) => `
        <div class="fact">
          <dt>${esc(f.label)}</dt>
          <dd>${esc(f.value)}</dd>
        </div>`
    )
    .join('') ?? '';

  const section = (title, body) =>
    body ? `<section class="panel-section"><h3>${esc(title)}</h3>${body}</section>` : '';

  const moons = stop.importantMoons
    ?.map(
      (m) => `
        <li class="moon-item">
          <strong>${esc(m.name)}</strong>${m.astrobio ? '<span class="badge-astrobio">interesse astrobiológico</span>' : ''}
          — ${esc(m.blurb)}
        </li>`
    )
    .join('');

  const list = (items) => (items?.length ? `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : '');

  return `
    <p class="panel-chapter">${esc(stop.chapter)}</p>
    <h2 class="panel-title">${esc(stop.name)}${stop.astrobio ? '<span class="badge-astrobio">interesse astrobiológico</span>' : ''}</h2>
    ${stop.type ? `<p class="panel-type">${esc(stop.type)}</p>` : ''}
    ${facts ? `<dl class="facts">${facts}</dl>` : ''}
    ${section('Composição', stop.composition && `<p>${esc(stop.composition)}</p>`)}
    ${section('Atmosfera', stop.atmosphere && `<p>${esc(stop.atmosphere)}</p>`)}
    ${section('Habitabilidade', stop.habitability && `<p>${esc(stop.habitability)}</p>`)}
    ${section('Luas em destaque', moons && `<ul>${moons}</ul>`)}
    ${section('Curiosidades', list(stop.curiosities))}
    ${section('Missões', list(stop.missions))}
  `;
}

/** Constrói todas as paradas dentro de <main id="exhibit">. */
export function buildPanels(data, container) {
  const frag = document.createDocumentFragment();

  for (const stop of data.stops) {
    const section = document.createElement('section');
    section.className = 'stop';
    section.id = `stop-${stop.id}`;
    section.dataset.stopId = stop.id;
    section.dataset.kind = stop.kind;
    section.setAttribute('aria-label', stop.name);

    const panel = document.createElement('article');
    panel.className = 'panel';
    panel.innerHTML =
      stop.kind === 'intro' || stop.kind === 'finale'
        ? proseTemplate(stop)
        : factsTemplate(stop);

    section.appendChild(panel);
    frag.appendChild(section);
  }

  container.appendChild(frag);
}
