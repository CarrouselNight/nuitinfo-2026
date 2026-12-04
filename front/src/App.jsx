import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';

import Accueil from './components/PageAccueil.jsx';
import Salle from './components/Salle.jsx';
import Layout from './components/Layout.jsx';
import GameLauncher from './game/GameLauncher';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salle/:slug" element={<Layout><Salle /></Layout>} />
        <Route path="/labyrinthe" element={<Layout><GameLauncher /></Layout>} />
        <Route path="*" element={<Layout><Accueil /></Layout>} />
      </Routes>
    </BrowserRouter>
  );
}
