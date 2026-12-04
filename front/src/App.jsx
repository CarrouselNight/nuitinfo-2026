import React, { useEffect, useState } from 'react';
import { CoffeeLoaderModal } from './coffee-loader/react.js';

function CoffeeDemo() {
  const [open, setOpen] = useState(false);
  const [drink, setDrink] = useState('');
  const [mode, setMode] = useState('complete');

  useEffect(() => {
    if (!open || mode !== 'complete') return undefined;
    const timer = setTimeout(() => setOpen(false), 3000);
    return () => clearTimeout(timer);
  }, [open, mode]);

  return (
    <div>
      <label>
        Boisson :{' '}
        <select value={drink} onChange={(e) => setDrink(e.target.value)}>
          <option value="">Espresso (défaut)</option>
          <option value="latte">Latte</option>
          <option value="cappuccino">Cappuccino</option>
        </select>
      </label>{' '}
      <label>
        Mode :{' '}
        <select value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="complete">Cycle complet (100 % + fermeture)</option>
          <option value="indefinite">Chargement continu (bloque à 90 %)</option>
        </select>
      </label>{' '}
      <button type="button" onClick={() => setOpen(true)}>
        Lancer le loader café
      </button>
      <CoffeeLoaderModal
        open={open}
        drink={drink || undefined}
        onCancel={() => setOpen(false)}
        onClose={() => setOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <main>
      <h1>Nuit de l'Info 2026 - Carrousel2</h1>
      <CoffeeDemo />
    </main>
  );
}