import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import './Oeuvre.css';

export default function Oeuvre() {
    const { id } = useParams();
    const [work, setWork] = useState(null);
    const [error, setError] = useState(false);

    async function getWork() {
        try {
            const response = await fetch('/api/museum');
            const data = await response.json();
            const oeuvre = data.works.find(w => w.id === Number(id));

            if (oeuvre) {
                setWork(oeuvre);
            } else {
                setError(true);
            }
        } catch {
            setError(true);
        }
    }

    async function applaudir() {
        try {
            const response = await fetch(`/api/oeuvres/${id}/vote`, {
                method: 'POST'
            });

            if (!response.ok) {
                alert('Impossible de voter');
                return;
            }

            getWork();
        } catch {
            alert('Impossible de voter');
        }
    }

    useEffect(() => {
        setWork(null);
        setError(false);
        getWork();
    }, [id]);

    if (error) return <p>Œuvre introuvable</p>;
    if (!work) return <p>Chargement...</p>;

    return (
        <div className="oeuvre-page">
            <Link to={`/salle/${work.room}`}>Retour à la salle</Link>

            <h1>{work.title}</h1>
            <p>{work.year} - {work.historical ? 'Historique' : 'Futur imaginé'}</p>
            <p>{work.description}</p>

            <h2>Comment ça marche ?</h2>
            <p>{work.how}</p>

            <h2>Ce que ça change</h2>
            <p>{work.impact}</p>

            {work.testimony && <p>{work.testimony}</p>}

            <button onClick={applaudir}>
                Applaudir ({work.votes})
            </button>
        </div>
    );
}