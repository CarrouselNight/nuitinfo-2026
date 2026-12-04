export type DrinkName = 'espresso' | 'long' | 'cappuccino' | 'latte';
export type Locale = 'fr' | 'en';
export type LoaderState = 'idle' | 'loading' | 'done' | 'error';
export type ReducedMotion = 'auto' | 'always' | 'never';

export interface CoffeeColors {
  /** Corps de la machine (--lcl-machine) */
  machine?: string;
  /** Accent ambre : logo, barre, LED (--lcl-accent) */
  accent?: string;
  /** Fond de la fenêtre et de l'écran (--lcl-bg) */
  background?: string;
  /** Texte (--lcl-text) */
  text?: string;
  /** Café (--lcl-coffee) */
  coffee?: string;
  /** Lait (--lcl-milk) */
  milk?: string;
  /** Mousse (--lcl-foam) */
  foam?: string;
  /** Tasse (--lcl-cup) */
  cup?: string;
  /** Piste de la barre (--lcl-track) */
  track?: string;
  /** Grains qui tombent (--lcl-beans) */
  beans?: string;
  /** Voile derrière la fenêtre (--lcl-overlay) */
  overlay?: string;
  /** Couleur d'erreur (--lcl-error) */
  error?: string;
}

export interface CoffeeEffects {
  steam?: boolean;
  ripple?: boolean;
  beans?: boolean;
}

export interface CoffeeStrings {
  title?: string;
  loading?: string;
  opened?: string;
  /** Modèle d'annonce des paliers, `{n}` = 25, 50 ou 75 */
  progress?: string;
  /** Modèle du pourcentage affiché, `{n}` = valeur */
  percent?: string;
  indeterminate?: string;
  done?: string;
  error?: string;
  progressLabel?: string;
  soundOn?: string;
  soundOff?: string;
  close?: string;
}

export interface CoffeeLoaderOptions {
  drink?: DrinkName;
  locale?: Locale | string;
  /** Message fixe (désactive la rotation) */
  message?: string | null;
  /** Liste de messages en rotation */
  messages?: string[] | null;
  /** Messages humoristiques intégrés si `messages` est vide (défaut true) */
  humor?: boolean;
  /** Intervalle de rotation en ms (défaut 2800) */
  messageInterval?: number;
  strings?: CoffeeStrings | null;
  colors?: CoffeeColors | null;
  effects?: CoffeeEffects | null;
  /** Son activé au départ (défaut false) */
  sound?: boolean;
  /** Bouton son dans la modale (défaut true) */
  soundToggle?: boolean;
  /** Volume 0..1 (défaut 0.4) */
  volume?: number;
  showProgress?: boolean;
  showPercent?: boolean;
  /** Durée estimée en ms pour la courbe indéterminée (défaut 8000) */
  estimatedDuration?: number;
  /** Plafond du mode indéterminé en % (défaut 90) */
  indeterminateMax?: number;
  /** Échap et clic sur le fond ferment (événement `cancel`) (défaut false) */
  dismissible?: boolean;
  /** Fermeture automatique après done()/fail() (défaut true) */
  autoClose?: boolean;
  /** Délai avant fermeture après done(), ms (défaut 1200) */
  doneDelay?: number;
  /** Délai avant fermeture après fail(), ms (défaut 2200) */
  errorDelay?: number;
  /** Élément ou sélecteur où insérer le loader (défaut document.body) */
  container?: Element | string | null;
  zIndex?: number;
  reducedMotion?: ReducedMotion;
}

export interface CoffeeEvents {
  open: () => void;
  progress: (value: number) => void;
  done: (message: string) => void;
  error: (message: string) => void;
  cancel: () => void;
  close: () => void;
}

export interface FetchError extends Error {
  response: Response;
}

export declare class CoffeeLoader {
  constructor(options?: CoffeeLoaderOptions);
  options: CoffeeLoaderOptions;
  readonly isOpen: boolean;
  /** Progression réelle 0..100, `null` en durée indéterminée ou fermé */
  readonly progress: number | null;
  readonly state: LoaderState;
  /** Ouvre en durée indéterminée. Sans effet si déjà en chargement. */
  start(options?: CoffeeLoaderOptions): this;
  /** Progression réelle 0..100 (bornée, NaN ignoré). `null` repasse en indéterminé. */
  setProgress(value: number | null): this;
  done(message?: string): Promise<void>;
  fail(message?: string): Promise<void>;
  stop(): this;
  destroy(): void;
  configure(options: CoffeeLoaderOptions): this;
  setDrink(name: DrinkName): this;
  setMessage(text: string | null): this;
  wrap<T>(task: Promise<T> | ((loader: CoffeeLoader) => T | Promise<T>)): Promise<T>;
  begin(): this;
  end(ok?: boolean): Promise<void>;
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
  on<K extends keyof CoffeeEvents>(event: K, fn: CoffeeEvents[K]): () => void;
  off<K extends keyof CoffeeEvents>(event: K, fn: CoffeeEvents[K]): this;
}

export declare function createCoffeeLoader(options?: CoffeeLoaderOptions): CoffeeLoader;
export declare const DRINK_NAMES: DrinkName[];
export declare const DRINKS: Record<DrinkName, unknown>;
export declare const STRINGS: Record<Locale, Required<CoffeeStrings>>;
export declare const HUMOR: Record<Locale, string[]>;
export declare const DEFAULT_COLORS: Required<CoffeeColors>;
export declare const DEFAULTS: Required<CoffeeLoaderOptions>;
export default CoffeeLoader;