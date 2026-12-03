/**
 * Boissons disponibles.
 *
 * Chaque boisson décrit :
 *  - cup    : la géométrie du récipient vu de côté (coordonnées du viewBox 320 x 350)
 *  - layers : les couches de liquide de bas en haut, en fraction de la hauteur utile.
 *             Elles se remplissent dans l'ordre : le filet prend la couleur de la couche en cours.
 */

/** Centre horizontal de la buse et de la tasse. */
export const CX = 160;
/** Ordonnée du plateau (fond de la tasse). */
export const TRAY_Y = 290;
/** Ordonnée de la sortie de la buse. */
export const SPOUT_Y = 132;

export const DRINKS = {
  espresso: {
    cup: { top: 238, topW: 64, botW: 48, r: 9, fill: 0.8, handle: true },
    layers: [{ key: 'coffee', to: 1 }],
  },
  long: {
    cup: { top: 206, topW: 70, botW: 56, r: 9, fill: 0.86, handle: true },
    layers: [{ key: 'coffee', to: 1 }],
  },
  cappuccino: {
    cup: { top: 222, topW: 96, botW: 58, r: 18, fill: 0.84, handle: true, saucer: true },
    layers: [
      { key: 'coffee', to: 0.4 },
      { key: 'milk', to: 0.72 },
      { key: 'foam', to: 1 },
    ],
  },
  latte: {
    cup: { top: 168, topW: 64, botW: 54, r: 6, fill: 0.88, glass: true },
    layers: [
      { key: 'milk', to: 0.5 },
      { key: 'coffee', to: 0.78 },
      { key: 'foam', to: 1 },
    ],
  },
};

export const DRINK_NAMES = Object.keys(DRINKS);

/** Renvoie la boisson demandée, ou l'espresso si le nom est inconnu. */
export function getDrink(name) {
  return DRINKS[name] || DRINKS.espresso;
}

/**
 * Calcule, pour un niveau global 0..1, la portion remplie de chaque couche
 * et la couche en cours de remplissage.
 */
export function layerLevels(drink, level) {
  let from = 0;
  let current = drink.layers[drink.layers.length - 1].key;
  const out = drink.layers.map((l) => {
    const amount = Math.max(0, Math.min(level, l.to) - from);
    if (level >= from && level < l.to) current = l.key;
    const res = { key: l.key, from, amount };
    from = l.to;
    return res;
  });
  return { layers: out, current };
}