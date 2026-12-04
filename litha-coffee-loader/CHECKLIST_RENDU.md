# Checklist de rendu : Nuit de l'Info 2026, défi « Litha Coffee Loading »

Date limite : dépôt sur le site de la Nuit de l'Info **avant 8h01**.

## 1. Préparer le dépôt

- [ ] Remplacer `CarrouselNight` partout par le nom du compte ou de l'organisation GitHub :
  ```bash
  grep -rl "CarrouselNight" --exclude-dir=node_modules . | xargs sed -i 's/CarrouselNight/mon-equipe/g'
  ```
  (sur macOS : `sed -i ''`). Fichiers concernés : `package.json`, `LICENSE`, `README.md`, `docs/index.html`.
- [ ] Mettre son nom ou celui de l'équipe dans les commits (`git config user.name` / `user.email`).

## 2. Publier sur npm (le plus tôt possible)

- [ ] Vérifier que le nom est libre : `npm view litha-coffee-loader` (une erreur 404 = nom libre).
- [ ] Si le nom est pris : utiliser un nom scopé, par exemple `@mon-equipe/litha-coffee-loader`, dans `package.json` **et** dans le README / la démo, puis publier avec `npm publish --access public`.
- [ ] `npm login`
- [ ] `npm publish` (lance automatiquement le build et les tests via `prepublishOnly`).
- [ ] Vérifier la page https://www.npmjs.com/package/@cdevau01/litha-coffee-loader et le CDN https://unpkg.com/@cdevau01/litha-coffee-loader.
- [ ] Pour une correction après publication : `npm version patch` puis `npm publish`.

## 3. GitHub et démo en ligne

- [ ] `git pull --rebase` puis `git push` sur le dépôt `nuitinfo-2026`.
- [ ] Les workflows sont à la racine du dépôt : `.github/workflows/litha-ci.yml` et `litha-pages.yml`.
- [ ] GitHub Pages ne publie qu'un site par dépôt : se mettre d'accord avec l'équipe si le musée en a aussi besoin (sinon le publier dans un sous-dossier de la démo, ou héberger le musée ailleurs).
- [ ] Settings → Pages → Source : **GitHub Actions**.
- [ ] Vérifier que les workflows « CI » et « Démo GitHub Pages » passent (onglet Actions).
- [ ] Ouvrir https://CarrouselNight.github.io/nuitinfo-2026/ et tester les 4 scénarios.

## 4. Tester l'installation comme un vrai utilisateur

```bash
mkdir /tmp/essai && cd /tmp/essai && npm init -y
npm install @cdevau01/litha-coffee-loader
node -e "const { CoffeeLoader } = require('@cdevau01/litha-coffee-loader'); console.log(typeof CoffeeLoader)"
node --input-type=module -e "import { CoffeeLoader } from '@cdevau01/litha-coffee-loader'; console.log(typeof CoffeeLoader)"
```

- [ ] Les deux commandes affichent `function`.
- [ ] Essai dans un projet Vite + React (`@cdevau01/litha-coffee-loader/react`) et dans une page HTML via unpkg.

## 5. Tests manuels navigateurs

- [ ] Chrome (ordinateur)
- [ ] Firefox
- [ ] Safari sur iPhone (ou simulateur) : modale à 320 px de large, cibles tactiles, son après appui sur le bouton
- [ ] Clavier seul : Tab / Maj+Tab restent dans la modale, Échap ferme si `dismissible`, le focus revient au bouton d'origine
- [ ] Lecteur d'écran (VoiceOver ou NVDA) : annonce de l'ouverture, des paliers 25 / 50 / 75 % et de la fin
- [ ] Préférence système « réduire les animations » activée : plus d'animation, la tasse saute directement au bon niveau
- [ ] Mode contraste élevé Windows (`forced-colors`)

## 6. Charte Litha

- [ ] Récupérer les couleurs réelles de Litha Espresso (site, logo) et ajuster `DEFAULT_COLORS` dans `src/styles.js` (machine, accent, fond).
- [ ] Vérifier le contraste du texte sur le fond (au moins 4,5:1) après changement.
- [ ] Relancer `npm test` et `npm run build`, republier (`npm version patch && npm publish`).

## 7. Vidéo de 60 secondes : minutage

| Temps | Contenu |
| --- | --- |
| 0 – 5 s | Titre « Faites couler le café, pas les performances. » et le problème : une attente sans retour visuel |
| 5 – 18 s | Démo des 4 boissons : espresso, café long, cappuccino (couches), latte (verre) |
| 18 – 28 s | Progression réelle 0 → 100 % : la barre, l'écran de la machine, le café prêt ☕ |
| 28 – 38 s | Personnalisation en direct dans le terrain de jeu : couleurs, message, son, code mis à jour |
| 38 – 50 s | Intégration dans le musée React + FastAPI : chargement des salles, téléchargement avec progression réelle, erreur |
| 50 – 56 s | Accessibilité en 2 plans : navigation au clavier, mouvement réduit |
| 56 – 60 s | `npm install @cdevau01/litha-coffee-loader` + lien npm + lien de la démo |

- [ ] Sous-titres incrustés (la vidéo peut être regardée sans le son).
- [ ] Export 1080p, moins de 60 secondes.

## 8. Dépôt final (avant 8h01)

- [ ] Lien npm
- [ ] Lien GitHub
- [ ] Lien de la démo GitHub Pages
- [ ] Vidéo
- [ ] Courte description : contraintes respectées (voir la revue en bas de ce fichier) et fonctionnalités bonus
- [ ] Déposer sur le site de la Nuit de l'Info et vérifier la confirmation

---

## Revue des 9 contraintes obligatoires

| # | Contrainte | Où c'est prouvé |
| --- | --- | --- |
| 1 | Modale avec machine aux couleurs Litha, texte « LITHA ESPRESSO » | `src/machine.js` (écran LITHA / ESPRESSO), `src/styles.js` (`DEFAULT_COLORS` marron / ambre) ; test « role="dialog", aria-modal et titre accessible » |
| 2 | Écoulement du café et remplissage progressif | `src/machine.js` (`renderMachine` : filet, couches dans le `clipPath`), `src/index.js` (boucle rAF lissée) ; tests « cappuccino : les couches se remplissent dans l'ordre… », « le filet disparaît quand la tasse est pleine… » |
| 3 | Démarrage et arrêt depuis JavaScript | `start()`, `stop()`, `done()`, `fail()` dans `src/index.js` ; bloc de tests « cycle de vie » |
| 4 | Durée indéterminée ET progression réelle 0–100 % | `_targetLevel()` dans `src/index.js` ; tests « le mode indéterminé monte lentement et plafonne… », « setProgress() affiche la progression réelle », « fetch() suit la progression réelle… » |
| 5 | Composant autonome, sans dépendance, sans framework | `package.json` (aucune `dependencies`), classe pure `src/index.js`, Shadow DOM ; `test/ssr.test.js` |
| 6 | Paquet npm (ESM, CJS, IIFE, types) | `package.json` (`exports`), `scripts/build.mjs`, `types/*.d.ts` ; `npm pack` + installation dans un dossier vide vérifiés (CJS et ESM), `tsc --strict` sur les types |
| 7 | Documentation installation / utilisation / personnalisation | `README.md` |
| 8 | Page de démo en ligne | `docs/index.html`, `.github/workflows/pages.yml` ; démo testée dans jsdom (tous les boutons, aucune erreur JS) |
| 9 | Responsive et accessible, `prefers-reduced-motion` | `src/styles.js` (largeur fluide, 44 px, `:focus-visible`, `forced-colors`), bloc de tests « accessibilité », tests `reducedMotion` (dont réaction au changement en direct) |