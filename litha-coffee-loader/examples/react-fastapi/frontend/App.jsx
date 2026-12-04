import { useState } from 'react';
import { useCoffee } from '@cdevau01/litha-coffee-loader/react';
import { API, getSalles, construireMusee } from './api.js';

export default function App() {
  const coffee = useCoffee();
  const [salles, setSalles] = useState([]);
  const [info, setInfo] = useState('');

  // 1. Durée indéterminée : la tasse monte doucement jusqu'à 90 %, puis se remplit à la réponse.
  async function chargerSalles() {
    try {
      const data = await coffee.wrap(getSalles());
      setSalles(data);
    } catch (e) {
      setInfo(`Erreur : ${e.message}`);
    }
  }

  // 2. Progression réelle grâce à Content-Length (exposé par CORS côté FastAPI).
  async function telechargerCatalogue() {
    try {
      const res = await coffee.fetch(`${API}/api/export`);
      const blob = await res.blob();
      setInfo(`Catalogue reçu : ${(blob.size / 1024).toFixed(0)} Ko`);
    } catch (e) {
      setInfo(`Erreur : ${e.message}`);
    }
  }

  // 3. Progression envoyée par le serveur (SSE) : on pilote setProgress() à la main.
  async function construire() {
    coffee.start({ drink: 'latte', message: 'Construction du musée…' });
    try {
      await construireMusee((n, etape) => {
        coffee.setProgress(n);
        coffee.setMessage(etape);
      });
      await coffee.done('Le musée est ouvert ☕');
    } catch (e) {
      await coffee.fail('La construction a échoué.');
    }
  }

  return (
    <main style={{ fontFamily: 'system-ui', padding: 24, maxWidth: 640 }}>
      <h1>Musée</h1>
      <p>
        <button onClick={chargerSalles}>Charger les salles</button>{' '}
        <button onClick={telechargerCatalogue}>Télécharger le catalogue</button>{' '}
        <button onClick={construire}>Construire le musée</button>
      </p>
      {info && <p role="status">{info}</p>}
      <ul>
        {salles.map((s) => (
          <li key={s.id}>
            {s.nom} <small>({s.epoque})</small>
          </li>
        ))}
      </ul>
    </main>
  );
}