import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { CoffeeLoaderModal } from '../coffee-loader/react.js';
import './Salle.css';

export default function Salle() {
  const { slug } = useParams();
  const [museum, setMuseum] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const minDelay = new Promise((resolve) => {
      setTimeout(resolve, 1400);
    });

    Promise.all([
      fetch('/api/museum').then((response) => response.json()),
      minDelay,
    ])
      .then(([data]) => {
        if (active) setMuseum(data);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
    };
  }, []);

  if (error) return <p className="salle-page" role="alert">Cette salle est momentanément fermée.</p>;

  const room = museum?.rooms.find((item) => item.slug === slug);
  const works = museum
    ? museum.works.filter((work) => work.room === slug).sort((a, b) => a.year - b.year)
    : [];

  return (
    <div className="salle-page">
      <CoffeeLoaderModal open={!museum} drink="espresso" />
      {!museum ? (
        <p>Ouverture de la salle…</p>
      ) : (
        <>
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
        </>
      )}
    </div>
  );
}