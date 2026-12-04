import re

import pytest
from fastapi.testclient import TestClient

from backend import main as api_main
from backend.data import ROOMS, WORKS
from backend.main import create_app

CURL = {"User-Agent": "curl/8.0", "Accept": "*/*"}
BROWSER = {"User-Agent": "Mozilla/5.0", "Accept": "text/html"}
ANSI = re.compile(r"\x1b\[[0-9;]*m")


@pytest.fixture
def dist(tmp_path):
    folder = tmp_path / "dist"
    folder.mkdir()
    (folder / "index.html").write_text("<html>musee</html>", encoding="utf-8")
    (folder / "app.js").write_text("ok", encoding="utf-8")
    return folder


@pytest.fixture
def client(tmp_path, dist):
    return TestClient(create_app(tmp_path / "votes.db", dist))


PATHS = ["/", "/salles"] + [f"/salle/{r['slug']}" for r in ROOMS] + [f"/oeuvre/{w['id']}" for w in WORKS]


def assert_terminal(response):
    assert response.headers["content-type"] == "text/plain; charset=utf-8"
    plain = ANSI.sub("", response.text)
    assert max(len(line) for line in plain.splitlines()) <= 80
    assert not re.search(r"</?(html|body|div|h1|p)\b", plain, re.IGNORECASE)


@pytest.mark.parametrize("path", PATHS)
def test_terminal_screens(client, path):
    response = client.get(path, headers=CURL)
    assert response.status_code == 200
    assert_terminal(response)


@pytest.mark.parametrize("path", ["/", "/salles", "/salle/climat", "/oeuvre/1"])
def test_browser_gets_spa(client, path):
    response = client.get(path, headers=BROWSER)
    assert response.text == "<html>musee</html>"


def test_shared_vote(client):
    first = client.post("/oeuvre/1", data={"action": "applaudir"}, headers=CURL)
    assert "Applaudissements : 1" in ANSI.sub("", first.text)
    assert_terminal(first)
    assert client.post("/oeuvre/1/vote", headers=CURL).status_code == 200
    assert client.post("/api/oeuvres/1/vote").json() == {"id": 1, "votes": 3}
    assert client.get("/api/museum").json()["works"][0]["votes"] == 3
    assert "Applaudissements : 3" in ANSI.sub("", client.get("/oeuvre/1", headers=CURL).text)


@pytest.mark.parametrize("path", ["/salle/x", "/oeuvre/999", "/oeuvre/abc", "/rien"])
def test_terminal_not_found(client, path):
    response = client.get(path, headers=CURL)
    assert response.status_code == 404
    assert_terminal(response)


def test_errors_and_assets(client):
    assert client.post("/oeuvre/1", data={"action": "huer"}, headers=CURL).status_code == 400
    assert client.post("/api/oeuvres/999/vote").json()["detail"] == "Oeuvre inconnue."
    assert client.get("/app.js").text == "ok"


def test_missing_build(tmp_path):
    client = TestClient(create_app(tmp_path / "v.db", tmp_path / "absent"))
    assert client.get("/", headers=BROWSER).status_code == 503


def test_json_routes(client):
    assert len(client.get("/rooms").json()) == 5
    assert len(client.get("/works").json()) == 38
    assert client.get("/rooms/climat").json()["slug"] == "climat"
    assert all(w["room"] == "climat" for w in client.get("/rooms/climat/works").json())
    assert client.get("/works/1").json()["id"] == 1
    assert client.get("/rooms/inconnue").status_code == 404
    assert client.get("/works/999").status_code == 404


def test_scores_endpoints(tmp_path, monkeypatch):
    fake_file = tmp_path / "scores.json"
    monkeypatch.setattr(api_main, "SCORES_FILE", fake_file)
    scores_client = TestClient(api_main.create_app(tmp_path / "v.db"))

    assert scores_client.get("/api/scores").json() == []

    fake_file.write_text("contenu-invalide", encoding="utf-8")
    assert scores_client.get("/api/scores").json() == []

    res1 = scores_client.post("/api/scores", json={"pseudo": "Ana", "score": 120, "at": 1})
    assert res1.status_code == 200
    assert res1.json()[0]["pseudo"] == "Ana"

    res2 = scores_client.post("/api/scores", json={"pseudo": "Léa", "score": 450, "at": 2})
    assert [item["pseudo"] for item in res2.json()] == ["Léa", "Ana"]

    bad = scores_client.post("/api/scores", json={"pseudo": "ab", "score": 10})
    assert bad.status_code == 422