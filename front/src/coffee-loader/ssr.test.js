// @vitest-environment node
import { describe, it, expect } from 'vitest';

describe('SSR', () => {
  it('s\'importe et s\'instancie sans document (Next.js, Nuxt…)', async () => {
    expect(typeof document).toBe('undefined');
    const { CoffeeLoader } = await import('./index.js');
    const l = new CoffeeLoader();
    expect(l.start()).toBe(l);
    expect(l.isOpen).toBe(false);
  });

  it('le wrapper React s\'importe côté serveur', async () => {
    await expect(import('./react.js')).resolves.toHaveProperty('useCoffee');
  });
});