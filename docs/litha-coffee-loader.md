# litha-coffee-loader

> Faites couler le café, pas les performances.

Un loader affiché dans une fenêtre modale : une machine **Litha Espresso** fait couler le café dans une tasse, le niveau monte, et une barre de progression avec pourcentage s'affiche en dessous. Quand le chargement est fini, le café est prêt et la fenêtre disparaît.

- **Sans dépendance**, indépendant de tout framework (une classe JavaScript), avec des wrappers React et Vue 3 optionnels.
- **Durée indéterminée** (le niveau monte lentement jusqu'à 90 % sans jamais finir seul) **ou progression réelle** de 0 à 100 %.
- **Accessible** : rôle `dialog`, focus piégé et restauré, page inerte, annonces aux lecteurs d'écran, `prefers-reduced-motion`, `forced-colors`.
- **Protégé** dans un Shadow DOM : le CSS de votre site ne le casse pas.
- **4 boissons** : espresso, café long, cappuccino, latte.
- Environ **10 Ko gzip** ; compatible SSR (Next.js, Nuxt) : rien ne touche au `document` à l'import.

Démo : https://CarrouselNight.github.io/nuitinfo-2026/

Projet réalisé pendant la Nuit de l'Info 2026 pour le défi « Litha Coffee Loading » de Litha Espresso Chartres (torréfaction aux granulés de bois, emballages biosourcés, cafés transportés par voilier-cargo).

---

## Sommaire

1. [Installation](#installation)
2. [Utilisation](#utilisation)
3. [API](#api)
4. [Options](#options)
5. [Personnalisation](#personnalisation)
6. [React](#react)
7. [Vue 3](#vue-3)
8. [Angular](#angular)
9. [Backend : progression réelle avec FastAPI](#backend--progression-réelle-avec-fastapi)
10. [Accessibilité](#accessibilité)
11. [Compatibilité](#compatibilité)
12. [Développement](#développement)

---

## Installation

```bash
npm install @cdevau01/litha-coffee-loader
```

Ou sans outil de build, par CDN (le paquet expose la variable globale `LithaCoffeeLoader`) :

```html
<script src="https://unpkg.com/@cdevau01/litha-coffee-loader"></script>
<script>
  const loader = new LithaCoffeeLoader.CoffeeLoader();
</script>
```

| Point d'entrée | Contenu |
| --- | --- |
| `@cdevau01/litha-coffee-loader` | `CoffeeLoader` (ESM `dist/index.js`, CommonJS `dist/index.cjs`) |
| `@cdevau01/litha-coffee-loader/react` | `CoffeeLoaderProvider`, `useCoffee`, `CoffeeLoaderModal`, `useCoffeeLoader` |
| `@cdevau01/litha-coffee-loader/vue` | `CoffeePlugin`, `CoffeeLoaderModal`, `useCoffee` |
| `dist/litha-coffee-loader.iife.js` | Version navigateur pour CDN / unpkg |

Les types TypeScript sont inclus (`types/`).

## Utilisation

### Durée indéterminée

```js
import { CoffeeLoader } from '@cdevau01/litha-coffee-loader';

const loader = new CoffeeLoader();

loader.start();          // la tasse se remplit doucement jusqu'à 90 %
// ... chargement ...
await loader.done();     // la tasse se remplit, « Votre café est prêt ☕ », puis fermeture
```

### Progression réelle

```js
loader.start();
loader.setProgress(25);
loader.setProgress(80);
await loader.done();
```

### Une promesse

`wrap()` ouvre le loader, appelle `done()` si la promesse réussit, `fail()` si elle échoue, et relance l'erreur.

```js
const salles = await loader.wrap(fetch('/api/salles').then((r) => r.json()));

// La fonction reçoit le loader pour piloter la progression :
await loader.wrap(async (l) => {
  for (let i = 1; i <= 10; i++) {
    await importerLot(i);
    l.setProgress(i * 10);
  }
});
```

### fetch avec progression

`loader.fetch()` s'utilise comme `fetch()`. Si le serveur envoie `Content-Length`, la barre suit les octets reçus ; sinon le loader reste en durée indéterminée. Une réponse HTTP en erreur (4xx, 5xx) passe le loader en état d'erreur et rejette la promesse avec une erreur qui porte la réponse (`err.response`).

```js
const res = await loader.fetch('/api/export');
const blob = await res.blob();
```

### Plusieurs requêtes en parallèle

`begin()` et `end(ok)` comptent les tâches : le loader s'ouvre à la première et se termine à la dernière (en erreur si l'une d'elles a échoué). Idéal pour un intercepteur HTTP.

```js
loader.begin();
loader.begin();
loader.end();        // reste ouvert
loader.end(false);   // dernière tâche : passe en erreur
```

## API

```js
const loader = new CoffeeLoader(options);
```

| Méthode / propriété | Description |
| --- | --- |
| `start(options?)` | Ouvre la modale en durée indéterminée. Sans effet si un chargement est déjà en cours. Les options passées ne valent que pour ce chargement. |
| `setProgress(n)` | Progression réelle 0..100. Les valeurs sont bornées, `NaN` est ignoré, l'appel est ignoré si le loader est fermé. `setProgress(null)` repasse en durée indéterminée. |
| `done(message?)` | Remplit la tasse, affiche le message de fin et ferme après `doneDelay`. Renvoie une promesse résolue à la fermeture. |
| `fail(message?)` | Passe en état d'erreur et ferme après `errorDelay`. Renvoie une promesse. |
| `stop()` | Ferme immédiatement et restaure la page. |
| `setMessage(texte \| null)` | Affiche un message fixe ; `null` relance la rotation. |
| `setDrink(nom)` | Change de boisson (`'espresso'`, `'long'`, `'cappuccino'`, `'latte'`). |
| `configure(options)` | Modifie les options, y compris pendant un chargement. |
| `wrap(promesse \| fonction)` | `start` + `done` / `fail` automatiques. Relance l'erreur. |
| `begin()` / `end(ok = true)` | Compteur de tâches simultanées. |
| `fetch(url, init)` | `fetch` avec progression réelle via `Content-Length`. |
| `on(événement, fn)` | Abonnement. Renvoie la fonction de désabonnement. |
| `off(événement, fn)` | Désabonnement. |
| `isOpen` | `true` si la modale est affichée. |
| `progress` | Progression réelle, ou `null` en durée indéterminée. |
| `state` | `'idle'`, `'loading'`, `'done'` ou `'error'`. |
| `destroy()` | Ferme et retire tous les écouteurs. L'instance n'est plus utilisable. |

### Événements

| Événement | Argument | Quand |
| --- | --- | --- |
| `open` | | à l'ouverture |
| `progress` | valeur 0..100 | à chaque `setProgress` et à 100 dans `done()` |
| `done` | message | au passage à l'état terminé |
| `error` | message | au passage à l'état d'erreur |
| `cancel` | | l'utilisateur a fermé (Échap, clic sur le fond, bouton) si `dismissible` |
| `close` | | à la fermeture, quelle qu'en soit la cause |

```js
const off = loader.on('cancel', () => controller.abort());
off(); // désabonnement
```

## Options

| Option | Type | Défaut | Rôle |
| --- | --- | --- | --- |
| `drink` | `'espresso' \| 'long' \| 'cappuccino' \| 'latte'` | `'espresso'` | Boisson et récipient |
| `locale` | `'fr' \| 'en'` | `'fr'` | Langue des textes intégrés |
| `message` | `string \| null` | `null` | Message fixe (désactive la rotation) |
| `messages` | `string[] \| null` | `null` | Messages en rotation |
| `humor` | `boolean` | `true` | Messages humoristiques intégrés si `messages` est vide |
| `messageInterval` | `number` (ms) | `2800` | Intervalle de rotation |
| `strings` | `object` | | Remplace les textes système (voir plus bas) |
| `colors` | `object` | | Couleurs (voir plus bas) |
| `effects` | `{ steam, ripple, beans }` | tous `true` | Vapeur, ondulation, grains qui tombent |
| `sound` | `boolean` | `false` | Ambiance sonore active au départ |
| `soundToggle` | `boolean` | `true` | Bouton son dans la modale |
| `volume` | `number` 0..1 | `0.4` | Volume |
| `showProgress` | `boolean` | `true` | Barre de progression |
| `showPercent` | `boolean` | `true` | Pourcentage sous la barre |
| `estimatedDuration` | `number` (ms) | `8000` | Vitesse de montée en durée indéterminée |
| `indeterminateMax` | `number` (%) | `90` | Plafond en durée indéterminée |
| `dismissible` | `boolean` | `false` | Échap, clic sur le fond et bouton fermer |
| `autoClose` | `boolean` | `true` | Fermeture automatique après `done` / `fail` |
| `doneDelay` | `number` (ms) | `1200` | Délai avant fermeture après `done()` |
| `errorDelay` | `number` (ms) | `2200` | Délai avant fermeture après `fail()` |
| `container` | `Element \| string` | `document.body` | Où insérer le loader |
| `zIndex` | `number` | `2147483000` | Empilement |
| `reducedMotion` | `'auto' \| 'always' \| 'never'` | `'auto'` | Mouvement réduit : selon le système, toujours, jamais |

En durée indéterminée, le niveau suit `indeterminateMax × (1 − e^(−3t / estimatedDuration))` : environ 95 % du plafond est atteint au bout de `estimatedDuration`, puis la tasse attend sans jamais déborder.

## Personnalisation

### Couleurs

Par les options :

```js
new CoffeeLoader({
  colors: {
    machine: '#5a3420',  // corps de la machine
    accent: '#f0a23b',   // logo, barre, LED
    background: '#1c120a', // fond de la fenêtre et de l'écran
    text: '#fff7ec',
    coffee: '#5a2d14',
    milk: '#dcc09a',
    foam: '#fffaf1',
    cup: '#f3ebdf',
    track: '#3b2a1c',    // piste de la barre
    beans: '#7a4a2a',    // grains en fond
    overlay: 'rgba(12,8,5,.74)', // voile derrière la fenêtre
    error: '#ff8a7a',
  },
});
```

Ou en CSS, sur l'élément `<litha-coffee-loader>` :

```css
litha-coffee-loader {
  --lcl-machine: #3d2a1e;
  --lcl-accent: #e0902a;
  --lcl-bg: #140d08;
  --lcl-text: #fff7ec;
  --lcl-coffee: #4b2614;
  --lcl-milk: #dcc09a;
  --lcl-foam: #fffaf1;
  --lcl-cup: #f3ebdf;
  --lcl-track: #3b2a1c;
  --lcl-beans: #7a4a2a;
  --lcl-overlay: rgba(0, 0, 0, .7);
  --lcl-error: #ff8a7a;
}
```

Les options `colors` l'emportent sur le CSS. Pensez au contraste : le texte (`text`) est posé sur `background`.

### Messages

```js
// Message fixe
new CoffeeLoader({ message: 'Chargement des salles du musée…' });

// Liste en rotation
new CoffeeLoader({ messages: ['Ouverture des portes…', 'Allumage des vitrines…'], messageInterval: 2000 });

// Sans humour : le texte « Chargement en cours… » seul
new CoffeeLoader({ humor: false });

// En anglais
new CoffeeLoader({ locale: 'en' });

// Textes système
new CoffeeLoader({
  strings: {
    title: 'Préparation de votre visite',   // titre lu par les lecteurs d'écran
    done: 'Bonne visite ☕',
    error: 'Le musée est fermé pour travaux.',
    loading: 'Chargement…',
    opened: 'Chargement en cours.',          // annonce à l'ouverture
    progress: 'Chargement : {n} %',          // annonce des paliers 25 / 50 / 75
    percent: '{n} %',                         // pourcentage affiché
    indeterminate: 'Infusion…',               // à la place du pourcentage en durée indéterminée
    progressLabel: 'Progression du chargement',
    soundOn: 'Activer le son',
    soundOff: 'Couper le son',
    close: 'Fermer',
  },
});
```

Douze messages humoristiques sont intégrés en français et autant en anglais (voilier-cargo, torréfaction aux granulés de bois, barista de 2046…). Ils sont exportés (`HUMOR`) si vous voulez les compléter :

```js
import { CoffeeLoader, HUMOR } from '@cdevau01/litha-coffee-loader';
new CoffeeLoader({ messages: [...HUMOR.fr, 'Dépoussiérage des momies…'] });
```

### Effets et son

```js
new CoffeeLoader({
  effects: { steam: true, ripple: true, beans: false },
  sound: false,        // désactivé par défaut
  soundToggle: true,   // bouton dans la modale
  volume: 0.3,
});
```

Le son est synthétisé avec Web Audio (aucun fichier) : bruit d'infusion pendant le chargement, petite sonnerie à la fin, signal grave en cas d'erreur. Les navigateurs n'autorisent le son qu'après une action de l'utilisateur : le bouton son de la modale en est une.

## React

```jsx
import { CoffeeLoaderProvider, useCoffee } from '@cdevau01/litha-coffee-loader/react';

const options = { drink: 'cappuccino' }; // objet stable, hors du rendu

export default function Root() {
  return (
    <CoffeeLoaderProvider options={options}>
      <Musee />
    </CoffeeLoaderProvider>
  );
}

function Musee() {
  const coffee = useCoffee();
  const visiter = async () => {
    const salles = await coffee.wrap(api.getSalles());
    // ...
  };
  return <button onClick={visiter}>Visiter</button>;
}
```

Composant déclaratif :

```jsx
import { CoffeeLoaderModal } from '@cdevau01/litha-coffee-loader/react';

<CoffeeLoaderModal
  open={chargement}
  progress={pourcentage}  // null = durée indéterminée
  message="Chargement de la salle"
  drink="latte"
  error={erreur && 'Impossible de charger la salle'}
  onCancel={() => controller.abort()}
/>
```

Passer `open` à `false` termine le loader (tasse pleine puis fermeture). `useCoffeeLoader(options)` crée un loader propre à un composant. `useCoffee()` lève une erreur s'il est appelé hors de `<CoffeeLoaderProvider>`. Compatible StrictMode.

## Vue 3

```js
import { createApp } from 'vue';
import { CoffeePlugin } from '@cdevau01/litha-coffee-loader/vue';

createApp(App).use(CoffeePlugin, { drink: 'cappuccino' }).mount('#app');
```

```vue
<script setup>
import { useCoffee } from '@cdevau01/litha-coffee-loader/vue';
const coffee = useCoffee(); // ou this.$coffee dans l'Options API
const charger = () => coffee.wrap(fetch('/api/salles'));
</script>
```

```vue
<CoffeeLoaderModal :open="chargement" :progress="pourcentage" message="Chargement" @cancel="annuler" />
```

## Angular

Un exemple complet est fourni dans [`examples/angular/coffee-loader.service.ts`](https://github.com/CarrouselNight/nuitinfo-2026/tree/npm-package/litha-coffee-loader/examples/angular/coffee-loader.service.ts) : un service qui exécute le loader hors de `NgZone` (les animations ne déclenchent pas de détection de changements) et un intercepteur HTTP qui affiche le loader pendant les requêtes, avec la progression réelle quand `reportProgress: true`.

```ts
// app.config.ts
provideHttpClient(withInterceptors([coffeeInterceptor]))
```

## Backend : progression réelle avec FastAPI

Voir [`examples/react-fastapi`](https://github.com/CarrouselNight/nuitinfo-2026/tree/npm-package/litha-coffee-loader/examples/react-fastapi) : trois routes (réponse lente, téléchargement avec `Content-Length`, Server-Sent Events) et le front React correspondant.

En cross-origin, exposez l'en-tête `Content-Length`, sinon le navigateur le cache au JavaScript :

```python
app.add_middleware(CORSMiddleware, allow_origins=[...], expose_headers=["Content-Length"])
```

## Accessibilité

- Fenêtre `role="dialog"` + `aria-modal="true"`, titrée par un `<h2>` masqué visuellement (pas de `<dialog>` natif, pour garder la maîtrise du comportement sur tous les navigateurs).
- Le reste de la page devient `inert` et `aria-hidden` pendant le chargement ; les valeurs d'origine sont restaurées à la fermeture. Le défilement est bloqué puis restauré.
- Le focus entre dans la modale, `Tab` et `Maj+Tab` ne peuvent pas en sortir, et le focus revient à l'élément précédent à la fermeture.
- Barre `role="progressbar"` : `aria-valuenow` n'est présent qu'en progression réelle (absent = durée indéterminée).
- Une zone `role="status"` (`aria-live="polite"`) annonce l'ouverture, les paliers 25, 50 et 75 %, puis la fin ou l'erreur. Les messages qui tournent sont masqués aux lecteurs d'écran pour ne pas les saturer.
- Texte clair sur fond sombre (`#fff7ec` sur `#1c120a`), cibles tactiles de 44 px, `:focus-visible` visible, prise en charge de `forced-colors` (mode contraste élevé de Windows).
- `prefers-reduced-motion` : plus de boucle d'animation (le niveau saute directement à sa valeur), plus de grains, plus d'animations CSS. Le changement de préférence est suivi en direct. Forçable avec `reducedMotion: 'always' | 'never'`.
- Le son est désactivé par défaut.

## Compatibilité

Navigateurs récents (Chrome, Edge, Firefox, Safari 15.5+ pour `inert`). Sur un navigateur sans `inert`, le loader fonctionne et le piège à focus manuel empêche toujours de sortir de la modale au clavier.

Rendu côté serveur : l'import et le constructeur ne touchent pas au DOM ; `start()` ne fait rien côté serveur.

## Développement

```bash
npm install
npm test          # Vitest + jsdom
npm run build     # dist/ (ESM, CJS, IIFE) + copie dans docs/, affiche les tailles
```

Ouvrez ensuite `docs/index.html` dans un navigateur pour la démo.

```
src/index.js      classe CoffeeLoader
src/machine.js    dessin SVG de la machine et de la tasse
src/drinks.js     boissons et couches
src/styles.js     CSS du Shadow DOM et couleurs par défaut
src/messages.js   textes FR / EN et messages humoristiques
src/sound.js      ambiance sonore Web Audio
src/react.js      wrapper React
src/vue.js        wrapper Vue 3
```

## Licence

MIT