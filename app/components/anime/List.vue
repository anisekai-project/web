<script setup lang="ts">
import {Anime} from '~~/types/media';

const props = defineProps<{ source: string, query: string }>();

const animes: Ref<Anime[]>         = ref([]);
const loading: Ref<boolean>        = ref(true);
const error: Ref<HttpError | null> = ref(null);

const displayable = computed(() => {
  if (props.query.length === 0) return animes.value;
  return animes.value.filter(anime => {
    const group  = anime.group.toLowerCase();
    const title  = anime.title.toLowerCase();
    const filter = props.query.toLowerCase();

    return group.includes(filter) || title.includes(filter);
  });
});

const client = useTypedClient(Anime);

onMounted(async () => {

  const response = await client<ResponseKind.Array>('GET', props.source);

  if (response.isSuccessful) {
    animes.value = response.body || [];
  } else {
    error.value = response.error;
  }
  loading.value = false;
});
</script>

<template>
  <div ref="scroll" class="collection">

    <div v-if="!loading && !error" class="items">
      <p class="notice">Les animes d'une même licence sont affichés dans l'ordre recommandé de visionnage.</p>
      <AnimeCard v-for="anime in displayable" :key="anime.id" :anime="anime"/>
    </div>

    <div v-if="loading" class="waiting">
      <Icon name="svg-spinners:180-ring-with-bg"/>
      <span>Chargement des animes...</span>
    </div>

    <div v-if="!loading && !error && displayable.length == 0" class="no-result">
      <Icon name="mdi:magnify-close"/>
      <span>Aucun résultat</span>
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

  .waiting, .no-result {
    display:        flex;
    flex-direction: column;
    align-items:    center;
    padding:        2em;
    gap:            8px;

    .iconify {
      font-size: 2em;
    }
  }

  .no-result span {
    font-style: italic;
  }

  .items {
    display:        flex;
    flex-direction: column;
    gap:            8px;
  }
}

</style>
