import type { ReactElement, ReactNode } from 'react';
import type { CoffeeLoader, CoffeeLoaderOptions, DrinkName } from './index';

export { CoffeeLoader };

export interface CoffeeLoaderProviderProps {
  options?: CoffeeLoaderOptions;
  children?: ReactNode;
}

export declare function CoffeeLoaderProvider(props: CoffeeLoaderProviderProps): ReactElement;

/** Loader partagé ; lève une erreur hors de <CoffeeLoaderProvider>. */
export declare function useCoffee(): CoffeeLoader;

/** Loader propre au composant, fermé au démontage. */
export declare function useCoffeeLoader(options?: CoffeeLoaderOptions): CoffeeLoader;

export interface CoffeeLoaderModalProps {
  open: boolean;
  /** 0..100, ou null pour la durée indéterminée */
  progress?: number | null;
  message?: string | null;
  drink?: DrinkName;
  /** true ou un message : passe en état d'erreur */
  error?: boolean | string;
  options?: CoffeeLoaderOptions;
  onCancel?: () => void;
  onClose?: () => void;
  onDone?: () => void;
}

export declare function CoffeeLoaderModal(props: CoffeeLoaderModalProps): null;