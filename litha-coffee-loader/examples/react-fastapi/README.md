# Exemple : musée React + FastAPI

Cet exemple montre les trois façons d'utiliser le loader dans le site du musée.

| Cas | Route FastAPI | Côté React |
| --- | --- | --- |
| Réponse lente, durée inconnue | `GET /api/salles` | `coffee.wrap(getSalles())` |
| Téléchargement avec progression réelle | `GET /api/export` (Content-Length) | `coffee.fetch(url)` |
| Progression envoyée par le serveur | `GET /api/construction/events` (SSE) | `EventSource` + `coffee.setProgress(n)` |

## Lancer le backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows : .venv\Scripts\activate
pip install fastapi uvicorn
uvicorn main:app --reload --port 8000
```

## Lancer le front

Les fichiers `frontend/` se posent dans un projet Vite + React :

```bash
npm create vite@latest musee -- --template react
cd musee
npm install @cdevau01/litha-coffee-loader
# copiez main.jsx, App.jsx et api.js dans src/
npm run dev        # http://localhost:5173
```

Pour viser une autre adresse d'API : `VITE_API_URL=https://api.mon-musee.fr npm run dev`.

## Point d'attention : CORS et Content-Length

En cross-origin, le navigateur ne laisse lire au JavaScript que quelques en-têtes « sûrs ». `Content-Length` n'en fait pas partie : sans `expose_headers=["Content-Length"]` dans le middleware CORS, `coffee.fetch()` ne connaît pas la taille totale et reste en durée indéterminée (le chargement fonctionne quand même).

Si votre serveur compresse les réponses (gzip), `Content-Length` correspond à la taille compressée alors que le navigateur compte les octets décompressés : la progression est alors bornée à 100 % et le loader se termine normalement.