/**
 * Wrapper React : litha-coffee-loader/react
 * React est une dépendance optionnelle (peerDependency).
 */
import { createContext, createElement, useContext, useEffect, useRef, useState } from 'react';
import { CoffeeLoader } from './index.js';

const CoffeeContext = createContext(null);

/** Fournit un loader partagé à toute l'application. */
export function CoffeeLoaderProvider({ options, children }) {
  const [loader] = useState(() => new CoffeeLoader(options));
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (options) loader.configure(options);
  }, [loader, options]);
  // stop() plutôt que destroy() : compatible avec le double montage du StrictMode.
  useEffect(() => () => loader.stop(), [loader]);
  return createElement(CoffeeContext.Provider, { value: loader }, children);
}

/** Récupère le loader fourni par <CoffeeLoaderProvider>. */
export function useCoffee() {
  const loader = useContext(CoffeeContext);
  if (!loader) throw new Error('useCoffee() doit être appelé sous <CoffeeLoaderProvider>.');
  return loader;
}

/** Crée un loader propre au composant (fermé au démontage). */
export function useCoffeeLoader(options) {
  const [loader] = useState(() => new CoffeeLoader(options));
  useEffect(() => () => loader.stop(), [loader]);
  return loader;
}

/**
 * Composant déclaratif : <CoffeeLoaderModal open progress message drink onCancel onClose />.
 * open=true ouvre ; open=false termine (tasse pleine puis fermeture) ; error=true passe en erreur.
 */
export function CoffeeLoaderModal(props) {
  const { open, progress = null, message, drink, error, onCancel, onClose, onDone, options } = props;
  const [loader] = useState(() => new CoffeeLoader(options));
  const handlers = useRef({ onCancel, onClose, onDone });
  useEffect(() => {
    handlers.current = { onCancel, onClose, onDone };
  }, [onCancel, onClose, onDone]);

  useEffect(() => {
    const offs = [
      loader.on('cancel', () => handlers.current.onCancel && handlers.current.onCancel()),
      loader.on('close', () => handlers.current.onClose && handlers.current.onClose()),
      loader.on('done', () => handlers.current.onDone && handlers.current.onDone()),
    ];
    return () => {
      offs.forEach((off) => off());
      loader.stop();
    };
  }, [loader]);

  useEffect(() => {
    if (options) loader.configure(options);
  }, [loader, options]);

  useEffect(() => {
    if (drink) loader.setDrink(drink);
  }, [loader, drink]);

  useEffect(() => {
    if (open) loader.start();
    else if (loader.isOpen) loader.done();
  }, [loader, open]);

  useEffect(() => {
    if (open && error) loader.fail(typeof error === 'string' ? error : undefined);
  }, [loader, open, error]);

  useEffect(() => {
    if (open) loader.setProgress(progress);
  }, [loader, open, progress]);

  useEffect(() => {
    if (open) loader.setMessage(message == null ? null : message);
  }, [loader, open, message]);

  return null;
}

export { CoffeeLoader };