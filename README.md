# Musée des Innovations — Nuit de l'Info 2026

## Présentation du projet

Le Musée des Innovations est une application web réalisée dans le cadre
de la Nuit de l'Info 2026.

Nous sommes en 2046. Les souvenirs de l'Humanité commencent à disparaître.
Notre musée a pour objectif de conserver la mémoire de quarante années
d'innovations, de 2006 à 2046.

L'application présente à la fois des innovations historiques ayant
réellement existé et des innovations imaginaires qui pourraient voir
le jour dans les prochaines années.

## À propos de la branche site/musee

Cette branche propose une version du musée spécialement adaptée
au défi CURL de la Nuit de l'Info.

Il est donc normal que cette version présente certaines différences
visuelles, fonctionnelles et techniques par rapport aux versions
développées sur les autres branches du projet.

Nous avons volontairement privilégié une architecture simple,
une navigation accessible et une communication directe avec le backend.

L'objectif est de permettre aux utilisateurs de profiter du musée
depuis un navigateur web, mais également depuis un terminal,
sans avoir besoin d'une interface graphique.

La simplicité de cette version constitue donc un choix technique
permettant de répondre aux exigences du défi CURL.

## Fonctionnalités

### Interface web

- Une page d'accueil représentant l'entrée du musée.
- Cinq collections thématiques.
- Une animation d'ouverture des portes.
- Une navigation entre les différentes salles.
- Une frise chronologique des innovations.
- Une distinction entre les innovations historiques et imaginaires.
- Une page individuelle pour chaque innovation.
- Une présentation du fonctionnement et de l'impact des innovations.
- Un système d'applaudissements permettant aux visiteurs de voter
  pour leurs innovations préférées.

### Interface terminal

Le musée est également accessible directement avec CURL.

Les utilisateurs peuvent :

- Accéder à l'accueil du musée.
- Consulter les différentes salles.
- Parcourir les frises chronologiques.
- Consulter les informations détaillées d'une innovation.
- Applaudir une innovation.
- Consulter le nombre d'applaudissements.

L'affichage dans le terminal utilise du texte, des couleurs ANSI
et des illustrations ASCII afin de proposer une expérience adaptée
à ce type d'interface.

Les deux interfaces utilisent les mêmes données et le même système
de votes.

## Les collections du musée

Le musée comporte 38 innovations réparties dans cinq collections :

| Collection | Nombre d'innovations |
|------------|----------------------|
| Vie quotidienne | 5 |
| Climat | 5 |
| Santé | 10 |
| Espace | 10 |
| Insolites | 8 |
| Total | 38 |

## Technologies utilisées

### Frontend

- React
- JavaScript
- Vite
- HTML
- CSS
- React Router

### Backend

- Python
- FastAPI
- SQLite

### Outils de développement

- Git et GitHub
- uv
- npm
- CURL

## Architecture du projet

```text
nuitinfo-2026/
├── backend/
│   ├── main.py
│   ├── data.py
│   ├── render.py
│   └── store.py
├── front/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
├── pyproject.toml
└── README.md
```

Le backend centralise les données, les routes de l'API,
le rendu terminal et la gestion des votes.

Le frontend utilise les données fournies par le backend
pour construire l'interface web du musée.

## Installation et lancement

### Prérequis

Avant de lancer le projet, il est nécessaire d'avoir installé :

- Git
- Python
- uv
- Node.js
- npm
- CURL

### Récupération du projet

```bash
git clone -b site/musee https://github.com/CarrouselNight/nuitinfo-2026.git

cd nuitinfo-2026
```

Si le dépôt est déjà présent sur votre machine :

```bash
git fetch origin
git switch site/musee
git pull origin site/musee
```

### Lancement du backend

Depuis la racine du projet :

```bash
uv sync
uv run fastapi dev backend/main.py
```

Le backend est accessible à l'adresse suivante :

http://localhost:8000

La documentation interactive de l'API est disponible ici :

http://localhost:8000/docs

### Lancement du frontend

Dans un deuxième terminal, depuis la racine du projet :

```bash
cd front
npm install
npm run dev
```

L'interface web est accessible à l'adresse suivante :

http://localhost:5173

Les deux serveurs doivent rester actifs pendant l'utilisation
de l'application en mode développement.

## Utilisation avec CURL

Il n'est pas nécessaire de lancer le frontend pour utiliser
le musée depuis un terminal.

Le backend suffit.

### Accéder au musée

```bash
curl http://localhost:8000/
```

### Consulter les collections

```bash
curl http://localhost:8000/salles
```

### Visiter une salle

```bash
curl http://localhost:8000/salle/vie-quotidienne
```

```bash
curl http://localhost:8000/salle/climat
```

```bash
curl http://localhost:8000/salle/sante
```

```bash
curl http://localhost:8000/salle/espace
```

```bash
curl http://localhost:8000/salle/insolites
```

### Consulter une innovation

```bash
curl http://localhost:8000/oeuvre/1
```

L'identifiant peut être remplacé par celui de l'innovation souhaitée.

### Applaudir une innovation

```bash
curl -X POST http://localhost:8000/oeuvre/1 \
    -d "action=applaudir"
```

Les applaudissements sont enregistrés dans une base de données SQLite
et sont également visibles depuis l'interface web.

## Routes de l'API

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | /api/museum | Récupérer les données du musée |
| GET | /rooms | Récupérer les salles |
| GET | /rooms/{slug} | Récupérer une salle |
| GET | /rooms/{slug}/works | Récupérer les innovations d'une salle |
| GET | /works | Récupérer toutes les innovations |
| GET | /works/{id} | Récupérer une innovation |
| POST | /api/oeuvres/{id}/vote | Applaudir une innovation |

## Construction pour la production

Depuis le dossier frontend :

```bash
cd front
npm install
npm run build
```

Puis, depuis la racine du projet :

```bash
uv run fastapi run backend/main.py
```

FastAPI peut alors servir directement le frontend compilé,
tout en conservant l'accès au musée depuis CURL.

## Choix techniques

Nous avons fait le choix de conserver un code simple, lisible
et facilement maintenable.

L'utilisation de FastAPI permet de centraliser les fonctionnalités
du musée et de proposer deux expériences différentes à partir
d'un même backend :

- Une expérience graphique avec React.
- Une expérience textuelle avec CURL.

Cette approche permet de limiter les dépendances, de faciliter
les tests et de rendre le projet accessible indépendamment
de l'interface utilisée.

## Équipe

Projet réalisé par l'équipe CarrouselNight dans le cadre
de la Nuit de l'Info 2026.

Branche : `site/musee`

---

*Le passé nous appartient. Le futur, c'est à nous de l'écrire.*
