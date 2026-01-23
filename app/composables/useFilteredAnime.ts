import type {Anime} from '~~/types/media';

/**
 * Logic for managing and filtering a local collection of Animes.
 * Framework-agnostic logic wrapped in a Vue-reactive interface.
 */
export function useFilteredAnime(initialAnimes: Anime[] = [], searchQuery: Ref<string>) {
  const allAnimes = ref<Anime[]>(initialAnimes);

  /**
   * Returns a filtered list of animes based on the search query.
   * Implementation of the Strategy pattern for future-proofing different filter types.
   */
  const filteredAnimes = computed(() => {
    const query = searchQuery.value.toLowerCase().trim();
    if (!query) return allAnimes.value;

    return allAnimes.value.filter(
      anime =>
        anime.title.toLowerCase().includes(query) ||
        anime.group.toLowerCase().includes(query)
    );
  });

  return {
    allAnimes,
    filteredAnimes,
    count: computed(() => filteredAnimes.value.length)
  };
}