<script setup lang="ts">
import type {RouteLocationNormalized} from '#vue-router';
import {EpisodeDescriptor} from '~~/types/media';

const route  = useRoute();
const router = useRouter();
const client = useTypedClient(EpisodeDescriptor);
const config = useRuntimeConfig();

const routeValidator = (route: RouteLocationNormalized): boolean => {
  return route.params.episode !== null && !isNaN(Number(route.params.episode));
};

const retrieveEpisodeDescriptor: () => Promise<EpisodeDescriptor | null> = async () => {
  const response = await client<ResponseKind.Object>('GET', `/api/v3/episodes/${route.params.episode}/descriptor`);

  if (response.isSuccessful) {
    return response.body;
  }

  console.error(response);
  await router.push('/');
  return null;
};

const descriptor: Ref<EpisodeDescriptor | null> = ref(null);

const mpd = computed(() => {
  if (descriptor.value) {
    return `${config.public.apiUrl}${descriptor.value?.mpd}`;
  }
  return null;
});

const download = computed(() => {
  if (descriptor.value && descriptor.value.download) {
    return `${config.public.apiUrl}${descriptor.value?.download}`;
  }
  return null;
});

const tracks  = computed(() => descriptor.value?.tracks || []);
const title   = computed(() => descriptor.value?.anime);
const episode = computed(() => descriptor.value?.number);

function startDownload() {
  if (!download.value) return;
  window.location.href = download.value;
}

onMounted(async () => {
  descriptor.value = await retrieveEpisodeDescriptor();

  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata(
        {
          title: title.value ? `Anime (${title.value})` : 'Anime (unknown id)',
          artist: `Épisode ${episode.value}`,
          album:  'Anisekai'
        });
  }
});


definePageMeta({validate: routeValidator, layout: 'logged'});
</script>

<template>
  <div class="page">
    <Player :source="mpd" :tracks="tracks">
      <template #area-top-left="{active}">
        <section ref="videoMeta" class="video-meta" :class="{active}">
          <span class="anime">{{ title }}</span>
          <span class="episode">Épisode {{ episode }}</span>
        </section>
      </template>
      <template #buttons>
        <IconButton
            v-if="download"
            icon="mdi:download"
            @click="startDownload"
            title="Télécharger"
        />
      </template>
    </Player>
  </div>

</template>

<style lang="scss" scoped>
.page {
  flex-grow: 1;
}

.video-meta {
  display:        flex;
  flex-direction: column;
  text-shadow:    0 0 4px #000000, 0 0 2px #000000;
  color:          var(--scheme-bright-white);
  border-radius:  8px;
  padding:        8px;
  opacity:        0;
  transition:     opacity .5s var(--scheme-transition-function);

  &.active {
    opacity:    1;
    transition: opacity .1s var(--scheme-transition-function);
  }

  .anime {
    font-size: 1.4em;
  }
}
</style>
