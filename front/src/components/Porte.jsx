import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import fermee from '../assets/porte_fermee.png';
import entrouverte from '../assets/porte_entrouverte.png';
import ouverte from '../assets/porte_ouverte.png';
import './Porte.css';

const IMAGES = [fermee, entrouverte, ouverte];
const DELAIS = [0, 700, 800, 1100];

export default function Porte({ room }) {
  const [etape, setEtape] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (etape === 0) return undefined;
    const timer = setTimeout(() => {
      if (etape === 3) navigate(`/salle/${room.slug}`);
      else setEtape(etape + 1);
    }, DELAIS[etape]);
    return () => clearTimeout(timer);
  }, [etape, navigate, room.slug]);

  return (
    <>
      <button
        type="button"
        className={`porte etape-${etape}`}
        aria-label={`Entrer dans la salle ${room.name}`}
        disabled={etape > 0}
        onClick={() => setEtape(1)}
      >
        <span className="lumiere" />
        {IMAGES.map((image, index) => (
          <img
            key={image}
            src={image}
            alt=""
            className={index === Math.min(etape, 2) ? 'visible' : ''}
          />
        ))}
      </button>
      {etape === 3 && <div className="eblouissement" aria-hidden="true" />}
    </>
  );
}
