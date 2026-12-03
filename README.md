# 🎠 Carrousel2 — Nuit de l'Info 2026

Application web développée par l'équipe **Carrousel2** dans le cadre de la **Nuit de l'Info 2026**, conçue en appliquant les standards d'ingénierie logicielle et d'amélioration continue du **Toyota Production System (TPS)**.

 **Site en production :** [nuitinfo.azterny.com](https://nuitinfo.azterny.com)  
 **Dépôt GitHub :** [CarrouselNight/nuitinfo-2026](https://github.com/CarrouselNight/nuitinfo-2026)

---

##  Architecture du projet

Le dépôt est organisé autour d'une séparation claire entre l'interface utilisateur et le serveur :

```text
nuitinfo-2026/
├── .github/workflows/
│   └── appeler-tps-challenge.yml   # Pipeline CI/CD officiel du défi Toyota
├── front/                          # Application Frontend (React 19 + Vite)
│   ├── src/
│   │   ├── App.jsx                 # Composant racine de l'application
│   │   ├── main.jsx                # Point d'entrée React
│   │   ├── utils.js                # Fonctions métier et utilitaires
│   │   └── utils.test.js           # Suite de tests unitaires (Vitest)
│   └── package.json                # Dépendances et scripts front
└── back/                           # API Backend & tests (Python / pytest)
```

---

##  Installation et lancement en local

### Prérequis
* **Node.js** (version LTS recommandée) et **npm**
* **Python 3** (pour la partie backend)

### 1. Frontend (`front/`)
```bash
cd front
npm install
npm run dev
```
L'application est accessible en local sur `http://localhost:5173`.

### 2. Backend
```bash
pip install -r requirements.txt
pytest
```

---

##  Tests et Qualité logicielle (Défi Toyota TPS)

Notre chaîne d'intégration continue applique les principes du **Toyota Production System** à chaque livraison sur `main` :

* **Jidoka (Arrêt automatique en cas d'anomalie) :** La branche `main` est protégée. Toute fusion passe par une Pull Request validée par le *Quality Gate* **SonarCloud** (couverture de tests $\ge 80\%$ sur le nouveau code).
* **Tests automatisés & Couverture :**
  * **Frontend :** Tests unitaires exécutés via **Vitest** avec génération de rapport LCOV via `@vitest/coverage-v8`.
  * **Backend :** Tests automatisés exécutés via **pytest** avec rapport de couverture Cobertura.
* **Sécurité & Supply Chain :** Audit automatique des dépendances (`package-lock.json`) via **Trivy** (0 vulnérabilité critique/haute) et protection CSRF activée côté serveur.
* **Heijunka & Kaizen :** Développement itératif par fonctionnalités sur des branches dédiées issues de `develop`, avec intégration continue régulière.

### Lancer les tests et vérifier la couverture en local
```bash
cd front
npx vitest run --coverage
```

---

##  Workflow Git de l'équipe

1. Créer une branche depuis `develop` à jour :
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feat/ma-fonctionnalite
   ```
2. Développer la fonctionnalité en séparant la logique métier dans des fichiers testables (`.js` / `.py`) et écrire les tests associés.
3. Vérifier que les tests et la couverture passent en local (`npx vitest run --coverage`), puis pousser la branche et ouvrir une **Pull Request** vers `develop` (puis `main` via *Merge commit*).

---

##  Équipe Carrousel2

Projet réalisé durant la Nuit de l'Info 2026 par les membres de l'équipe **Carrousel2** (`CarrouselNight`).
