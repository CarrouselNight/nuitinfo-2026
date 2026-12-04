import pytest

from fastapi.testclient import TestClient
from backend.main import app


@pytest.fixture
def client():
    return TestClient(app)


def test_accueil(client):
    response = client.get("/")
    assert response.status_code == 200
    assert "message" in response.json()


def test_rooms(client):
    response = client.get("/rooms")
    assert response.status_code == 200
    assert len(response.json()) == 5


def test_works(client):
    response = client.get("/works")
    assert response.status_code == 200
    assert len(response.json()) == 38


def test_room(client):
    response = client.get("/rooms/climat")
    assert response.status_code == 200


def test_room_not_found(client):
    response = client.get("/rooms/inconnue")
    assert response.status_code == 404


def test_room_works(client):
    response = client.get("/rooms/climat/works")
    assert response.status_code == 200

    for work in response.json():
        assert work["room"] == "climat"


def test_work(client):
    response = client.get("/works/1")
    assert response.status_code == 200
    assert response.json()["id"] == 1


def test_work_not_found(client):
    response = client.get("/works/999")
    assert response.status_code == 404
