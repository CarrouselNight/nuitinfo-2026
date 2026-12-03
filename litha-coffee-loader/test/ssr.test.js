// @vitest-environment node
import { describe, it, expect } from 'vitest';

describe('SSR', () => {
  it('s\'importe et s\'instancie sans document (Next.js, Nuxt…)', async () => {
    expect(typeof document).toBe('undefined');
    const { CoffeeLoader } = await import('../src/index.js');
    const l = new CoffeeLoader();
    expect(l.start()).toBe(l);
    expect(l.isOpen).toBe(false);
    l.setProgress(50);
    await l.done();
    l.destroy();
  });

  it('les wrappers React et Vue s\'importent côté serveur', async () => {
    await expect(import('../src/react.js')).resolves.toHaveProperty('useCoffee');
    await expect(import('../src/vue.js')).resolves.toHaveProperty('CoffeePlugin');
  });
});