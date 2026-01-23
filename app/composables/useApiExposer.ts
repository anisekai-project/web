import {useStorage} from '@vueuse/core';

// Extend the Window interface for TypeScript support
declare global {
  interface Window {
    anisekai?: Record<string, any>;
  }
}

export function useApiExposer(module: string) {
  const shouldExpose = useStorage<boolean>('anisekai-expose-api-enabled', false);

  let _value: object | null = null;

  watch(shouldExpose, enabled => {
    if (enabled && _value) {
      publish(_value);
    } else {
      unpublish();
    }
  }, {immediate: true});

  function publish(value: object) {
    _value = value;

    if (!import.meta.client) return;
    if (!shouldExpose.value) return;
    window.anisekai         = window.anisekai || {};
    window.anisekai[module] = value;
  }

  function unpublish() {
    if (!import.meta.client) return;
    if (!window.anisekai) return;
    delete window.anisekai[module];

    if (Object.keys(window.anisekai).length === 0) {
      delete window.anisekai;
    }
  }

  return {publish, unpublish};
}