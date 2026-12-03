import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { CoffeeLoader, createCoffeeLoader, HUMOR, STRINGS, DRINK_NAMES } from '../src/index.js';
import { DRINKS, layerLevels } from '../src/drinks.js';
import { STYLES } from '../src/styles.js';

const created = [];
const make = (o) => {
  const l = new CoffeeLoader({ reducedMotion: 'always', ...o });
  created.push(l);
  return l;
};
const host = () => document.querySelector('litha-coffee-loader');
const $ = (s) => host().shadowRoot.querySelector(s);
const $$ = (s) => Array.from(host().shadowRoot.querySelectorAll(s));
const bar = () => $('[role="progressbar"]');
const key = (k, extra = {}) => {
  const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...extra });
  document.dispatchEvent(e);
  return e;
};

beforeEach(() => {
  document.body.innerHTML = '<button id="before">Avant</button><main id="main"><p>Musée</p></main>';
});

afterEach(() => {
  created.splice(0).forEach((l) => l.destroy());
  vi.useRealTimers();
  document.documentElement.style.overflow = '';
});

/* ------------------------------------------------------------------ */
describe('cycle de vie', () => {
  it('ne crée rien dans le DOM tant que start() n\'est pas appelé', () => {
    const l = make();
    expect(host()).toBeNull();
    expect(l.isOpen).toBe(false);
    expect(l.state).toBe('idle');
  });

  it('start() ouvre la modale dans un Shadow DOM ouvert', () => {
    const l = make();
    expect(l.start()).toBe(l);
    expect(l.isOpen).toBe(true);
    expect(l.state).toBe('loading');
    expect(host().shadowRoot).not.toBeNull();
    expect($('svg')).not.toBeNull();
  });

  it('start() est sans effet si le loader est déjà ouvert', () => {
    const l = make();
    const onOpen = vi.fn();
    l.on('open', onOpen);
    l.start();
    l.start();
    expect(document.querySelectorAll('litha-coffee-loader')).toHaveLength(1);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('stop() ferme immédiatement et émet close', () => {
    const l = make();
    const onClose = vi.fn();
    l.on('close', onClose);
    l.start().stop();
    expect(l.isOpen).toBe(false);
    expect(host()).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('done() remplit la tasse puis ferme après doneDelay', async () => {
    vi.useFakeTimers();
    const l = make({ doneDelay: 1000 });
    l.start();
    const p = l.done();
    expect(l.state).toBe('done');
    expect(l.isOpen).toBe(true);
    vi.advanceTimersByTime(999);
    expect(l.isOpen).toBe(true);
    vi.advanceTimersByTime(1);
    await p;
    expect(l.isOpen).toBe(false);
  });

  it('fail() passe en état erreur puis ferme après errorDelay', async () => {
    vi.useFakeTimers();
    const l = make({ errorDelay: 500 });
    const onError = vi.fn();
    l.on('error', onError);
    l.start();
    const p = l.fail('Serveur indisponible');
    expect(l.state).toBe('error');
    expect($('.lcl-overlay').classList.contains('lcl-error')).toBe(true);
    expect($('.lcl-msg').textContent).toBe('Serveur indisponible');
    expect(onError).toHaveBeenCalledWith('Serveur indisponible', l);
    vi.advanceTimersByTime(500);
    await p;
    expect(l.isOpen).toBe(false);
  });

  it('done() et fail() sans ouverture renvoient une promesse résolue', async () => {
    const l = make();
    await expect(l.done()).resolves.toBeUndefined();
    await expect(l.fail()).resolves.toBeUndefined();
  });

  it('autoClose: false laisse la modale ouverte après done()', async () => {
    vi.useFakeTimers();
    const l = make({ autoClose: false, doneDelay: 100 });
    l.start();
    const p = l.done();
    vi.advanceTimersByTime(200);
    await p;
    expect(l.isOpen).toBe(true);
    expect(l.state).toBe('done');
  });

  it('start() pendant la phase de fin relance un nouveau chargement', () => {
    vi.useFakeTimers();
    const l = make();
    l.start();
    l.done();
    l.start();
    expect(l.state).toBe('loading');
    expect(l.progress).toBeNull();
    vi.advanceTimersByTime(5000);
    expect(l.isOpen).toBe(true);
  });

  it('stop() pendant la phase de fin résout la promesse de done()', async () => {
    const l = make();
    l.start();
    const p = l.done();
    l.stop();
    await expect(p).resolves.toBeUndefined();
  });

  it('destroy() ferme, retire les écouteurs et rend start() inopérant', () => {
    const l = make();
    const fn = vi.fn();
    l.on('open', fn);
    l.start();
    l.destroy();
    expect(host()).toBeNull();
    l.start();
    expect(l.isOpen).toBe(false);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('on() renvoie une fonction de désabonnement et les événements arrivent dans l\'ordre', async () => {
    vi.useFakeTimers();
    const l = make({ doneDelay: 10 });
    const log = [];
    for (const e of ['open', 'progress', 'done', 'close']) l.on(e, () => log.push(e));
    const off = l.on('progress', () => log.push('never'));
    off();
    l.start();
    l.setProgress(30);
    const p = l.done();
    vi.advanceTimersByTime(10);
    await p;
    expect(log).toEqual(['open', 'progress', 'progress', 'done', 'close']);
  });

  it('createCoffeeLoader() est un raccourci du constructeur', () => {
    const l = createCoffeeLoader({ drink: 'latte' });
    created.push(l);
    expect(l).toBeInstanceOf(CoffeeLoader);
    expect(l.options.drink).toBe('latte');
  });
});

/* ------------------------------------------------------------------ */
describe('progression', () => {
  it('durée indéterminée : progress null, pas d\'aria-valuenow, écran « ··· »', () => {
    const l = make();
    l.start();
    expect(l.progress).toBeNull();
    expect(bar().hasAttribute('aria-valuenow')).toBe(false);
    expect($('.lcl-screen').textContent).toBe('···');
    expect($('.lcl-pct').textContent).toBe(STRINGS.fr.indeterminate);
  });

  it('setProgress() affiche la progression réelle', () => {
    const l = make();
    l.start().setProgress(42);
    expect(l.progress).toBe(42);
    expect(bar().getAttribute('aria-valuenow')).toBe('42');
    expect($('.lcl-pct').textContent).toBe('42 %');
    expect($('.lcl-screen').textContent).toBe('42%');
    expect($('.lcl-fill').style.width).toBe('42%');
  });

  it('setProgress() borne les valeurs entre 0 et 100', () => {
    const l = make();
    l.start();
    l.setProgress(150);
    expect(l.progress).toBe(100);
    l.setProgress(-20);
    expect(l.progress).toBe(0);
    l.setProgress('37');
    expect(l.progress).toBe(37);
  });

  it('setProgress() ignore NaN', () => {
    const l = make();
    l.start().setProgress(20);
    l.setProgress(NaN);
    l.setProgress('abc');
    expect(l.progress).toBe(20);
  });

  it('setProgress() est ignoré quand le loader est fermé', () => {
    const l = make();
    const fn = vi.fn();
    l.on('progress', fn);
    l.setProgress(50);
    expect(fn).not.toHaveBeenCalled();
    expect(l.progress).toBeNull();
  });

  it('setProgress(null) repasse en durée indéterminée', () => {
    const l = make();
    l.start().setProgress(30);
    l.setProgress(null);
    expect(l.progress).toBeNull();
    expect(bar().hasAttribute('aria-valuenow')).toBe(false);
  });

  it('le mode indéterminé monte lentement et plafonne à indeterminateMax', () => {
    vi.useFakeTimers();
    const l = make({ estimatedDuration: 4000 });
    l.start();
    vi.advanceTimersByTime(1000);
    const early = parseFloat($('.lcl-fill').style.width);
    vi.advanceTimersByTime(120000);
    const late = parseFloat($('.lcl-fill').style.width);
    expect(early).toBeGreaterThan(0);
    expect(late).toBeGreaterThan(early);
    expect(late).toBeLessThanOrEqual(90);
    expect(late).toBeGreaterThan(89);
    expect(l.isOpen).toBe(true);
    expect(l.state).toBe('loading');
  });

  it('indeterminateMax personnalisé', () => {
    vi.useFakeTimers();
    const l = make({ indeterminateMax: 50 });
    l.start();
    vi.advanceTimersByTime(600000);
    expect(parseFloat($('.lcl-fill').style.width)).toBeLessThanOrEqual(50);
  });

  it('done() pousse la progression à 100 %', () => {
    const l = make();
    l.start().setProgress(10);
    l.done();
    expect(l.progress).toBe(100);
    expect(bar().getAttribute('aria-valuenow')).toBe('100');
  });

  it('cappuccino : les couches se remplissent dans l\'ordre et le filet prend la couleur en cours', () => {
    const l = make({ drink: 'cappuccino' });
    l.start().setProgress(60);
    const h = Object.fromEntries($$('.lcl-layer').map((r) => [r.dataset.k, parseFloat(r.getAttribute('height'))]));
    expect(h.coffee).toBeGreaterThan(0);
    expect(h.milk).toBeGreaterThan(0);
    expect(h.foam).toBe(0);
    expect($('.lcl-flow').style.stroke).toBe('var(--lcl-milk)');
  });

  it('le filet disparaît quand la tasse est pleine et en cas d\'erreur', () => {
    const l = make();
    l.start().setProgress(50);
    expect($('.lcl-stream').style.display).toBe('');
    l.done();
    expect($('.lcl-stream').style.display).toBe('none');
    l.start();
    l.fail();
    expect($('.lcl-stream').style.display).toBe('none');
    expect($('.lcl-screen').textContent).toBe('ERR');
  });

  it('layerLevels() répartit le niveau entre les couches', () => {
    const r = layerLevels(DRINKS.latte, 0.6);
    expect(r.current).toBe('coffee');
    expect(r.layers.map((x) => +x.amount.toFixed(2))).toEqual([0.5, 0.1, 0]);
    expect(layerLevels(DRINKS.espresso, 1).current).toBe('coffee');
  });
});

/* ------------------------------------------------------------------ */
describe('messages', () => {
  it('affiche par défaut un message humoristique en français', () => {
    make().start();
    expect(HUMOR.fr).toContain($('.lcl-msg').textContent);
    expect(HUMOR.fr.length).toBeGreaterThanOrEqual(12);
    expect(HUMOR.en.length).toBe(HUMOR.fr.length);
  });

  it('fait tourner la liste `messages` selon messageInterval', () => {
    vi.useFakeTimers();
    const msgs = ['Un', 'Deux', 'Trois'];
    make({ messages: msgs, messageInterval: 1000 }).start();
    const first = $('.lcl-msg').textContent;
    vi.advanceTimersByTime(1000);
    const second = $('.lcl-msg').textContent;
    expect(msgs).toContain(first);
    expect(second).toBe(msgs[(msgs.indexOf(first) + 1) % 3]);
  });

  it('`message` fixe désactive la rotation', () => {
    vi.useFakeTimers();
    make({ message: 'Chargement des salles du musée' }).start();
    vi.advanceTimersByTime(10000);
    expect($('.lcl-msg').textContent).toBe('Chargement des salles du musée');
  });

  it('setMessage() remplace le message, null relance la rotation', () => {
    const l = make({ messages: ['A', 'B'] });
    l.start().setMessage('Fixe');
    expect($('.lcl-msg').textContent).toBe('Fixe');
    l.setMessage(null);
    expect(['A', 'B']).toContain($('.lcl-msg').textContent);
  });

  it('locale en : textes système et humour en anglais', () => {
    const l = make({ locale: 'en' });
    l.start();
    expect($('h2').textContent).toBe(STRINGS.en.title);
    expect(HUMOR.en).toContain($('.lcl-msg').textContent);
    l.done();
    expect($('.lcl-msg').textContent).toBe('Your coffee is ready ☕');
  });

  it('`strings` remplace les textes système', () => {
    const l = make({ strings: { title: 'Ouverture du musée', done: 'Bonne visite ☕' } });
    l.start();
    expect($('h2').textContent).toBe('Ouverture du musée');
    l.done();
    expect($('.lcl-msg').textContent).toBe('Bonne visite ☕');
  });

  it('done(message) et humor: false', () => {
    const l = make({ humor: false });
    l.start();
    expect($('.lcl-msg').textContent).toBe(STRINGS.fr.loading);
    l.done('Salles chargées');
    expect($('.lcl-msg').textContent).toBe('Salles chargées');
  });

  it('aucun émoji dans l\'interface, sauf le ☕ du message de fin', () => {
    const texts = [...Object.values(STRINGS.fr), ...Object.values(STRINGS.en), ...HUMOR.fr, ...HUMOR.en, STYLES];
    const emoji = /\p{Extended_Pictographic}/u;
    for (const t of texts) expect(emoji.test(String(t).replace(/☕/g, ''))).toBe(false);
    expect(STRINGS.fr.done).toContain('☕');
  });
});

/* ------------------------------------------------------------------ */
describe('personnalisation', () => {
  it('l\'option colors pose les variables --lcl-* sur l\'hôte', () => {
    make({ colors: { accent: '#c47a2c', machine: 'rgb(1, 2, 3)', background: '#000' } }).start();
    expect(host().style.getPropertyValue('--lcl-accent')).toBe('#c47a2c');
    expect(host().style.getPropertyValue('--lcl-machine')).toBe('rgb(1, 2, 3)');
    expect(host().style.getPropertyValue('--lcl-bg')).toBe('#000');
    expect(host().style.getPropertyValue('--lcl-coffee')).toBe('');
  });

  it('les 4 boissons sont disponibles et setDrink() redessine la tasse', () => {
    expect(DRINK_NAMES).toEqual(['espresso', 'long', 'cappuccino', 'latte']);
    const l = make();
    l.start();
    expect($$('.lcl-layer')).toHaveLength(1);
    l.setDrink('latte');
    expect($$('.lcl-layer').map((r) => r.dataset.k)).toEqual(['milk', 'coffee', 'foam']);
  });

  it('setDrink() ignore une boisson inconnue', () => {
    const l = make({ drink: 'long' });
    l.setDrink('mojito');
    expect(l.options.drink).toBe('long');
  });

  it('configure() modifie les options en direct', () => {
    const l = make();
    l.start();
    l.configure({ colors: { accent: 'red' }, showPercent: false });
    expect(host().style.getPropertyValue('--lcl-accent')).toBe('red');
    expect($('.lcl-pct').hidden).toBe(true);
  });

  it('les effets se désactivent un par un', () => {
    make({ reducedMotion: 'never', effects: { steam: false, ripple: false, beans: false } }).start();
    const root = $('.lcl-overlay');
    expect(root.classList.contains('lcl-no-steam')).toBe(true);
    expect(root.classList.contains('lcl-no-ripple')).toBe(true);
    expect($$('.lcl-bean')).toHaveLength(0);
  });

  it('les grains tombent en fond par défaut, mais pas en mouvement réduit', () => {
    const a = make({ reducedMotion: 'never' });
    a.start();
    expect($$('.lcl-bean').length).toBeGreaterThan(8);
    a.stop();
    make({ reducedMotion: 'always' }).start();
    expect($$('.lcl-bean')).toHaveLength(0);
    expect($('.lcl-overlay').classList.contains('lcl-rm')).toBe(true);
  });

  it('zIndex, showProgress et container', () => {
    const box = document.createElement('div');
    box.id = 'zone';
    document.body.appendChild(box);
    make({ zIndex: 42, showProgress: false, container: '#zone' }).start();
    expect(host().parentElement).toBe(box);
    expect(host().style.zIndex).toBe('42');
    expect(bar().hidden).toBe(true);
  });

  it('son désactivé par défaut, bouton accessible qui bascule', () => {
    make().start();
    const btn = $('.lcl-sound');
    expect(btn.hidden).toBe(false);
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.getAttribute('aria-label')).toBe('Activer le son');
    btn.click();
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.getAttribute('aria-label')).toBe('Couper le son');
  });

  it('soundToggle: false masque le bouton son', () => {
    make({ soundToggle: false }).start();
    expect($('.lcl-sound').hidden).toBe(true);
  });

  it('reducedMotion: never utilise une boucle requestAnimationFrame unique', () => {
    const spy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
    const l = make({ reducedMotion: 'never' });
    l.start();
    l.setProgress(30);
    l.setProgress(60);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('reducedMotion: auto réagit au changement de préférence', () => {
    let listener;
    const mql = {
      matches: false,
      addEventListener: (_e, fn) => (listener = fn),
      removeEventListener: vi.fn(),
    };
    window.matchMedia = vi.fn(() => mql);
    const l = make({ reducedMotion: 'auto' });
    l.start();
    expect($('.lcl-overlay').classList.contains('lcl-rm')).toBe(false);
    mql.matches = true;
    listener();
    expect($('.lcl-overlay').classList.contains('lcl-rm')).toBe(true);
    l.stop();
    expect(mql.removeEventListener).toHaveBeenCalled();
    delete window.matchMedia;
  });
});

/* ------------------------------------------------------------------ */
describe('accessibilité', () => {
  it('role="dialog", aria-modal et titre accessible <h2>', () => {
    make().start();
    const d = $('[role="dialog"]');
    expect(d.getAttribute('aria-modal')).toBe('true');
    const title = host().shadowRoot.getElementById(d.getAttribute('aria-labelledby'));
    expect(title.tagName).toBe('H2');
    expect(title.textContent).toBe(STRINGS.fr.title);
    expect(host().shadowRoot.querySelector('dialog')).toBeNull();
  });

  it('le reste de la page devient inert + aria-hidden puis est restauré', () => {
    const main = document.getElementById('main');
    main.setAttribute('aria-hidden', 'false');
    const l = make();
    l.start();
    expect(main.hasAttribute('inert')).toBe(true);
    expect(main.getAttribute('aria-hidden')).toBe('true');
    expect(document.getElementById('before').hasAttribute('inert')).toBe(true);
    l.stop();
    expect(main.hasAttribute('inert')).toBe(false);
    expect(main.getAttribute('aria-hidden')).toBe('false');
    expect(document.getElementById('before').hasAttribute('aria-hidden')).toBe(false);
  });

  it('bloque le défilement de <html> et le restaure', () => {
    document.documentElement.style.overflow = 'auto';
    const l = make();
    l.start();
    expect(document.documentElement.style.overflow).toBe('hidden');
    l.stop();
    expect(document.documentElement.style.overflow).toBe('auto');
  });

  it('le focus entre dans la modale puis revient à l\'élément précédent', () => {
    const before = document.getElementById('before');
    before.focus();
    const l = make();
    l.start();
    expect(document.activeElement).toBe(host());
    expect(host().shadowRoot.activeElement).toBe($('[role="dialog"]'));
    l.stop();
    expect(document.activeElement).toBe(before);
  });

  it('Tab et Maj+Tab restent piégés dans la modale', () => {
    make({ dismissible: true }).start();
    const sr = host().shadowRoot;
    const e1 = key('Tab');
    expect(e1.defaultPrevented).toBe(true);
    expect(sr.activeElement).toBe($('.lcl-sound'));
    key('Tab');
    expect(sr.activeElement).toBe($('.lcl-close'));
    key('Tab');
    expect(sr.activeElement).toBe($('.lcl-sound'));
    key('Tab', { shiftKey: true });
    expect(sr.activeElement).toBe($('.lcl-close'));
  });

  it('sans bouton, Tab garde le focus sur la fenêtre', () => {
    make({ soundToggle: false }).start();
    const e = key('Tab');
    expect(e.defaultPrevented).toBe(true);
    expect(host().shadowRoot.activeElement).toBe($('[role="dialog"]'));
  });

  it('Échap ferme seulement si dismissible (événement cancel)', () => {
    const a = make();
    a.start();
    key('Escape');
    expect(a.isOpen).toBe(true);
    a.stop();
    const b = make({ dismissible: true });
    const onCancel = vi.fn();
    b.on('cancel', onCancel);
    b.start();
    key('Escape');
    expect(b.isOpen).toBe(false);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('clic sur le fond ferme si dismissible, pas un clic dans la fenêtre', () => {
    const l = make({ dismissible: true });
    l.start();
    $('[role="dialog"]').click();
    expect(l.isOpen).toBe(true);
    $('.lcl-overlay').click();
    expect(l.isOpen).toBe(false);
  });

  it('la zone role=status annonce l\'ouverture, les paliers puis la fin', () => {
    const l = make();
    l.start();
    const status = $('[role="status"]');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.textContent).toBe(STRINGS.fr.opened);
    l.setProgress(30);
    expect(status.textContent).toBe('Chargement : 25 %');
    l.setProgress(80);
    expect(status.textContent).toBe('Chargement : 75 %');
    l.setProgress(85);
    expect(status.textContent).toBe('Chargement : 75 %');
    l.done();
    expect(status.textContent).toBe(STRINGS.fr.done);
  });

  it('les messages qui tournent et le pourcentage visuel sont aria-hidden', () => {
    make().start();
    expect($('.lcl-msg').getAttribute('aria-hidden')).toBe('true');
    expect($('.lcl-pct').getAttribute('aria-hidden')).toBe('true');
    expect($('svg').getAttribute('aria-hidden')).toBe('true');
  });

  it('le CSS gère focus-visible, forced-colors et cibles de 44 px', () => {
    expect(STYLES).toContain(':focus-visible');
    expect(STYLES).toContain('forced-colors:active');
    expect(STYLES).toContain('width:44px;height:44px');
  });
});

/* ------------------------------------------------------------------ */
describe('intégration', () => {
  it('wrap(promesse) renvoie la valeur et termine par done', async () => {
    const l = make();
    const onDone = vi.fn();
    l.on('done', onDone);
    const value = await l.wrap(Promise.resolve(42));
    expect(value).toBe(42);
    expect(onDone).toHaveBeenCalled();
    expect(l.state).toBe('done');
  });

  it('wrap() relance l\'erreur et passe en état erreur', async () => {
    const l = make();
    await expect(l.wrap(() => Promise.reject(new Error('boom')))).rejects.toThrow('boom');
    expect(l.state).toBe('error');
  });

  it('wrap(fonction) reçoit le loader pour piloter la progression', async () => {
    const l = make();
    await l.wrap(async (loader) => {
      loader.setProgress(70);
      expect(loader.progress).toBe(70);
    });
  });

  it('begin()/end() comptent les tâches simultanées', () => {
    const l = make();
    l.begin();
    l.begin();
    expect(l.isOpen).toBe(true);
    l.end();
    expect(l.state).toBe('loading');
    l.end();
    expect(l.state).toBe('done');
    l.end();
    expect(l.state).toBe('done');
  });

  it('end(false) sur une des tâches termine en erreur', () => {
    const l = make();
    l.begin();
    l.begin();
    l.end(false);
    l.end(true);
    expect(l.state).toBe('error');
  });

  it('fetch() suit la progression réelle grâce à Content-Length', async () => {
    const chunks = [new Uint8Array(25), new Uint8Array(25), new Uint8Array(50)];
    globalThis.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Headers({ 'content-length': '100' }),
      body: {
        getReader() {
          let i = 0;
          return { read: async () => (i < chunks.length ? { done: false, value: chunks[i++] } : { done: true }) };
        },
      },
    }));
    const l = make();
    const seen = [];
    l.on('progress', (p) => seen.push(p));
    const res = await l.fetch('/api/export');
    expect(seen).toEqual([25, 50, 100, 100]);
    expect((await res.arrayBuffer()).byteLength).toBe(100);
    expect(l.state).toBe('done');
  });

  it('fetch() échoue proprement sur une réponse HTTP en erreur', async () => {
    globalThis.fetch = vi.fn(async () => new Response('nope', { status: 500 }));
    const l = make();
    const err = await l.fetch('/api/x').catch((e) => e);
    expect(err.message).toBe('HTTP 500');
    expect(err.response.status).toBe(500);
    expect(l.state).toBe('error');
  });

  it('deux loaders peuvent coexister avec des identifiants SVG distincts', () => {
    const a = make();
    const b = make();
    a.start();
    b.start();
    const ids = Array.from(document.querySelectorAll('litha-coffee-loader')).map(
      (h) => h.shadowRoot.querySelector('[id$="-cup"]').id,
    );
    expect(ids).toHaveLength(2);
    expect(ids[0]).not.toBe(ids[1]);
  });
});