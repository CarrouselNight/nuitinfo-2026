import os
import secrets

from flask import Flask, Response, request
from flask_wtf.csrf import CSRFProtect

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY") or secrets.token_hex(32)
csrf = CSRFProtect(app)

ACCUEIL = """MUSEE DES REUSSITES DE L'HUMANITE

Nous sommes en 2046.
Explorez les inventions qui ont change le monde.
Imaginez l'avenir que vous voulez construire.

Commandes disponibles :
  curl -sL URL/        accueil
"""

@app.get("/")
def accueil():
    if request.headers.get("User-Agent", "").startswith("curl/"):
        return Response(ACCUEIL, content_type="text/plain; charset=utf-8")
    return "<h1>Musée des réussites de l'Humanité</h1>"

if __name__ == "__main__":
    app.run(debug=os.environ.get("FLASK_DEBUG") == "1")
