<script setup lang="ts">
import {useInfiniteScroll} from '@vueuse/core';
import {Anime}             from '~~/types/anisekai/entities';

const props = defineProps<{ source: string }>();

const animes: Ref<Anime[]>         = ref([]);
const memory: Ref<Anime[]>         = ref([]);
const loading: Ref<boolean>        = ref(true);
const error: Ref<HttpError | null> = ref(null);

const client = useTypedClient(Anime);

onMounted(async () => {

  const response = await client<ResponseKind.Array>('GET', props.source);

  if (response.isSuccessful) {
    memory.value = response.body || [];
  } else {
    error.value = response.error;
  }
  loadMoreItems();
  loading.value = false;
});

function loadMoreItems() {
  const items: Anime[] = memory.value.splice(0, 20);
  animes.value.push(...items);
}

const container = useTemplateRef<HTMLDivElement>('scroll');

useInfiniteScroll(container, () => loadMoreItems(), {
  distance:    10,
  canLoadMore: () => {
    return memory.value.length > 0;
  }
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
