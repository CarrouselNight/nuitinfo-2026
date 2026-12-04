import { describe, it, expect } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import {
  formaterScore,
  calculerPourcentage,
  validerPseudo,
  trierClassement,
  calculerRang,
  formaterDuree,
} from './utils.js';

describe('App', () => {
  it('rend le titre principal et ouvre le loader au clic', () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const rendu = App();
    expect(rendu.type).toBe('main');

    const div = document.createElement('div');
    document.body.appendChild(div);
    const root = createRoot(div);
    act(() => root.render(rendu));
    const btn = div.querySelector('button');
    expect(btn.textContent).toContain('Lancer le loader café');
    act(() => btn.click());
    expect(document.querySelector('litha-coffee-loader')).not.toBeNull();
    act(() => root.unmount());
    div.remove();
  });
});

describe('utils', () => {
  it('formate le score selon la valeur', () => {
    expect(formaterScore('abc')).toBe('0 pt');
    expect(formaterScore(-5)).toBe('0 pt');
    expect(formaterScore(1)).toBe('1 pt');
    expect(formaterScore(42)).toBe('42 pts');
  });

  it('calcule un pourcentage borne entre 0 et 100', () => {
    expect(calculerPourcentage(5, 0)).toBe(0);
    expect(calculerPourcentage(-2, 10)).toBe(0);
    expect(calculerPourcentage(3, 4)).toBe(75);
    expect(calculerPourcentage(15, 10)).toBe(100);
  });

  it('valide le format du pseudo', () => {
    expect(validerPseudo(123)).toBe(false);
    expect(validerPseudo('ab')).toBe(false);
    expect(validerPseudo('a'.repeat(25))).toBe(false);
    expect(validerPseudo('Carrousel2')).toBe(true);
  });

  it('trie le classement par score decroissant', () => {
    expect(trierClassement(null)).toEqual([]);
    const res = trierClassement([{ score: 10 }, { score: 50 }]);
    expect(res[0].score).toBe(50);
  });

  it('attribue le bon rang selon le score', () => {
    expect(calculerRang(1200)).toBe('Or');
    expect(calculerRang(600)).toBe('Argent');
    expect(calculerRang(150)).toBe('Bronze');
    expect(calculerRang(20)).toBe('Débutant');
  });

  it('formate une duree en mm:ss', () => {
    expect(formaterDuree(-1)).toBe('00:00');
    expect(formaterDuree(75)).toBe('01:15');
  });
});