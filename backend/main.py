from flask import Flask, Response, request

app = Flask(__name__)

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
    app.run(debug=True)
