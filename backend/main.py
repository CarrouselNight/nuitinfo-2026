"""API du musée : React pour les navigateurs, texte pour les terminaux."""

import json
import os
from pathlib import Path
from urllib.parse import parse_qs

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse, PlainTextResponse
from pydantic import BaseModel, Field
from starlette.exceptions import HTTPException

from backend import render
from backend.data import ROOMS, WORKS
from backend.store import VoteStore

ROOT = Path(__file__).resolve().parent.parent
NO_CACHE = {"Cache-Control": "no-store", "Vary": "User-Agent, Accept"}
ROOMS_BY_SLUG = {room["slug"]: room for room in ROOMS}
SCORES_FILE = Path(__file__).with_name("scores.json")


class ScoreEntry(BaseModel):
    pseudo: str = Field(min_length=3, max_length=24)
    score: int
    at: int = 0


def _read_scores() -> list[dict]:
    if not SCORES_FILE.exists():
        return []
    try:
        data = json.loads(SCORES_FILE.read_text(encoding="utf-8"))
        return data if isinstance(data, list) else []
    except Exception:
        return []


def is_terminal(request):
    agent = request.headers.get("user-agent", "").lower()
    return "curl" in agent or "text/html" not in request.headers.get("accept", "")


def text(content, status=200):
    return PlainTextResponse(content, status, headers=NO_CACHE)


def create_app(db_path=None, dist=None):
    app = FastAPI(title="Le Musée des Innovations")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
        allow_methods=["GET", "POST"],
    )
    store = VoteStore(db_path or os.environ.get("VOTES_DB", ROOT / "backend" / "votes.db"))
    dist_dir = Path(dist or ROOT / "front" / "dist").resolve()

    def with_votes(works):
        totals = store.totals()
        return [{**work, "votes": totals.get(work["id"], 0)} for work in works]

    def find_work(raw_id):
        for work in WORKS:
            if str(work["id"]) == raw_id:
                return work
        raise HTTPException(404, "Oeuvre inconnue.")

    def find_room(slug):
        if slug not in ROOMS_BY_SLUG:
            raise HTTPException(404, "Salle inconnue.")
        return ROOMS_BY_SLUG[slug]

    def room_works(slug):
        return sorted((w for w in WORKS if w["room"] == slug), key=lambda w: w["year"])

    def spa():
        index = dist_dir / "index.html"
        if index.is_file():
            return FileResponse(index, headers=NO_CACHE)
        return HTMLResponse("<h1>Front non compilé : npm run build</h1>", 503, headers=NO_CACHE)

    @app.exception_handler(HTTPException)
    async def on_error(request, exc):
        if is_terminal(request) and not request.url.path.startswith(("/api/", "/rooms", "/works")):
            return text(render.error(str(exc.detail)), exc.status_code)
        return JSONResponse({"detail": exc.detail}, exc.status_code)

    @app.get("/api/scores")
    def get_scores() -> list[dict]:
        scores = _read_scores()
        return sorted(scores, key=lambda item: item.get("score", 0), reverse=True)[:10]

    @app.post("/api/scores")
    def post_score(entry: ScoreEntry) -> list[dict]:
        scores = _read_scores()
        scores.append(entry.model_dump())
        top = sorted(scores, key=lambda item: item.get("score", 0), reverse=True)[:10]
        SCORES_FILE.write_text(json.dumps(top, ensure_ascii=False), encoding="utf-8")
        return top

    @app.get("/api/museum")
    def api_museum():
        return {"rooms": ROOMS, "works": with_votes(WORKS)}

    @app.post("/api/oeuvres/{work_id}/vote")
    def api_vote(work_id: str):
        work = find_work(work_id)
        return {"id": work["id"], "votes": store.applaud(work["id"])}

    @app.get("/rooms")
    def get_rooms():
        return ROOMS

    @app.get("/rooms/{slug}")
    def get_room(slug: str):
        return find_room(slug)

    @app.get("/rooms/{slug}/works")
    def get_room_works(slug: str):
        find_room(slug)
        return with_votes(room_works(slug))

    @app.get("/works")
    def get_works():
        return with_votes(WORKS)

    @app.get("/works/{work_id}")
    def get_work(work_id: str):
        return with_votes([find_work(work_id)])[0]

    @app.get("/")
    def home(request: Request):
        return text(render.home()) if is_terminal(request) else spa()

    @app.get("/salles")
    def salles(request: Request):
        return text(render.rooms(ROOMS, WORKS)) if is_terminal(request) else spa()

    @app.get("/salle/{slug}")
    def salle(slug: str, request: Request):
        if not is_terminal(request):
            return spa()
        room = find_room(slug)
        return text(render.room_timeline(room, with_votes(room_works(slug))))

    @app.get("/oeuvre/{work_id}")
    def oeuvre(work_id: str, request: Request):
        if not is_terminal(request):
            return spa()
        work = with_votes([find_work(work_id)])[0]
        return text(render.work_card(ROOMS_BY_SLUG[work["room"]], work))

    @app.post("/oeuvre/{work_id}")
    @app.post("/oeuvre/{work_id}/vote")
    async def vote(work_id: str, request: Request):
        work = find_work(work_id)
        form = parse_qs((await request.body()).decode("utf-8", "replace"))
        if form.get("action", ["applaudir"])[0] != "applaudir":
            return text(render.error("Action inconnue : utilisez action=applaudir."), 400)
        total = store.applaud(work["id"])
        room = ROOMS_BY_SLUG[work["room"]]
        return text(render.work_card(room, {**work, "votes": total}, "Bravo enregistré !"))

    @app.get("/{path:path}")
    def static_or_missing(path: str):
        target = (dist_dir / path).resolve()
        if target.is_relative_to(dist_dir) and target.is_file():
            return FileResponse(target)
        raise HTTPException(404, "Page inconnue.")

    return app


app = create_app()