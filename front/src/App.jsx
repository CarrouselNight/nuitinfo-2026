import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router';

import Accueil from './components/PageAccueil.jsx';
import Salle from './components/Salle.jsx';
import Layout from './components/Layout.jsx';
import MuseumGame from './game/MuseumGame.jsx';

export default function App() {
  return (
    <BrowserRouter>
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
        <Route path="*" element={<Layout><Accueil /></Layout>} />
      </Routes>
    </BrowserRouter>
  );
}