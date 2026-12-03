/**
 * Feuille de style injectée dans le Shadow DOM.
 * Les couleurs sont des variables --lcl-* posées sur l'hôte : on peut les surcharger
 * depuis le CSS du site (`litha-coffee-loader { --lcl-accent: #c47a2c; }`) ou via l'option `colors`.
 */
export const DEFAULT_COLORS = {
  machine: '#5a3420',
  accent: '#f0a23b',
  background: '#1c120a',
  text: '#fff7ec',
  coffee: '#4b2614',
  milk: '#efe1cc',
  foam: '#fffaf1',
  cup: '#f3ebdf',
  track: '#3b2a1c',
  beans: '#7a4a2a',
  overlay: 'rgba(12,8,5,.74)',
  error: '#ff8a7a',
};

/** Nom de la variable CSS associée à chaque clé de couleur. */
export const COLOR_VARS = {
  machine: 'machine',
  accent: 'accent',
  background: 'bg',
  text: 'text',
  coffee: 'coffee',
  milk: 'milk',
  foam: 'foam',
  cup: 'cup',
  track: 'track',
  beans: 'beans',
  overlay: 'overlay',
  error: 'error',
};

const defaults = Object.keys(DEFAULT_COLORS)
  .map((k) => `--lcl-${COLOR_VARS[k]}:${DEFAULT_COLORS[k]};`)
  .join('');

export const STYLES = `:host{${defaults}all:initial;position:fixed;inset:0;display:block;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
*,*::before,*::after{box-sizing:border-box}
.lcl-overlay{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;background:var(--lcl-overlay);overflow:hidden;animation:lcl-fade .25s ease-out}
.lcl-beans{position:absolute;inset:0;pointer-events:none}
.lcl-bean{position:absolute;top:-40px;width:14px;height:20px;border-radius:50%;background:var(--lcl-beans);opacity:.55;animation:lcl-fall linear infinite}
.lcl-bean::after{content:"";position:absolute;left:6px;top:3px;width:2px;height:14px;border-radius:2px;background:rgba(0,0,0,.45);transform:rotate(12deg)}
.lcl-dialog{position:relative;width:min(100%,380px);max-height:calc(100vh - 32px);overflow:auto;padding:20px 20px 18px;border-radius:20px;background:var(--lcl-bg);color:var(--lcl-text);box-shadow:0 24px 60px rgba(0,0,0,.45);text-align:center;outline:none;animation:lcl-pop .3s cubic-bezier(.2,.9,.3,1.2)}
.lcl-dialog:focus-visible{outline:3px solid var(--lcl-accent);outline-offset:3px}
.lcl-sr{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.lcl-art{display:block;width:100%;max-width:280px;margin:0 auto}
.lcl-svg{display:block;width:100%;height:auto;max-height:46vh}
.lcl-msg{margin:10px 0 12px;min-height:2.6em;font-size:15px;line-height:1.3;font-weight:500}
.lcl-bar{position:relative;height:10px;border-radius:999px;background:var(--lcl-track);overflow:hidden}
.lcl-fill{height:100%;width:0;border-radius:inherit;background:var(--lcl-accent);transition:width .3s ease-out}
.lcl-indet .lcl-fill{background-image:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);background-size:60px 100%;background-repeat:no-repeat;animation:lcl-shine 1.4s linear infinite;background-color:var(--lcl-accent)}
.lcl-pct{margin:8px 0 0;font-size:14px;font-variant-numeric:tabular-nums;opacity:.9}
.lcl-error .lcl-fill{background:var(--lcl-error)}
.lcl-error .lcl-msg{color:var(--lcl-error)}
.lcl-btn{position:absolute;top:8px;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;padding:0;border:0;border-radius:12px;background:transparent;color:var(--lcl-text);cursor:pointer;opacity:.85}
.lcl-btn:hover{opacity:1;background:rgba(255,255,255,.08)}
.lcl-btn:focus-visible{outline:3px solid var(--lcl-accent);outline-offset:1px;opacity:1}
.lcl-btn svg{width:22px;height:22px;pointer-events:none}
.lcl-sound{left:8px}.lcl-close{right:8px}
.lcl-sound[aria-pressed="false"] .lcl-on,.lcl-sound[aria-pressed="true"] .lcl-off{display:none}
.lcl-led{fill:var(--lcl-accent);animation:lcl-blink 1.1s steps(2,jump-none) infinite}
.lcl-done .lcl-led{animation:none}
.lcl-error .lcl-led{fill:var(--lcl-error)}
.lcl-sheen{animation:lcl-flow .5s linear infinite}
.lcl-ripple{transform-box:fill-box;transform-origin:center;animation:lcl-ripple 1s ease-out infinite}
.lcl-steam path{animation:lcl-steam 2.6s ease-in-out infinite;opacity:0}
.lcl-steam path+path{animation-delay:1.3s}
.lcl-no-steam .lcl-steam,.lcl-no-ripple .lcl-ripple{display:none!important}
.lcl-rm,.lcl-rm *,.lcl-rm *::after{animation:none!important;transition:none!important}
.lcl-rm .lcl-steam path{opacity:.5}
@keyframes lcl-fade{from{opacity:0}}
@keyframes lcl-pop{from{opacity:0;transform:translateY(12px) scale(.96)}}
@keyframes lcl-fall{to{transform:translateY(calc(100vh + 80px)) rotate(360deg)}}
@keyframes lcl-blink{50%{opacity:.25}}
@keyframes lcl-flow{to{stroke-dashoffset:-15}}
@keyframes lcl-ripple{from{transform:scale(.4);opacity:.9}to{transform:scale(1.7);opacity:0}}
@keyframes lcl-steam{0%{opacity:0;transform:translateY(4px)}40%{opacity:.7}100%{opacity:0;transform:translateY(-10px)}}
@keyframes lcl-shine{from{background-position:-60px 0}to{background-position:calc(100% + 60px) 0}}
@media (max-width:360px){.lcl-dialog{padding:16px 12px 14px}.lcl-msg{font-size:14px}}
@media (forced-colors:active){.lcl-dialog{border:2px solid CanvasText}.lcl-bar{border:1px solid CanvasText}.lcl-fill{forced-color-adjust:none;background:Highlight}.lcl-btn:focus-visible,.lcl-dialog:focus-visible{outline-color:Highlight}}`;