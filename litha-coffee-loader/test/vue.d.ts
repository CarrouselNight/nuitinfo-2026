import type { App, DefineComponent, InjectionKey } from 'vue';
import type { CoffeeLoader, CoffeeLoaderOptions } from './index';

export { CoffeeLoader };

export declare const COFFEE_KEY: InjectionKey<CoffeeLoader>;

export declare const CoffeePlugin: {
  install(app: App, options?: CoffeeLoaderOptions): void;
};

/** Loader installé par CoffeePlugin ; lève une erreur sinon. */
export declare function useCoffee(): CoffeeLoader;

export declare const CoffeeLoaderModal: DefineComponent<{
  open?: boolean;
  progress?: number | null;
  message?: string | null;
  drink?: string | null;
  error?: boolean | string;
  options?: CoffeeLoaderOptions | null;
}>;

declare module 'vue' {
  interface ComponentCustomProperties {
    $coffee: CoffeeLoader;
  }
}