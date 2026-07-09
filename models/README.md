# /models — modelos 3D (futuro)

Nenhum modelo é necessário na v1: planetas e luas são esferas texturizadas.

## Onde encaixar modelos reais depois

Bons candidatos (`.glb` comprimidos com **Draco**):

- **Voyager 1/2** — flutuando na transição dos gigantes externos (entre Saturno e Urano)
- **Cassini** — próxima aos anéis de Saturno
- **New Horizons** — se aproximando de Plutão
- **Rover Perseverance** — em destaque na parada de Marte

Fonte recomendada: [NASA 3D Resources](https://nasa3d.arc.nasa.gov/models) (domínio público).

## Como carregar

`js/loader.js` já expõe `loadModel('arquivo.glb')` com `GLTFLoader` +
`DRACOLoader` configurados (decoder via CDN, import dinâmico — custo zero
até o primeiro uso):

```js
import { loadModel } from '../loader.js';
const { scene: voyager } = await loadModel('voyager.glb');
voyager.position.set(355, 8, -2);
scene.add(voyager);
```

Comprimir modelos com Draco antes de colocar aqui:

```bash
npx gltf-pipeline -i voyager.glb -o voyager-draco.glb -d
```
