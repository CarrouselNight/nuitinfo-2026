/**
 * litha-coffee-loader
 * Loader modal : une machine Litha Espresso remplit une tasse pendant le chargement.
 * Classe JavaScript pure, sans dépendance, rendue dans un Shadow DOM.
 * Aucun accès à `document` à l'import (compatible SSR).
 */
import { DRINKS, DRINK_NAMES } from './drinks.js';
import { machineSVG, bindMachine, renderMachine } from './machine.js';
import { STYLES, DEFAULT_COLORS, COLOR_VARS } from './styles.js';
import { STRINGS, HUMOR, resolveLocale, fmt } from './messages.js';
import { createSound } from './sound.js';

export { DRINKS, DRINK_NAMES, STRINGS, HUMOR, DEFAULT_COLORS };

export const DEFAULTS = {
  drink: 'espresso',
  locale: 'fr',
  message: null,
  messages: null,
  humor: true,
  messageInterval: 2800,
  strings: null,
  colors: null,
  effects: null,
  sound: false,
  soundToggle: true,
  volume: 0.4,
  showProgress: true,
  showPercent: true,
  estimatedDuration: 8000,
  indeterminateMax: 90,
  dismissible: false,
  autoClose: true,
  doneDelay: 1200,
  errorDelay: 2200,
  container: null,
  zIndex: 2147483000,
  reducedMotion: 'auto',
};

const TAG = 'litha-coffee-loader';
const MILESTONES = [25, 50, 75];
const SMOOTHING = 0.35; // constante de temps du lissage exponentiel (s)
let uid = 0;

const ICON_SOUND =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path class="lcl-on" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/><path class="lcl-off" d="M17 9l5 6M22 9l-5 6"/></svg>';
const ICON_CLOSE =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>';

function mergeOpts(base, extra) {
  const o = Object.assign({}, base, extra);
  for (const k of ['colors', 'effects', 'strings']) {
    if ((base && base[k]) || (extra && extra[k])) o[k] = Object.assign({}, base && base[k], extra && extra[k]);
  }
  return o;
}

const raf = (fn) =>
  typeof requestAnimationFrame === 'function' ? requestAnimationFrame(fn) : setTimeout(() => fn(Date.now()), 16);
const caf = (id) => (typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame(id) : clearTimeout(id));

export class CoffeeLoader {
  constructor(options) {
    this.options = mergeOpts(DEFAULTS, options);
    this._o = this.options;
    this._ev = {};
    this._open = false;
    this._state = 'idle';
    this._mode = 'indeterminate';
    this._progress = null;
    this._level = 0;
    this._tasks = 0;
    this._taskFailed = false;
    this._fixed = null;
    this._miles = [];
    this._soundOn = !!this.options.sound;
    this._uid = 'lcl' + ++uid;
    this._onKey = this._onKey.bind(this);
    this._onFocusIn = this._onFocusIn.bind(this);
    this._onMotion = this._applyMotion.bind(this);
    this._tick = this._tick.bind(this);
  }

  /* ------------------------------------------------------------ état public */

  get isOpen() {
    return this._open;
  }

  /** Progression réelle 0..100, ou null en durée indéterminée (ou fermé). */
  get progress() {
    return this._open && this._mode === 'determinate' ? this._progress : null;
  }

  /** 'idle' | 'loading' | 'done' | 'error' */
  get state() {
    return this._state;
  }

  /* ------------------------------------------------------------ événements */

  on(event, fn) {
    (this._ev[event] = this._ev[event] || []).push(fn);
    return () => this.off(event, fn);
  }

  off(event, fn) {
    const l = this._ev[event];
    if (l) this._ev[event] = l.filter((f) => f !== fn);
    return this;
  }

  _emit(event, detail) {
    for (const fn of (this._ev[event] || []).slice()) {
      try {
        fn(detail, this);
      } catch (e) {
        if (typeof console !== 'undefined') console.error(e);
      }
    }
  }

  /* ------------------------------------------------------------ cycle de vie */

  start(options) {
    if (this._destroyed || typeof document === 'undefined') return this;
    if (this._open && this._state === 'loading') return this;
    if (this._open) this._clearClose();
    this._o = options ? mergeOpts(this.options, options) : this.options;
    this._state = 'loading';
    this._mode = 'indeterminate';
    this._progress = null;
    this._level = 0;
    this._t0 = Date.now();
    this._miles = [];
    this._fixed = this._o.message != null ? String(this._o.message) : null;
    if (!this._open) this._mount();
    else this._applyAll();
    this._root.classList.remove('lcl-done', 'lcl-error');
    this._msgIndex = Math.floor(Math.random() * 1000);
    this._showMessage();
    this._restartMsgTimer();
    this._announce(this._str('opened'));
    this._render();
    this._kick();
    if (this._soundOn) this._snd().brew();
    this._emit('open');
    return this;
  }

  setProgress(value) {
    if (!this._open || this._state !== 'loading') return this;
    if (value === null) {
      this._mode = 'indeterminate';
      this._progress = null;
      this._t0 = Date.now() - this._timeForLevel(this._level);
      this._render();
      this._kick();
      return this;
    }
    const n = Number(value);
    if (Number.isNaN(n)) return this;
    const p = Math.max(0, Math.min(100, n));
    this._mode = 'determinate';
    this._progress = p;
    let reached = 0;
    for (const m of MILESTONES) {
      if (p >= m && this._miles.indexOf(m) < 0) {
        this._miles.push(m);
        reached = m;
      }
    }
    if (reached) this._announce(fmt(this._str('progress'), reached));
    this._render();
    this._kick();
    this._emit('progress', p);
    return this;
  }

  done(message) {
    if (!this._open) return Promise.resolve();
    if (this._state !== 'loading') return this._closing || Promise.resolve();
    const text = message != null ? String(message) : this._str('done');
    this._state = 'done';
    this._mode = 'determinate';
    this._progress = 100;
    this._root.classList.add('lcl-done');
    this._stopMsgTimer();
    this._setMsg(text);
    this._announce(text);
    if (this._sound) this._sound.stopBrew();
    if (this._soundOn) this._snd().chime();
    this._render();
    this._kick();
    this._emit('progress', 100);
    this._emit('done', text);
    return this._scheduleClose(this._o.doneDelay);
  }

  fail(message) {
    if (!this._open) return Promise.resolve();
    if (this._state !== 'loading') return this._closing || Promise.resolve();
    const text = message != null ? String(message) : this._str('error');
    this._state = 'error';
    this._root.classList.add('lcl-error');
    this._stopMsgTimer();
    this._setMsg(text);
    this._announce(text);
    if (this._sound) this._sound.stopBrew();
    if (this._soundOn) this._snd().error();
    this._cancelRaf();
    this._render();
    this._emit('error', text);
    return this._scheduleClose(this._o.errorDelay);
  }

  stop() {
    this._close();
    return this;
  }

  destroy() {
    this._close();
    if (this._sound) this._sound.close();
    this._sound = null;
    this._ev = {};
    this._destroyed = true;
  }

  /* ------------------------------------------------------------ réglages */

  configure(options) {
    if (!options) return this;
    this.options = mergeOpts(this.options, options);
    this._o = this._o === this.options ? this.options : mergeOpts(this._o, options);
    if ('sound' in options) this._soundOn = !!options.sound;
    if ('volume' in options && this._sound) this._sound.setVolume(options.volume);
    if ('message' in options) this._fixed = options.message != null ? String(options.message) : null;
    if (this._open) {
      this._applyAll();
      if (this._state === 'loading') {
        this._showMessage();
        this._restartMsgTimer();
        if (this._soundOn) this._snd().brew();
        else if (this._sound) this._sound.stopBrew();
      }
      this._render();
      this._kick();
    }
    return this;
  }

  setDrink(name) {
    if (!DRINKS[name]) return this;
    return this.configure({ drink: name });
  }

  setMessage(text) {
    this._fixed = text != null ? String(text) : null;
    if (this._open && this._state === 'loading') {
      this._showMessage();
      this._restartMsgTimer();
    }
    return this;
  }

  /* ------------------------------------------------------------ aides */

  /** Affiche le loader le temps d'une promesse (ou d'une fonction qui en renvoie une). */
  async wrap(task) {
    this.begin();
    try {
      const result = await (typeof task === 'function' ? task(this) : task);
      this.end(true);
      return result;
    } catch (err) {
      this.end(false);
      throw err;
    }
  }

  /** Compteur de tâches simultanées : ouvre à la première, termine à la dernière. */
  begin() {
    if (++this._tasks === 1) {
      this._taskFailed = false;
      this.start();
    }
    return this;
  }

  end(ok) {
    if (this._tasks <= 0) return Promise.resolve();
    if (ok === false) this._taskFailed = true;
    if (--this._tasks === 0) return this._taskFailed ? this.fail() : this.done();
    return Promise.resolve();
  }

  /** fetch() avec progression réelle si le serveur envoie Content-Length. */
  async fetch(input, init) {
    this.begin();
    let ok = false;
    try {
      const res = await globalThis.fetch(input, init);
      const total = Number(res.headers && res.headers.get('content-length')) || 0;
      let out = res;
      if (total > 0 && res.body && typeof res.body.getReader === 'function') {
        const reader = res.body.getReader();
        const chunks = [];
        let got = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          got += value.length;
          this.setProgress((got / total) * 100);
        }
        const body = new Uint8Array(got);
        let at = 0;
        for (const c of chunks) {
          body.set(c, at);
          at += c.length;
        }
        out = new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
      }
      if (!res.ok) {
        const err = new Error('HTTP ' + res.status);
        err.response = out;
        throw err;
      }
      ok = true;
      return out;
    } finally {
      this.end(ok);
    }
  }

  /* ------------------------------------------------------------ interne : DOM */

  _str(key) {
    const s = this._o.strings;
    if (s && s[key] != null) return s[key];
    return STRINGS[resolveLocale(this._o.locale)][key];
  }

  _snd() {
    if (!this._sound) {
      this._sound = createSound();
      this._sound.setVolume(this._o.volume);
    }
    return this._sound;
  }

  _mount() {
    const doc = document;
    let container = this._o.container || doc.body;
    if (typeof container === 'string') container = doc.querySelector(container) || doc.body;
    this._prevFocus = doc.activeElement;

    const host = doc.createElement(TAG);
    const shadow = host.attachShadow({ mode: 'open' });
    const id = this._uid;
    shadow.innerHTML =
      `<style>${STYLES}</style><div class="lcl-overlay" part="overlay"><div class="lcl-beans" aria-hidden="true"></div>` +
      `<div class="lcl-dialog" role="dialog" aria-modal="true" aria-labelledby="${id}-t" tabindex="-1">` +
      `<h2 id="${id}-t" class="lcl-sr"></h2>` +
      `<button type="button" class="lcl-btn lcl-sound" aria-pressed="false">${ICON_SOUND}</button>` +
      `<button type="button" class="lcl-btn lcl-close">${ICON_CLOSE}</button>` +
      `<div class="lcl-art"></div><p class="lcl-msg" aria-hidden="true"></p>` +
      `<div class="lcl-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><div class="lcl-fill"></div></div>` +
      `<p class="lcl-pct" aria-hidden="true"></p><div class="lcl-sr" role="status" aria-live="polite" aria-atomic="true"></div></div></div>`;

    const q = (s) => shadow.querySelector(s);
    this._host = host;
    this._shadow = shadow;
    this._root = q('.lcl-overlay');
    this._dialog = q('.lcl-dialog');
    this._title = q('h2');
    this._soundBtn = q('.lcl-sound');
    this._closeBtn = q('.lcl-close');
    this._art = q('.lcl-art');
    this._msg = q('.lcl-msg');
    this._bar = q('.lcl-bar');
    this._fill = q('.lcl-fill');
    this._pct = q('.lcl-pct');
    this._status = q('[role="status"]');
    this._beans = q('.lcl-beans');
    this._drinkShown = null;

    this._root.addEventListener('click', (e) => {
      if (e.target === this._root) this._dismiss();
    });
    this._closeBtn.addEventListener('click', () => this._dismiss());
    this._soundBtn.addEventListener('click', () => this._toggleSound());

    container.appendChild(host);
    this._open = true;
    this._lockPage();
    doc.addEventListener('keydown', this._onKey, true);
    doc.addEventListener('focusin', this._onFocusIn, true);

    if (this._o.reducedMotion === 'auto' && typeof window !== 'undefined' && window.matchMedia) {
      this._mql = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (this._mql.addEventListener) this._mql.addEventListener('change', this._onMotion);
      else if (this._mql.addListener) this._mql.addListener(this._onMotion);
    }
    this._applyAll();
    try {
      this._dialog.focus({ preventScroll: true });
    } catch (e) {
      /* ignore */
    }
  }

  /** Rend le reste de la page inerte et masqué aux lecteurs d'écran, bloque le défilement. */
  _lockPage() {
    const doc = document;
    this._saved = [];
    let node = this._host;
    while (node && node !== doc.body && node.parentElement) {
      for (const sib of Array.from(node.parentElement.children)) {
        if (sib === node || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(sib.tagName)) continue;
        this._saved.push([sib, sib.hasAttribute('inert'), sib.getAttribute('aria-hidden')]);
        sib.setAttribute('inert', '');
        sib.setAttribute('aria-hidden', 'true');
      }
      node = node.parentElement;
    }
    const html = doc.documentElement;
    this._savedOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
  }

  _unlockPage() {
    for (const [el, inert, aria] of this._saved || []) {
      if (!inert) el.removeAttribute('inert');
      if (aria == null) el.removeAttribute('aria-hidden');
      else el.setAttribute('aria-hidden', aria);
    }
    this._saved = [];
    document.documentElement.style.overflow = this._savedOverflow || '';
  }

  _close() {
    if (!this._open) return;
    this._open = false;
    this._cancelRaf();
    this._stopMsgTimer();
    this._stopRmTimer();
    if (this._closeTimer) clearTimeout(this._closeTimer);
    this._closeTimer = 0;
    if (this._sound) this._sound.stopBrew();
    document.removeEventListener('keydown', this._onKey, true);
    document.removeEventListener('focusin', this._onFocusIn, true);
    if (this._mql) {
      if (this._mql.removeEventListener) this._mql.removeEventListener('change', this._onMotion);
      else if (this._mql.removeListener) this._mql.removeListener(this._onMotion);
      this._mql = null;
    }
    this._unlockPage();
    if (this._host.parentNode) this._host.parentNode.removeChild(this._host);
    const prev = this._prevFocus;
    this._prevFocus = null;
    if (prev && prev.focus && prev.isConnected !== false) {
      try {
        prev.focus({ preventScroll: true });
      } catch (e) {
        /* ignore */
      }
    }
    this._state = 'idle';
    this._mode = 'indeterminate';
    this._progress = null;
    this._tasks = 0;
    this._o = this.options;
    this._settle();
    this._emit('close');
  }

  _dismiss() {
    if (!this._open || !this._o.dismissible) return;
    this._emit('cancel');
    this._close();
  }

  _scheduleClose(delay) {
    this._closing = new Promise((resolve) => {
      this._closeResolve = resolve;
      this._closeTimer = setTimeout(() => {
        this._closeTimer = 0;
        if (this._o.autoClose) this._close();
        else this._settle();
      }, Math.max(0, Number(delay) || 0));
    });
    return this._closing;
  }

  _settle() {
    const r = this._closeResolve;
    this._closeResolve = null;
    this._closing = null;
    if (r) r();
  }

  _clearClose() {
    if (this._closeTimer) clearTimeout(this._closeTimer);
    this._closeTimer = 0;
    this._settle();
  }

  _onKey(e) {
    if (!this._open) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      if (this._o.dismissible) {
        e.preventDefault();
        this._dismiss();
      }
      return;
    }
    if (e.key !== 'Tab') return;
    // Piège à focus manuel : Tab ne sort jamais de la modale.
    e.preventDefault();
    const items = this._focusables();
    if (!items.length) {
      this._dialog.focus();
      return;
    }
    let i = items.indexOf(this._shadow.activeElement);
    if (e.shiftKey) i = i <= 0 ? items.length - 1 : i - 1;
    else i = i < 0 || i === items.length - 1 ? 0 : i + 1;
    items[i].focus();
  }

  _onFocusIn(e) {
    const t = e.target;
    // Un autre loader ouvert garde son propre focus (évite une boucle entre deux modales).
    if (this._open && t !== this._host && !this._host.contains(t) && !(t && t.localName === TAG)) {
      this._dialog.focus();
    }
  }

  _focusables() {
    return [this._soundBtn, this._closeBtn].filter((b) => !b.hidden);
  }

  _toggleSound() {
    this._soundOn = !this._soundOn;
    if (this._soundOn && this._state === 'loading') this._snd().brew();
    else if (this._sound) this._sound.stopBrew();
    this._syncSoundBtn();
  }

  _syncSoundBtn() {
    const b = this._soundBtn;
    b.hidden = !this._o.soundToggle;
    b.setAttribute('aria-pressed', String(this._soundOn));
    b.setAttribute('aria-label', this._str(this._soundOn ? 'soundOff' : 'soundOn'));
  }

  /** Applique toutes les options à la modale ouverte. */
  _applyAll() {
    const o = this._o;
    const host = this._host;
    host.style.zIndex = String(o.zIndex);
    const colors = o.colors || {};
    for (const k in COLOR_VARS) {
      if (colors[k]) host.style.setProperty('--lcl-' + COLOR_VARS[k], colors[k]);
      else host.style.removeProperty('--lcl-' + COLOR_VARS[k]);
    }
    const fx = Object.assign({ steam: true, ripple: true, beans: true }, o.effects);
    this._fx = fx;
    this._root.classList.toggle('lcl-no-steam', !fx.steam);
    this._root.classList.toggle('lcl-no-ripple', !fx.ripple);
    const lang = resolveLocale(o.locale);
    this._dialog.setAttribute('lang', lang);
    this._title.textContent = this._str('title');
    this._bar.setAttribute('aria-label', this._str('progressLabel'));
    this._bar.hidden = !o.showProgress;
    this._pct.hidden = !o.showPercent;
    this._closeBtn.hidden = !o.dismissible;
    this._closeBtn.setAttribute('aria-label', this._str('close'));
    this._syncSoundBtn();
    const drink = DRINKS[o.drink] ? o.drink : 'espresso';
    if (this._drinkShown !== drink) {
      this._art.innerHTML = machineSVG(drink, this._uid);
      this._refs = bindMachine(this._art, drink);
      this._drinkShown = drink;
    }
    this._applyMotion();
  }

  _isReduced() {
    const m = this._o.reducedMotion;
    if (m === 'always' || m === true) return true;
    if (m === 'never' || m === false) return false;
    return !!(this._mql && this._mql.matches);
  }

  /** Active ou désactive le mode mouvement réduit (aussi appelé si la préférence change). */
  _applyMotion() {
    if (!this._open) return;
    const reduced = this._isReduced();
    this._reduced = reduced;
    this._root.classList.toggle('lcl-rm', reduced);
    this._renderBeans(!reduced && this._fx.beans);
    if (reduced) {
      this._cancelRaf();
      if (!this._rmTimer) this._rmTimer = setInterval(() => this._kick(), 1000);
    } else {
      this._stopRmTimer();
    }
    this._kick();
  }

  _renderBeans(on) {
    if (!on) {
      this._beans.innerHTML = '';
      return;
    }
    if (this._beans.childElementCount) return;
    let html = '';
    for (let i = 0; i < 14; i++) {
      const left = ((i * 37 + 11) % 100).toFixed(0);
      const dur = (7 + ((i * 13) % 7)).toFixed(1);
      const delay = (-((i * 2.3) % 9)).toFixed(1);
      const scale = (0.7 + ((i * 7) % 6) / 10).toFixed(2);
      html += `<span class="lcl-bean" style="left:${left}%;animation-duration:${dur}s;animation-delay:${delay}s;scale:${scale}"></span>`;
    }
    this._beans.innerHTML = html;
  }

  _stopRmTimer() {
    if (this._rmTimer) clearInterval(this._rmTimer);
    this._rmTimer = 0;
  }

  /* ------------------------------------------------------------ messages */

  _list() {
    const o = this._o;
    if (Array.isArray(o.messages) && o.messages.length) return o.messages.map(String);
    if (o.humor) return HUMOR[resolveLocale(o.locale)];
    return [this._str('loading')];
  }

  _showMessage() {
    if (this._fixed != null) return this._setMsg(this._fixed);
    const list = this._list();
    this._setMsg(list[this._msgIndex % list.length]);
  }

  _setMsg(text) {
    this._msg.textContent = text;
  }

  _restartMsgTimer() {
    this._stopMsgTimer();
    if (this._fixed != null || this._list().length < 2) return;
    this._msgTimer = setInterval(() => {
      this._msgIndex++;
      this._showMessage();
    }, Math.max(500, this._o.messageInterval));
  }

  _stopMsgTimer() {
    if (this._msgTimer) clearInterval(this._msgTimer);
    this._msgTimer = 0;
  }

  _announce(text) {
    if (this._status) this._status.textContent = text;
  }

  /* ------------------------------------------------------------ animation */

  _targetLevel() {
    if (this._state === 'done') return 1;
    if (this._state === 'error') return this._level;
    if (this._mode === 'determinate') return this._progress / 100;
    const max = Math.max(0, Math.min(100, this._o.indeterminateMax)) / 100;
    const est = Math.max(1, this._o.estimatedDuration);
    return max * (1 - Math.exp((-3 * (Date.now() - this._t0)) / est));
  }

  /** Temps écoulé correspondant à un niveau, pour reprendre l'indéterminé sans saut. */
  _timeForLevel(level) {
    const max = Math.max(0.01, Math.min(100, this._o.indeterminateMax) / 100);
    const r = Math.min(0.999, level / max);
    return (-Math.log(1 - r) * Math.max(1, this._o.estimatedDuration)) / 3;
  }

  _kick() {
    if (!this._open) return;
    if (this._reduced) {
      this._level = this._targetLevel();
      this._render();
      return;
    }
    if (!this._raf && this._state !== 'error') {
      this._last = 0;
      this._raf = raf(this._tick);
    }
  }

  _tick(time) {
    this._raf = 0;
    if (!this._open || this._reduced) return;
    const dt = this._last ? Math.min(0.1, (time - this._last) / 1000) : 1 / 60;
    this._last = time;
    const target = this._targetLevel();
    this._level += (target - this._level) * (1 - Math.exp(-dt / SMOOTHING));
    if (Math.abs(target - this._level) < 0.0008) this._level = target;
    this._render();
    const max = Math.min(100, this._o.indeterminateMax) / 100;
    const growing = this._state === 'loading' && this._mode === 'indeterminate' && max - target > 0.0008;
    // La boucle s'arrête dès que le niveau est stable.
    if (this._level !== target || growing) this._raf = raf(this._tick);
  }

  _cancelRaf() {
    if (this._raf) caf(this._raf);
    this._raf = 0;
  }

  _render() {
    if (!this._open || !this._refs) return;
    const det = this._mode === 'determinate';
    const p = det ? this._progress : null;
    const screen = this._state === 'error' ? 'ERR' : det ? Math.round(p) + '%' : '···';
    renderMachine(this._refs, this._level, this._state !== 'error', screen);
    this._fill.style.width = (det ? p : this._level * 100).toFixed(1) + '%';
    this._bar.classList.toggle('lcl-indet', !det);
    if (det) {
      this._bar.setAttribute('aria-valuenow', String(Math.round(p)));
      this._bar.setAttribute('aria-valuetext', fmt(this._str('percent'), Math.round(p)));
      this._pct.textContent = fmt(this._str('percent'), Math.round(p));
    } else {
      this._bar.removeAttribute('aria-valuenow');
      this._bar.removeAttribute('aria-valuetext');
      this._pct.textContent = this._str('indeterminate');
    }
  }
}

/** Raccourci : `createCoffeeLoader(options)` = `new CoffeeLoader(options)`. */
export function createCoffeeLoader(options) {
  return new CoffeeLoader(options);
}

export default CoffeeLoader;