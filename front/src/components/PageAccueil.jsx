import React, { useEffect, useState } from 'react';
import Porte from './Porte.jsx';
import './PageAccueil.css';

export default function PageAccueil() {
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState(false);
  const [slug, setSlug] = useState('');
  const room = rooms.find((item) => item.slug === slug);

  useEffect(() => {
    fetch('/api/museum')
      .then((response) => response.json())
      .then((data) => setRooms(data.rooms))
      .catch(() => setError(true));
  }, []);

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
        </div>
      </section>
    </div>
  );
}
