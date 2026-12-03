/**
 * Wrapper Vue 3 : litha-coffee-loader/vue
 * Vue est une dépendance optionnelle (peerDependency).
 */
import { defineComponent, inject, onBeforeUnmount, watch } from 'vue';
import { CoffeeLoader } from './index.js';

export const COFFEE_KEY = Symbol('litha-coffee-loader');

/** Plugin : app.use(CoffeePlugin, options) puis useCoffee() ou this.$coffee. */
export const CoffeePlugin = {
  install(app, options) {
    const loader = new CoffeeLoader(options);
    app.provide(COFFEE_KEY, loader);
    app.config.globalProperties.$coffee = loader;
    if (typeof app.onUnmount === 'function') app.onUnmount(() => loader.destroy());
  },
};

/** Récupère le loader installé par CoffeePlugin. */
export function useCoffee() {
  const loader = inject(COFFEE_KEY, null);
  if (!loader) throw new Error('useCoffee() nécessite app.use(CoffeePlugin).');
  return loader;
}

/** Composant déclaratif : <CoffeeLoaderModal :open :progress message drink @cancel @close @done /> */
export const CoffeeLoaderModal = defineComponent({
  name: 'CoffeeLoaderModal',
  props: {
    open: { type: Boolean, default: false },
    progress: { type: Number, default: null },
    message: { type: String, default: null },
    drink: { type: String, default: null },
    error: { type: [Boolean, String], default: false },
    options: { type: Object, default: null },
  },
  emits: ['cancel', 'close', 'done'],
  setup(props, { emit }) {
    const loader = new CoffeeLoader(props.options || undefined);
    loader.on('cancel', () => emit('cancel'));
    loader.on('close', () => emit('close'));
    loader.on('done', () => emit('done'));

    watch(() => props.options, (o) => o && loader.configure(o), { deep: true });
    watch(() => props.drink, (d) => d && loader.setDrink(d), { immediate: true });
    watch(
      () => props.open,
      (open) => {
        if (open) {
          loader.start();
          loader.setProgress(props.progress);
          if (props.message != null) loader.setMessage(props.message);
        } else if (loader.isOpen) loader.done();
      },
      { immediate: true },
    );
    watch(() => props.progress, (p) => props.open && loader.setProgress(p));
    watch(() => props.message, (m) => props.open && loader.setMessage(m));
    watch(
      () => props.error,
      (e) => props.open && e && loader.fail(typeof e === 'string' ? e : undefined),
    );
    onBeforeUnmount(() => loader.destroy());
    return () => null;
  },
});

export { CoffeeLoader };