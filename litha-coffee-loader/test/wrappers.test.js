import { describe, it, expect, afterEach, vi } from 'vitest';
import React, { Component, StrictMode, act } from 'react';
import { createRoot } from 'react-dom/client';
import { createApp, defineComponent, h, nextTick, ref } from 'vue';
import {
  CoffeeLoaderProvider,
  useCoffee,
  useCoffeeLoader,
  CoffeeLoaderModal,
} from '../src/react.js';
import {
  CoffeePlugin,
  useCoffee as useVueCoffee,
  CoffeeLoaderModal as VueModal,
} from '../src/vue.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const opts = { reducedMotion: 'always' };
const loaderHost = () => document.querySelector('litha-coffee-loader');

let root;
let container;
function render(el) {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root.render(el));
}

afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  document.body.innerHTML = '';
});

class Boundary extends Component {
  constructor(p) {
    super(p);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    return this.state.error ? React.createElement('p', { id: 'err' }, this.state.error.message) : this.props.children;
  }
}

describe('wrapper React', () => {
  it('useCoffee() donne accès au loader du provider', () => {
    let loader;
    function App() {
      loader = useCoffee();
      return null;
    }
    render(React.createElement(CoffeeLoaderProvider, { options: opts }, React.createElement(App)));
    act(() => loader.start());
    expect(loaderHost()).not.toBeNull();
    act(() => loader.setProgress(40));
    expect(loader.progress).toBe(40);
  });

  it('useCoffee() hors provider lève une erreur (capturée par un Error Boundary)', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function Bad() {
      useCoffee();
      return null;
    }
    render(React.createElement(Boundary, null, React.createElement(Bad)));
    expect(container.querySelector('#err').textContent).toMatch(/CoffeeLoaderProvider/);
    spy.mockRestore();
  });

  it('le provider ferme le loader au démontage', () => {
    let loader;
    function App() {
      loader = useCoffee();
      return null;
    }
    render(React.createElement(CoffeeLoaderProvider, { options: opts }, React.createElement(App)));
    act(() => loader.start());
    act(() => root.unmount());
    root = null;
    expect(loader.isOpen).toBe(false);
    expect(loaderHost()).toBeNull();
  });

  it('useCoffeeLoader() crée un loader local', () => {
    let loader;
    function App() {
      loader = useCoffeeLoader({ ...opts, drink: 'latte' });
      return null;
    }
    render(React.createElement(App));
    act(() => loader.start());
    expect(loaderHost().shadowRoot.querySelectorAll('.lcl-layer')).toHaveLength(3);
  });

  it('<CoffeeLoaderModal> s\'ouvre, suit la progression et se termine (StrictMode)', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const el = (open, progress) =>
      React.createElement(
        StrictMode,
        null,
        React.createElement(CoffeeLoaderModal, { open, progress, options: opts, drink: 'cappuccino', onClose }),
      );
    render(el(true, 30));
    const bar = () => loaderHost().shadowRoot.querySelector('[role="progressbar"]');
    expect(bar().getAttribute('aria-valuenow')).toBe('30');
    act(() => root.render(el(true, 80)));
    expect(bar().getAttribute('aria-valuenow')).toBe('80');
    act(() => root.render(el(false, 80)));
    expect(bar().getAttribute('aria-valuenow')).toBe('100');
    act(() => vi.advanceTimersByTime(2000));
    expect(loaderHost()).toBeNull();
    expect(onClose).toHaveBeenCalled();
    vi.useRealTimers();
  });
});

describe('wrapper Vue 3', () => {
  it('CoffeePlugin fournit le loader à useCoffee() et $coffee', () => {
    let fromInject;
    let fromThis;
    const App = defineComponent({
      setup() {
        fromInject = useVueCoffee();
        return () => h('div');
      },
      mounted() {
        fromThis = this.$coffee;
      },
    });
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp(App).use(CoffeePlugin, opts);
    app.mount(el);
    expect(fromInject).toBe(fromThis);
    fromInject.start();
    expect(loaderHost()).not.toBeNull();
    app.unmount();
    expect(loaderHost()).toBeNull();
  });

  it('useCoffee() sans plugin lève une erreur', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    let error;
    const App = defineComponent({
      setup() {
        try {
          useVueCoffee();
        } catch (e) {
          error = e;
        }
        return () => null;
      },
    });
    createApp(App).mount(document.createElement('div'));
    expect(error.message).toMatch(/CoffeePlugin/);
    spy.mockRestore();
  });

  it('<CoffeeLoaderModal> Vue réagit à open et progress', async () => {
    const open = ref(true);
    const progress = ref(20);
    const App = defineComponent({
      setup: () => () => h(VueModal, { open: open.value, progress: progress.value, options: opts }),
    });
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp(App);
    app.mount(el);
    const bar = () => loaderHost().shadowRoot.querySelector('[role="progressbar"]');
    expect(bar().getAttribute('aria-valuenow')).toBe('20');
    progress.value = 65;
    await nextTick();
    expect(bar().getAttribute('aria-valuenow')).toBe('65');
    open.value = false;
    await nextTick();
    expect(bar().getAttribute('aria-valuenow')).toBe('100');
    app.unmount();
    expect(loaderHost()).toBeNull();
  });
});