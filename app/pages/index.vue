<script setup lang="ts">

import {useInfiniteScroll} from '@vueuse/core';
import type * as Anisekai  from '~~/types/anisekai';

const animes: Ref<Anisekai.Entities.Anime[]>           = ref([]);
const memory: Ref<Anisekai.Entities.Anime[]>           = ref([]);
const loading: Ref<boolean>                            = ref(true);
const error: Ref<Anisekai.Entities.SpringError | null> = ref(null);

const {api} = useAnisekai();

onMounted(async () => {

  const response = await api.get<Anisekai.Entities.Anime[]>('/api/v3/animes/watchable');

  if (response.isSuccessful) {
    memory.value = response.data;
  } else {
    error.value = response.error;
  }
  loadMoreItems();
  loading.value = false;
});

function loadMoreItems() {
  const items: Anisekai.Entities.Anime[] = memory.value.splice(0, 20);
  animes.value.push(...items);
}

const container = useTemplateRef<HTMLDivElement>('scroll');

useInfiniteScroll(container, () => loadMoreItems(), {
  distance:    10,
  canLoadMore: () => {
    return memory.value.length > 0;
  }
});


definePageMeta({
                 middleware: 'auth'
               });
</script>

<template>
  <div ref="scroll" class="collection">
    <h1>Collection</h1>

    <div v-if="!loading && !error" class="items">
      <p class="notice">Les animes d'une même licence sont affichés dans l'ordre recommandé de visionnage.</p>
      <AnimeCard v-for="anime in animes" :key="anime.id" :anime="anime"/>
    </div>

    <div v-if="loading || memory?.length > 0" class="waiting">
      <Icon name="svg-spinners:180-ring-with-bg"/>
      <span>Chargement des animes...</span>
    </div>

    <div v-if="error" class="waiting">
      <Icon name="material-symbols:error-outline-rounded"/>
      <span>Une erreur est survenue</span>
      <pre>{{ error }}</pre>
    </div>
  </div>
</template>

<style lang="scss">

.collection {
  max-height: 100%;
  overflow-y: auto;

  .waiting {
    display:        flex;
    flex-direction: column;
    align-items:    center;
    padding:        2em;
    gap:            8px;

    .iconify {
      font-size: 2em;
    }
  }

  .items {
    display:        flex;
    flex-direction: column;
    gap:            8px;
  }
}

</style>
