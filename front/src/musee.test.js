import { describe, it, expect, afterEach, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const MOCK_MUSEUM = {
  rooms: [
    { slug: 'espace', name: 'Salle Espace', intro: 'Exploration spatiale' },
    { slug: 'climat', name: 'Salle Climat', intro: 'Transition écologique' },
  ],
  works: [
    { id: 1, room: 'espace', year: 2035, title: 'Base lunaire', description: 'Habitat durable' },
    { id: 2, room: 'espace', year: 2028, title: 'Voile solaire', description: 'Propulsion propre' },
  ],
};

let root;
let container;

async function mountApp(path = '/') {
  window.history.pushState({}, '', path);
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root.render(React.createElement(App));
  });
}

afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  vi.unstubAllGlobals();
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('Site principal — Musée des Innovations', () => {
  it('affiche l’en-tête, le pied de page et les salles disponibles sur l’accueil', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve({ json: () => Promise.resolve(MOCK_MUSEUM) })),
    );

    await mountApp('/');

    expect(container.querySelector('.header-title').textContent).toBe('Musée des Innovations');
    expect(container.querySelector('.header-dates').textContent).toBe('2006 — 2046');
    expect(container.querySelector('img.logo')).not.toBeNull();
    expect(container.querySelector('footer').textContent).toContain('Nuit de l\'Info 2026');

    const options = container.querySelectorAll('#salle option');
    expect(options).toHaveLength(3);
    expect(options[1].textContent).toBe('Salle Espace');
  });

  it('affiche le cartel, anime la porte en 3 étapes puis affiche les œuvres triées de la salle', async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve({ json: () => Promise.resolve(MOCK_MUSEUM) })),
    );

    await mountApp('/');

    act(() => {
      const select = container.querySelector('#salle');
      select.value = 'espace';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(container.querySelector('.cartel h3').textContent).toBe('Salle Espace');
    expect(container.querySelector('.cartel p').textContent).toBe('Exploration spatiale');

    const porte = container.querySelector('.porte');
    act(() => {
      porte.click();
    });
    expect(porte.disabled).toBe(true);
    expect(porte.className).toContain('etape-1');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });
    expect(porte.className).toContain('etape-2');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(800);
    });
    expect(porte.className).toContain('etape-3');
    expect(container.querySelector('.eblouissement')).not.toBeNull();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1100);
    });
    expect(container.querySelector('.salle-page').textContent).toContain('Ouverture de la salle');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500);
    });
    expect(container.querySelector('.salle-page h1').textContent).toBe('Salle Espace');

    const items = container.querySelectorAll('.salle-page li');
    expect(items).toHaveLength(2);
    expect(items[0].textContent).toContain('2028');
    expect(items[0].textContent).toContain('Voile solaire');
    expect(items[1].textContent).toContain('2035');

    await act(async () => {
      container.querySelector('.salle-page a').click();
    });
    expect(container.querySelector('#salle')).not.toBeNull();
  });

  it('gère une salle inconnue et les erreurs réseau de l’API', async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve({ json: () => Promise.resolve(MOCK_MUSEUM) })),
    );

    await mountApp('/salle/inexistante');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500);
    });
    expect(container.querySelector('.salle-page h1').textContent).toBe('Salle inconnue');

    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))));
    await mountApp('/');
    expect(container.querySelector('[role="alert"]').textContent).toContain('indisponibles');

    await mountApp('/salle/espace');
    expect(container.querySelector('[role="alert"]').textContent).toContain('fermée');
  });
});