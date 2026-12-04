import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CoffeeLoaderProvider } from '@cdevau01/litha-coffee-loader/react';
import App from './App.jsx';

// Options stables (hors du rendu) pour ne pas reconfigurer le loader à chaque rendu.
const coffeeOptions = {
  drink: 'cappuccino',
  locale: 'fr',
  strings: { done: 'Bonne visite ☕' },
  dismissible: false,
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CoffeeLoaderProvider options={coffeeOptions}>
      <App />
    </CoffeeLoaderProvider>
  </StrictMode>,
);