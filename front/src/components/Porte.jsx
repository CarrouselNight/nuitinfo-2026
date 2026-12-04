import { useState } from 'react';
import { useNavigate } from 'react-router';

import fermee from '../assets/porte_fermee.png';
import entrouverte from '../assets/porte_entrouverte.png';
import ouverte from '../assets/porte_ouverte.png';

import './Porte.css';

export default function Porte({ room }) {
    const [image, setImage] = useState(fermee);
    const [animation, setAnimation] = useState(false);
    const navigate = useNavigate();

    function ouvrir() {
        setAnimation(true);
        setImage(entrouverte);

        setTimeout(() => {
            setImage(ouverte);
        }, 700);

        setTimeout(() => {
            navigate(`/salle/${room.slug}`);
        }, 1500);
    }

    return (
        <button
            className="porte"
            onClick={ouvrir}
            disabled={animation}
            aria-label={`Entrer dans la salle ${room.name}`}
        >
            <img src={image} alt={room.name} />
        </button>
    );
}
