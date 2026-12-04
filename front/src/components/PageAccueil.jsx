import { useEffect, useState } from 'react';
import Porte from './Porte.jsx';
import './PageAccueil.css';

export default function PageAccueil() {
    const [rooms, setRooms] = useState([]);
    const [error, setError] = useState(false);

    useEffect(() => {
        fetch('/api/museum')
            .then(response => response.json())
            .then(data => setRooms(data.rooms))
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
                            Les souvenirs de l'Humanité s'effacent. Ce musée garde
                            la trace de quarante ans de réussites, pour que personne
                            n'oublie ce que nous avons su accomplir.
                        </p>
                        <p>
                            Certaines victoires ont réellement eu lieu, de 2006 à 2023.
                            D'autres, de 2027 à 2046, sont imaginées : à nous de les construire.
                        </p>
                    </div>

                    <h2>Les collections</h2>
                    <p>Choisissez une porte pour commencer votre visite.</p>

                    {error && <p>Les salles sont momentanément indisponibles.</p>}

                    <div className="collections">
                        {rooms.map(room => (
                            <div className="collection" key={room.slug}>
                                <h3>{room.name}</h3>
                                <Porte room={room} />
                                <p>{room.intro}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}