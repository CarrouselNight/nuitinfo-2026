import React, { useEffect, useState } from 'react';
import { Link } from 'react-router';
import Porte from './Porte.jsx';
import { CoffeeLoaderModal } from '../coffee-loader/react.js';
import './PageAccueil.css';

export default function PageAccueil({ onReplayTeaser }) {
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState(false);
  const [slug, setSlug] = useState('');
  const [drink, setDrink] = useState('');
  const [coffeeOpen, setCoffeeOpen] = useState(false);
  const room = rooms.find((item) => item.slug === slug);

  useEffect(() => {
    fetch('/api/museum')
      .then((response) => response.json())
      .then((data) => setRooms(data.rooms))
      .catch(() => setError(true));
  }, []);

  useEffect(() => {
    if (!coffeeOpen) return undefined;
    const timer = setTimeout(() => setCoffeeOpen(false), 3200);
    return () => clearTimeout(timer);
  }, [coffeeOpen]);

  return (
    <div className="accueil">
      <div className="toit" aria-hidden="true" />
      <section className="galerie">
        <div className="pilier gauche" aria-hidden="true" />
        <div className="pilier droit" aria-hidden="true" />
        <div className="galerie-contenu">
          <div className="fronton">
            <p className="surtitre">Anno 2046</p>
            <h1>Musée des Innovations</h1>
            <p className="surtitre">Collection permanente · 2006 — 2046</p>
          </div>

          <div className="plaque">
            <p>
              Les souvenirs de l&apos;Humanité s&apos;effacent. Ce musée garde la trace de quarante
              ans de réussites, pour que personne n&apos;oublie ce que nous avons su accomplir.
            </p>
            <p>
              Certaines victoires ont réellement eu lieu, de 2006 à 2023. D&apos;autres, de 2027 à
              2046, sont imaginées : à nous de les construire.
            </p>
            {onReplayTeaser && (
              <div style={{ marginTop: '16px', textAlign: 'center' }}>
                <button type="button" className="bouton-musee" onClick={onReplayTeaser}>
                  Revoir l&apos;animation 3D (30 s)
                </button>
              </div>
            )}
          </div>

          <h2>Les collections</h2>
          {error && <p role="alert">Les salles sont momentanément indisponibles.</p>}
          <label htmlFor="salle" className="choix-titre">Choisissez une salle</label>
          <select id="salle" className="choix" value={slug} onChange={(event) => setSlug(event.target.value)}>
            <option value="">— Les cinq salles —</option>
            {rooms.map((item) => (
              <option key={item.slug} value={item.slug}>{item.name}</option>
            ))}
          </select>

          {room && (
            <div className="apercu">
              <article className="cartel" aria-live="polite">
                <h3>{room.name}</h3>
                <p>{room.intro}</p>
                <p className="invite">Poussez la porte pour entrer.</p>
              </article>
              <Porte key={room.slug} room={room} />
            </div>
          )}

          <section className="cafe-musee" aria-labelledby="titre-cafe">
            <h2 id="titre-cafe">Le Café du Musée</h2>
            <article className="cartel">
              <h3>Pause Torréfaction · Litha Espresso</h3>
              <p>
                Avant de poursuivre votre visite à travers les décennies, accordez-vous une pause
                autour d&apos;un café fraîchement extrait.
              </p>
              <div className="cafe-controles">
                <label htmlFor="boisson" className="sr-only">Choisir une boisson</label>
                <select
                  id="boisson"
                  className="choix choix-cafe"
                  value={drink}
                  onChange={(event) => setDrink(event.target.value)}
                >
                  <option value="">Espresso — Corsé &amp; intense</option>
                  <option value="latte">Latte — Douceur lactée</option>
                  <option value="cappuccino">Cappuccino — Mousse onctueuse</option>
                </select>
                <button
                  type="button"
                  className="bouton-musee"
                  onClick={() => setCoffeeOpen(true)}
                >
                  Servir un café
                </button>
              </div>
            </article>
          </section>

          <section className="cafe-musee" aria-labelledby="titre-labyrinthe">
            <h2 id="titre-labyrinthe">Parcours Interactif</h2>
            <article className="cartel">
              <h3>Le Labyrinthe des Innovations</h3>
              <p>
                Testez vos réflexes et explorez les couloirs secrets du musée à travers notre défi
                interactif.
              </p>
              <div className="cafe-controles">
                <Link to="/labyrinthe" className="bouton-musee" style={{ textDecoration: 'none' }}>
                  Entrer dans le labyrinthe
                </Link>
              </div>
            </article>
          </section>

          <CoffeeLoaderModal
            open={coffeeOpen}
            drink={drink || undefined}
            onCancel={() => setCoffeeOpen(false)}
            onClose={() => setCoffeeOpen(false)}
          />
        </div>
      </section>
    </div>
  );
}