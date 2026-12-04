from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .data import ROOMS, WORKS


app = FastAPI(title="Musée", version="0.3.0")


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def read_root():
    return {
        "message": "Welcome to our museum"
    }


@app.get("/rooms")
def get_rooms():
    return ROOMS


@app.get("/works")
def get_works():
    return WORKS


@app.get("/rooms/{slug}")
def get_room(slug: str):
    for room in ROOMS:
        if room["slug"] == slug:
            return room

    raise HTTPException(404, "Salle introuvable")


@app.get("/rooms/{slug}/works")
def get_room_works(slug: str):
    get_room(slug)

    return [
        work for work in WORKS
        if work["room"] == slug
    ]


@app.get("/works/{work_id}")
def get_work(work_id: int):
    for work in WORKS:
        if work["id"] == work_id:
            return work

    raise HTTPException(404, "Œuvre introuvable")