/**
 * Textes système et messages humoristiques, en français et en anglais.
 * Seul le message de fin contient un émoji (☕).
 */
export const STRINGS = {
  fr: {
    title: 'Préparation de votre café',
    loading: 'Chargement en cours…',
    opened: 'Chargement en cours. Votre café est en préparation.',
    progress: 'Chargement : {n} %',
    percent: '{n} %',
    indeterminate: 'Infusion…',
    done: 'Votre café est prêt ☕',
    error: 'Oups, la machine a calé. Merci de réessayer.',
    progressLabel: 'Progression du chargement',
    soundOn: 'Activer le son',
    soundOff: 'Couper le son',
    close: 'Fermer',
  },
  en: {
    title: 'Brewing your coffee',
    loading: 'Loading…',
    opened: 'Loading. Your coffee is being brewed.',
    progress: 'Loading: {n}%',
    percent: '{n}%',
    indeterminate: 'Brewing…',
    done: 'Your coffee is ready ☕',
    error: 'Oops, the machine stalled. Please try again.',
    progressLabel: 'Loading progress',
    soundOn: 'Turn sound on',
    soundOff: 'Turn sound off',
    close: 'Close',
  },
};

export const HUMOR = {
  fr: [
    'Moulage des grains, un par un…',
    'Le voilier-cargo accoste, les grains arrivent…',
    'Torréfaction aux granulés de bois en cours…',
    'On réveille le barista de 2046…',
    'Calcul de la crema parfaite…',
    'Les octets infusent tranquillement…',
    'Négociation serrée avec la machine…',
    'Pliage de l\'emballage biosourcé…',
    'On attend un vent favorable pour la cargaison…',
    'Tassage de la mouture à 9 bars…',
    'Le serveur prend aussi un café, ça arrive…',
    'Mousse de lait : niveau artiste en approche…',
  ],
  en: [
    'Grinding the beans, one at a time…',
    'The cargo sailboat is docking, beans incoming…',
    'Roasting with wood pellets…',
    'Waking up the barista of 2046…',
    'Computing the perfect crema…',
    'Your bytes are steeping gently…',
    'Tough negotiations with the machine…',
    'Folding the bio-based packaging…',
    'Waiting for a fair wind for the cargo…',
    'Tamping the grounds at 9 bars…',
    'The server is grabbing a coffee too…',
    'Milk foam: approaching latte-art level…',
  ],
};

/** Langue reconnue ou français par défaut. */
export function resolveLocale(locale) {
  const l = String(locale || '').toLowerCase().slice(0, 2);
  return STRINGS[l] ? l : 'fr';
}

/** Remplace {n} dans un modèle. */
export function fmt(tpl, n) {
  return String(tpl).replace('{n}', n);
}