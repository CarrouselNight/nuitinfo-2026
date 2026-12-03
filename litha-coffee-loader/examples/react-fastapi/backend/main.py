"""
Backend FastAPI d'exemple pour litha-coffee-loader.

Lancer :
    pip install fastapi uvicorn
    uvicorn main:app --reload --port 8000

Trois cas de chargement :
  /api/salles               réponse lente, durée inconnue   -> coffee.wrap()
  /api/export               flux avec Content-Length        -> coffee.fetch() (progression réelle)
  /api/construction/events  Server-Sent Events de progression -> EventSource + setProgress()
"""
import asyncio
import json

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

app = FastAPI(title="Musée - API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
    # Indispensable : sans cela, le navigateur cache Content-Length en cross-origin
    # et le loader ne peut pas afficher la progression réelle.
    expose_headers=["Content-Length"],
)

SALLES = [
    {"id": 1, "nom": "Galerie de la torréfaction", "epoque": "XIXe siècle"},
    {"id": 2, "nom": "Salle des voiliers-cargos", "epoque": "2046"},
    {"id": 3, "nom": "Cabinet des emballages biosourcés", "epoque": "2030"},
]


@app.get("/api/salles")
async def salles():
    """Réponse lente dont on ne connaît pas la durée : le loader reste en mode indéterminé."""
    await asyncio.sleep(2.5)
    return SALLES


EXPORT_SIZE = 512 * 1024  # 512 Ko
CHUNK = 16 * 1024


@app.get("/api/export")
async def export():
    """Fichier envoyé par morceaux avec Content-Length : progression réelle côté client."""

    async def gen():
        envoye = 0
        while envoye < EXPORT_SIZE:
            n = min(CHUNK, EXPORT_SIZE - envoye)
            envoye += n
            await asyncio.sleep(0.05)
            yield b"x" * n

    return StreamingResponse(
        gen(),
        media_type="application/octet-stream",
        headers={
            "Content-Length": str(EXPORT_SIZE),
            "Content-Disposition": 'attachment; filename="catalogue.bin"',
        },
    )


@app.get("/api/construction/events")
async def construction_events():
    """Server-Sent Events : le serveur annonce lui-même sa progression."""

    etapes = [
        "Inventaire des collections",
        "Génération des vignettes",
        "Indexation des œuvres",
        "Ouverture des salles",
    ]

    async def gen():
        for i in range(0, 101, 5):
            await asyncio.sleep(0.2)
            etape = etapes[min(i // 26, len(etapes) - 1)]
            yield f"data: {json.dumps({'progress': i, 'etape': etape})}\n\n"
        yield "event: done\ndata: {}\n\n"

    return StreamingResponse(
        gen(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )