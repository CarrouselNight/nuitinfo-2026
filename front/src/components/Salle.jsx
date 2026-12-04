import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import './Salle.css';

export default function Salle() {
  const { slug } = useParams();
  const [museum, setMuseum] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch('/api/museum')
      .then((response) => response.json())
      .then(setMuseum)
      .catch(() => setError(true));
  }, []);

  if (error) return <p className="salle-page" role="alert">Cette salle est momentanément fermée.</p>;
  if (!museum) return <p className="salle-page">Ouverture de la salle…</p>;

  const room = museum.rooms.find((item) => item.slug === slug);
  const works = museum.works.filter((work) => work.room === slug).sort((a, b) => a.year - b.year);

  return (
    <div className="salle-page">
      <Link to="/">← Retour au hall</Link>
      <h1>{room ? room.name : 'Salle inconnue'}</h1>
      <p>{room?.intro}</p>
      <ol>
        {works.map((work) => (
          <li key={work.id}>
            <strong>{work.year}</strong>
            <h2>{work.title}</h2>
            <p>{work.description}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
