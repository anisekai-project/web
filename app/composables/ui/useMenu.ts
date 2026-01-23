export function useMenu() {
  const state = useState('menu:show-panel', () => false);

  return {
    open:   () => state.value = true,
    close:  () => state.value = false,
    toggle: () => state.value = !state.value,
    state
  };
}