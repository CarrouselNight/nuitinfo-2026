import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import './Salle.css';

export default function Salle() {
    const { slug } = useParams();
    const [museum, setMuseum] = useState(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        fetch('/api/museum')
            .then(response => response.json())
            .then(setMuseum)
            .catch(() => setError(true));
    }, []);

    if (error) return <p>Cette salle est momentanément fermée.</p>;
    if (!museum) return <p>Ouverture de la salle...</p>;

    const room = museum.rooms.find(r => r.slug === slug);
    const works = museum.works.filter(w => w.room === slug).sort((a, b) => a.year - b.year);

    if (!room) return <p>Salle inconnue</p>;

    return (
        <div className="salle-page">
            <Link to="/">← Retour au hall</Link>

            <h1>{room.name}</h1>
            <p>{room.intro}</p>

            <div className="timeline">
                {works.map(work => (
                    <div className="innovation" key={work.id}>
                        <strong>{work.year}</strong>
                        <p>{work.historical ? 'Historique' : 'Futur imaginé'}</p>

                        <h2>
                            <Link to={`/oeuvre/${work.id}`}>
                                {work.title}
                            </Link>
                        </h2>

                        <p>{work.description}</p>
                        <p>Applaudissements : {work.votes}</p>

                        <Link to={`/oeuvre/${work.id}`}>
                            Découvrir l'œuvre →
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}