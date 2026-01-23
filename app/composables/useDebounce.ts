import type {WatchSource} from 'vue';

export function useDebounce<T>(source: WatchSource<T>, callback: (value: T) => Promise<void> | void, timeout: number): {
  action: (value: T) => void,
  debounce: (value: T) => void
} {
  let timeoutId: number | null = null;

  async function action(value: T) {
    const res = callback(value);
    if (res) {
      await res;
    }

    timeoutId = null;
  }

  function cancel() {
    if (timeoutId != null) clearTimeout(timeoutId);
    timeoutId = null;
  }

  async function debounce(value: T) {
    cancel();
    timeoutId = window.setTimeout(() => action(value), timeout);
  }

  onUnmounted(() => cancel());

  watch(source, value => debounce(value));
  return {action, debounce};
}
