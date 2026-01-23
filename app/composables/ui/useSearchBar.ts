export function useSearchBar() {
  const logger = useAnisekaiLogger('search-bar');
  const route  = useRoute();
  const state  = useState('search:query-value', () => '');
  const query  = ref('');

  useDebounce(state, value => {
    if (value === query.value) return;
    logger.log(`Searching with value "${value}"`);
    query.value = value;
  }, 333);

  const shouldBeVisible = computed(() => !!route.meta.hasSearch);
  const clear           = () => {
    query.value = '';
    state.value = '';
  };

  watch(() => route.path, () => {
    logger.log('Clearing search due to navigation');
    clear();
  });

  return {query, state, clear, shouldBeVisible};
}