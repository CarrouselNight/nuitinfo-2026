import { CX, TRAY_Y, SPOUT_Y, getDrink, layerLevels } from './drinks.js';

/** Couleur neutre des pièces métalliques (groupe, buse, grille). */
const METAL = '#9a9a96';

const v = (name) => `var(--lcl-${name})`;

/** Ordonnée du fond intérieur de la tasse. */
function cupBottom(c) {
  return TRAY_Y - (c.saucer ? 5 : 0);
}

/** Tracé de la tasse vue de côté, éventuellement rétréci de `i` pixels (intérieur). */
export function cupPath(c, i = 0) {
  const t = c.top + (i ? i * 0.5 : 0);
  const b = cupBottom(c) - i;
  const hw = c.topW / 2 - i;
  const hb = c.botW / 2 - i;
  const r = Math.max(2, c.r - i);
  return (
    `M${CX - hw} ${t}H${CX + hw}L${CX + hb} ${b - r}` +
    `Q${CX + hb} ${b} ${CX + hb - r} ${b}H${CX - hb + r}` +
    `Q${CX - hb} ${b} ${CX - hb} ${b - r}Z`
  );
}

/** Géométrie utile au calcul du niveau : fond intérieur et hauteur remplissable. */
export function cupMetrics(c) {
  const inset = c.glass ? 3 : 5;
  const bottom = cupBottom(c) - inset;
  const top = c.top + inset * 0.5;
  return { bottom, height: (bottom - top) * c.fill };
}

/**
 * Produit le SVG complet (machine + tasse). `uid` rend les identifiants uniques
 * pour pouvoir afficher plusieurs loaders.
 */
export function machineSVG(drinkName, uid = 'lcl') {
  const d = getDrink(drinkName);
  const c = d.cup;
  const clip = `${uid}-cup`;
  const body = `${uid}-body`;
  const hw = c.topW / 2;
  const bottom = cupBottom(c);
  const h = bottom - c.top;

  const layers = d.layers
    .map((l) => `<rect class="lcl-layer" data-k="${l.key}" x="${CX - 70}" y="${bottom}" width="140" height="0" style="fill:${v(l.key)}"/>`)
    .join('');

  const handle = c.handle
    ? `<path d="M${CX + hw - 3} ${c.top + h * 0.2}c22 0 22 ${h * 0.45} -${(hw - c.botW / 2) * 0.5 + 2} ${h * 0.55}" fill="none" stroke-width="6" stroke-linecap="round" style="stroke:${v('cup')}"/>`
    : '';

  const saucer = c.saucer
    ? `<rect x="${CX - 62}" y="${TRAY_Y - 6}" width="124" height="6" rx="3" style="fill:${v('cup')}"/>`
    : '';

  const cup = c.glass
    ? `<path d="${cupPath(c)}" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-opacity=".6" stroke-width="2.5"/>`
    : `<path d="${cupPath(c)}" style="fill:${v('cup')}"/><path d="${cupPath(c, 5)}" fill="#000" fill-opacity=".45"/>`;

  const glassShine = c.glass
    ? `<path d="M${CX - hw + 9} ${c.top + 12}L${CX - c.botW / 2 + 8} ${bottom - 16}" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>`
    : '';

  // Volutes de vapeur placées de part et d'autre du filet (jamais dessus).
  const wisp = (x) => `<path d="M${x} 0c-6-7 6-12 0-19s6-12 0-19"/>`;

  return `<svg class="lcl-svg" viewBox="0 0 320 350" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">
<defs><clipPath id="${clip}"><path d="${cupPath(c, c.glass ? 3 : 5)}"/></clipPath>
<clipPath id="${body}"><rect x="44" y="14" width="232" height="316" rx="24"/></clipPath></defs>
<rect x="44" y="14" width="232" height="316" rx="24" style="fill:${v('machine')}"/>
<g clip-path="url(#${body})"><rect x="54" y="20" width="12" height="304" rx="6" fill="#fff" fill-opacity=".09"/><rect x="44" y="306" width="232" height="24" fill="#000" fill-opacity=".25"/></g>
<rect x="74" y="32" width="172" height="58" rx="10" style="fill:${v('bg')}"/>
<text x="90" y="58" font-family="Georgia,'Times New Roman',serif" font-size="19" font-weight="700" letter-spacing="2" style="fill:${v('accent')}">LITHA</text>
<text x="91" y="76" font-family="system-ui,sans-serif" font-size="9" font-weight="600" letter-spacing="3.2" style="fill:${v('text')}">ESPRESSO</text>
<text class="lcl-screen" x="232" y="69" text-anchor="end" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="20" font-weight="700" style="fill:${v('accent')}">···</text>
<circle class="lcl-led" cx="261" cy="48" r="4.5"/>
<circle cx="261" cy="70" r="7" fill="#000" fill-opacity=".3"/><circle cx="261" cy="70" r="4" style="fill:${v('accent')}" fill-opacity=".55"/>
<rect x="66" y="100" width="188" height="198" rx="16" fill="#000" fill-opacity=".4"/>
<rect x="124" y="100" width="72" height="14" rx="3" fill="${METAL}"/>
<rect x="146" y="114" width="28" height="10" fill="${METAL}" fill-opacity=".85"/>
<rect x="154" y="124" width="12" height="${SPOUT_Y - 124}" rx="2" fill="${METAL}" fill-opacity=".7"/>
<g class="lcl-steam" transform="translate(0 ${c.top - 6})" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.5" stroke-linecap="round">${wisp(CX - 24)}${wisp(CX + 24)}</g>
<g class="lcl-stream"><line class="lcl-flow" x1="${CX}" y1="${SPOUT_Y}" x2="${CX}" y2="${bottom}" stroke-width="5" stroke-linecap="round"/><line class="lcl-sheen" x1="${CX - 1}" y1="${SPOUT_Y}" x2="${CX - 1}" y2="${bottom}" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="6 9"/></g>
<rect x="62" y="${TRAY_Y}" width="196" height="12" rx="4" fill="${METAL}"/>
<path d="M78 ${TRAY_Y + 6}H242" stroke="#000" stroke-opacity=".3" stroke-width="2" stroke-dasharray="8 5"/>
${saucer}${handle}${cup}
<g clip-path="url(#${clip})">${layers}</g>
<ellipse class="lcl-ripple" cx="${CX}" cy="${bottom}" rx="10" ry="2.4" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/>
${glassShine}
</svg>`;
}

/**
 * Récupère les éléments à animer dans un SVG produit par machineSVG().
 */
export function bindMachine(root, drinkName) {
  const q = (s) => root.querySelector(s);
  return {
    drink: getDrink(drinkName),
    layers: Array.from(root.querySelectorAll('.lcl-layer')),
    stream: q('.lcl-stream'),
    flow: q('.lcl-flow'),
    sheen: q('.lcl-sheen'),
    ripple: q('.lcl-ripple'),
    steam: q('.lcl-steam'),
    screen: q('.lcl-screen'),
  };
}

/**
 * Met à jour le dessin pour un niveau 0..1.
 * `pouring` : le filet coule. `screen` : texte de l'écran de la machine.
 * Renvoie la clé de la couche en cours (utile aux tests).
 */
export function renderMachine(refs, level, pouring, screen) {
  const d = refs.drink;
  const { bottom, height } = cupMetrics(d.cup);
  const { layers, current } = layerLevels(d, level);
  layers.forEach((l, i) => {
    const el = refs.layers[i];
    if (!el) return;
    const hPx = l.amount * height;
    el.setAttribute('y', (bottom - (l.from * height) - hPx).toFixed(2));
    el.setAttribute('height', hPx.toFixed(2));
  });
  const surface = (bottom - level * height).toFixed(2);
  const showStream = pouring && level < 0.999;
  refs.flow.setAttribute('y2', surface);
  refs.sheen.setAttribute('y2', surface);
  refs.flow.style.stroke = v(current);
  refs.stream.style.display = showStream ? '' : 'none';
  refs.ripple.setAttribute('cy', surface);
  refs.ripple.style.display = showStream && level > 0.02 ? '' : 'none';
  refs.steam.style.display = level > 0.15 ? '' : 'none';
  if (refs.screen.textContent !== screen) refs.screen.textContent = screen;
  return current;
}