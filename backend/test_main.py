import pytest

from main import app


@pytest.fixture
def client():
    app.config.update(TESTING=True)
    return app.test_client()


def test_accueil_navigateur(client):
    reponse = client.get("/", headers={"User-Agent": "Mozilla/5.0"})
    assert reponse.status_code == 200
    assert "Musée des réussites" in reponse.get_data(as_text=True)


def test_accueil_curl_en_texte(client):
    reponse = client.get("/", headers={"User-Agent": "curl/8.5.0"})
    assert reponse.status_code == 200
    assert reponse.mimetype == "text/plain"
    assert "MUSEE DES REUSSITES" in reponse.get_data(as_text=True)


def test_protection_csrf_active():
    assert "csrf" in app.extensions
    assert app.config["SECRET_KEY"]
