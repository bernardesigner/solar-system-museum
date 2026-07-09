# 🌌 Museu do Sistema Solar

Uma exposição digital interativa em 3D: percorra o Sistema Solar do **Sol a Plutão**
como quem visita um planetário, rolando a página enquanto a câmera desliza por uma
trajetória cinematográfica e placas de vidro fosco revelam a ciência de cada mundo.

> **Stack:** Three.js · GSAP ScrollTrigger · Lenis · CSS nativo (custom properties + `backdrop-filter`)
> **Sem build step** — HTML + CSS + ES modules servidos como arquivos estáticos.

- **Demo:** `https://<seu-projeto>.vercel.app` _(preencha após o deploy — ver [DEPLOY.md](DEPLOY.md))_
- **Deploy:** GitHub → Vercel. Passo a passo completo em **[DEPLOY.md](DEPLOY.md)**.

---

## ✨ Destaques

- **Jornada por scroll:** a câmera segue uma spline (`CatmullRomCurve3`) com "platôs" que
  estacionam em cada corpo celeste, sincronizada ao scroll suave do Lenis via ScrollTrigger.
- **12 paradas + entrada e encerramento:** Sol, Mercúrio, Vênus, Terra, Lua, Marte, cinturão
  de asteroides, Júpiter, Saturno, Urano, Netuno e Plutão.
- **Conteúdo dirigido por dados:** todo o texto educativo vive em
  [`data/celestial-bodies.json`](data/celestial-bodies.json) e é renderizado como HTML real —
  acessível a leitores de tela, sem depender do 3D.
- **Cinturão de asteroides real:** milhares de rochas em `InstancedMesh` (1 draw call)
  orbitando o Sol entre Marte e Júpiter.
- **Texturas 2K reais** dos planetas, com carregamento progressivo e tela de preload temática.
- **Responsivo e acessível:** mobile-first, tipografia fluida (`clamp()`), navegação por
  teclado, foco visível e respeito a `prefers-reduced-motion`.

---

## 🧱 Stack técnica

| Camada | Tecnologia | Observação |
|---|---|---|
| Render 3D | **Three.js** `0.160` | via `importmap` + CDN (jsdelivr), sem bundler |
| Animação de scroll | **GSAP 3.12 + ScrollTrigger** | CDN, `defer` |
| Scroll suave | **Lenis** | sincronizado ao ScrollTrigger |
| Estilo | **CSS nativo** | custom properties, `backdrop-filter`, Grid, `clamp()` |
| Dados | **JSON** | conteúdo educativo separado do código |

Nenhuma dependência é instalada localmente: as bibliotecas chegam por CDN em tempo de
execução. **Não há passo de build** — o que está no repositório é o que roda em produção.

---

## 📁 Estrutura do projeto

```
sistema-solar/
├── index.html                 # shell semântico: canvas + placas + navegação (ARIA)
├── tokens.css                 # fonte única de verdade (cores, tipos, espaços, durações)
├── styles.css                 # estilos do site, usando só os tokens
├── main.js                    # ponto de entrada: orquestra os módulos
├── vercel.json                # cache de longo prazo das texturas
├── js/
│   ├── quality.js             # tier de qualidade por dispositivo (DPR, contagens)
│   ├── scene.js               # renderer, câmera, loop de animação (rAF)
│   ├── lights.js              # luz pontual solar + ambiente
│   ├── starfield.js           # campo de estrelas (Points)
│   ├── camera-path.js         # spline da câmera + geografia dos corpos
│   ├── scroll.js              # scroll ↔ progresso na spline (Lenis + ScrollTrigger)
│   ├── loader.js              # LoadingManager, cache de texturas, Draco p/ modelos futuros
│   └── bodies/
│       ├── base-bodies.js     # esferas texturizadas + anéis de Saturno + rotação
│       └── asteroid-belt.js   # cinturão instanciado orbitando o Sol
├── ui/
│   ├── panels.js              # placas de museu geradas do JSON
│   └── navigation.js          # botões, teclado, progresso
├── data/
│   └── celestial-bodies.json  # todo o conteúdo educativo (PT-BR)
├── textures/                  # texturas 2K (Solar System Scope, CC BY 4.0) + ATTRIBUTION.md
└── models/                    # vazio — ponto de extensão para .glb (sondas) com Draco
```

---

## 🔭 Como funciona (arquitetura)

1. **`main.js`** carrega o JSON, constrói as placas no DOM (o que define a altura total do
   percurso de scroll), monta a cena 3D e liga o scroll à câmera.
2. **`scroll.js`** converte a posição de scroll em um progresso `0..1` e o entrega à spline
   de câmera; cada seção do DOM é ancorada ao seu ponto na trajetória.
3. **`base-bodies.js`** cria cada planeta como esfera texturizada. As texturas 2K entram de
   forma **progressiva**: a esfera aparece com uma cor média e recebe o mapa real assim que
   o download termina — a tela de preload só some quando as texturas essenciais chegam.
4. **Escala educativa:** tamanhos e distâncias foram comprimidos para caber numa visita
   navegável. As proporções relativas foram preservadas o suficiente para ensinar
   (Júpiter continua gigante, Mercúrio minúsculo), mas **não são reais** — há uma nota
   sobre isso na entrada da exposição.

---

## 💻 Rodando localmente

O projeto usa **ES modules** e `fetch()`, que **não funcionam via `file://`** (o navegador
bloqueia por segurança). É preciso servir por HTTP. Escolha uma opção:

**Python (já vem no Windows/macOS/Linux):**
```bash
python -m http.server 5601
# abra http://localhost:5601
```

**Node (npx, sem instalar nada global):**
```bash
npx serve -l 5601
# ou: npx http-server -p 5601
```

**VS Code:** extensão *Live Server* → clique em **Go Live**.

> Não há `npm install`: as bibliotecas vêm por CDN. Basta um servidor estático apontando
> para a raiz do projeto.

---

## ⚡ Performance

- **Tiers de qualidade** (`js/quality.js`) ajustam DPR, número de estrelas e de asteroides
  conforme memória/núcleos/mobile do dispositivo.
- **Cinturão instanciado:** milhares de rochas em um único draw call.
- **Sem sombras dinâmicas**; `requestAnimationFrame` único e centralizado.
- **Texturas** carregadas sob demanda e cacheadas; em produção, servidas com
  `Cache-Control: immutable` de 1 ano (ver `vercel.json`).
- **Otimização futura:** converter as texturas para **WebP/KTX2** reduz o peso em ~60–80%.

---

## ♿ Acessibilidade

- Placas em HTML real (legíveis por leitores de tela), com `aria-live` no título da parada.
- Navegação por teclado (setas / PageUp / PageDown), **skip link** e foco visível.
- Botões com alvo mínimo de toque de 44px; contraste alvo WCAG AA.
- `prefers-reduced-motion` desliga o scroll suave, a turbulência e as órbitas do preloader.

---

## 🗺️ Roadmap

O projeto avança **por capítulos** (ver `CLAUDE.md`). Fundação, texturas e cinturão já estão
no ar; os próximos enriquecem cada corpo:

- [x] Fundação — cena, scroll ↔ câmera, dados, texturas, preload
- [x] Cinturão de asteroides
- [ ] Sol com emissão/partículas/turbulência
- [ ] Atmosferas (Vênus, Terra + nuvens, gigantes gelados) e luas orbitando
- [ ] Interações completas: raycaster (clique/toque), modo livre (OrbitControls), visão geral
- [ ] Modelos 3D reais de sondas (`.glb` + Draco) — ver [`models/README.md`](models/README.md)

---

## 📜 Créditos e licença

- **Texturas planetárias:** [Solar System Scope](https://www.solarsystemscope.com/textures/)
  — licença **CC BY 4.0**. Detalhes em [`textures/ATTRIBUTION.md`](textures/ATTRIBUTION.md).
- **Dados educativos:** baseados em material público de **NASA, ESA e JAXA**.
- **Código:** © você. Escolha uma licença (MIT é uma boa opção para portfólio) antes de
  publicar como open source.
