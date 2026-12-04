import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router';

import Accueil from './components/PageAccueil.jsx';
import Salle from './components/Salle.jsx';
import Layout from './components/Layout.jsx';
import MuseumGame from './game/MuseumGame.jsx';
import Teaser30s from './components/Teaser30s.jsx';

function canRunWebGL() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function App() {
  const [showTeaser, setShowTeaser] = useState(
    () => canRunWebGL() && window.location.pathname === '/'
  );

  return (
    <BrowserRouter>
      {showTeaser && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            width: '100vw',
            height: '100vh',
            zIndex: 9999,
          }}
        >
          <Teaser30s onGoHome={() => setShowTeaser(false)} />
        </div>
      )}

      <Routes>
        <Route path="/salle/:slug" element={<Layout><Salle /></Layout>} />
        <Route
          path="/labyrinthe"
          element={(
            <Layout>
              <main className="labyrinthe-page">
                <Link to="/" className="labyrinthe-retour">← Retour au hall</Link>
                <h1>Le Labyrinthe des Innovations</h1>
                <p className="labyrinthe-intro">
                  Déplacez-vous avec les flèches ou ZQSD, appuyez sur Espace pour flasher les
                  gardiens et rejoignez la sortie verte avant la fin du chronomètre.
                </p>
                <MuseumGame />
              </main>
            </Layout>
          )}
        />
        <Route
          path="*"
          element={(
            <Layout>
              <Accueil onReplayTeaser={() => setShowTeaser(true)} />
            </Layout>
          )}
        />
      </Routes>
    </BrowserRouter>
  );
}