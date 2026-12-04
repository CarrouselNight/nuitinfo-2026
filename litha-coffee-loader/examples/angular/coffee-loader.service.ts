/**
 * Intégration Angular de litha-coffee-loader.
 *
 * - CoffeeLoaderService : un loader unique pour l'application, exécuté hors de NgZone
 *   pour que les animations (requestAnimationFrame, minuteries) ne déclenchent pas
 *   de détection de changements à chaque image.
 * - coffeeInterceptor : affiche le loader pendant les requêtes HTTP (compteur begin/end),
 *   avec la progression réelle des téléchargements quand `reportProgress: true`.
 *
 * Installation (app.config.ts) :
 *   provideHttpClient(withInterceptors([coffeeInterceptor]))
 *
 * Pour qu'une requête n'affiche pas le loader :
 *   http.get(url, { context: new HttpContext().set(SKIP_COFFEE, true) })
 */
import { Injectable, NgZone, OnDestroy, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  HttpContextToken,
  HttpEventType,
  HttpInterceptorFn,
} from '@angular/common/http';
import { finalize, tap } from 'rxjs';
import { CoffeeLoader, type CoffeeLoaderOptions } from '@cdevau01/litha-coffee-loader';

export const SKIP_COFFEE = new HttpContextToken<boolean>(() => false);

@Injectable({ providedIn: 'root' })
export class CoffeeLoaderService implements OnDestroy {
  private zone = inject(NgZone);
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  private loader: CoffeeLoader | null = null;

  constructor() {
    if (this.browser) {
      this.loader = this.zone.runOutsideAngular(
        () => new CoffeeLoader({ drink: 'cappuccino', locale: 'fr' }),
      );
    }
  }

  private run<T>(fn: (l: CoffeeLoader) => T): T | undefined {
    const l = this.loader;
    return l ? this.zone.runOutsideAngular(() => fn(l)) : undefined;
  }

  configure(options: CoffeeLoaderOptions) { this.run((l) => l.configure(options)); }
  start(options?: CoffeeLoaderOptions) { this.run((l) => l.start(options)); }
  setProgress(value: number | null) { this.run((l) => l.setProgress(value)); }
  setMessage(text: string | null) { this.run((l) => l.setMessage(text)); }
  done(message?: string) { return this.run((l) => l.done(message)) ?? Promise.resolve(); }
  fail(message?: string) { return this.run((l) => l.fail(message)) ?? Promise.resolve(); }
  stop() { this.run((l) => l.stop()); }
  begin() { this.run((l) => l.begin()); }
  end(ok = true) { return this.run((l) => l.end(ok)) ?? Promise.resolve(); }

  /** Les callbacks d'événements reviennent dans la zone Angular pour mettre à jour la vue. */
  on(event: 'open' | 'progress' | 'done' | 'error' | 'cancel' | 'close', fn: (detail?: unknown) => void) {
    return this.run((l) => l.on(event as any, (d: unknown) => this.zone.run(() => fn(d)))) ?? (() => {});
  }

  ngOnDestroy() {
    this.loader?.destroy();
  }
}

export const coffeeInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.context.get(SKIP_COFFEE)) return next(req);
  const coffee = inject(CoffeeLoaderService);
  let ok = true;
  coffee.begin();
  return next(req).pipe(
    tap({
      next: (event) => {
        if (event.type === HttpEventType.DownloadProgress && event.total) {
          coffee.setProgress((event.loaded / event.total) * 100);
        }
      },
      error: () => (ok = false),
    }),
    finalize(() => coffee.end(ok)),
  );
};