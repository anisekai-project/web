<script setup lang="ts">
import type * as Anisekai from '~~/types/anisekai';
import {AnimeState}       from '~~/types/anisekai/entities';

const config = useRuntimeConfig();

interface AnimeProps {
  anime: Anisekai.Entities.Anime;
}

const props = defineProps<AnimeProps>();
const {state, toggle} = useToggle();

const image = computed(() => `${config.public.apiUrl}${props.anime.imageUrl}`);

const isReleasing  = computed(() => props.anime.state === AnimeState.RELEASING);
const isIncomplete = computed(() => props.anime.state === AnimeState.INCOMPLETE);

</script>

<template>
  <div class="anime" :class="{releasing: isReleasing, incomplete: isIncomplete}">
    <div class="meta" @click="toggle">
      <img :src="image" :alt="anime.title">
      <h3 class="title">{{ anime.title }}</h3>
      <span>{{ anime.episodes.length }} Épisode(s)</span>
    </div>

    <div v-if="state" class="dropdown">
      <template v-for="episode in anime.episodes" :key="episode.number">
        <NuxtLink v-if="episode.id" :href="`/watch/${episode.id}`">
          Épisode {{ episode.number }}
        </NuxtLink>
        <span v-else>
          Épisode {{ episode.number }}
        </span>
      </template>
    </div>
  </div>
</template>

<style scoped lang="scss">

.anime {
  background-color: var(--scheme-background-lower);
  border:           2px solid var(--scheme-highlight);
  border-radius:    8px;
  overflow:         hidden;

  &.releasing h3::before, &.incomplete h3::before {
    content:       ' ';
    display:       inline-block;
    left:          0;
    top:           0;
    height:        12px;
    width:         12px;
    margin-right:  8px;
    border-radius: 12px;
  }

  &.releasing h3::before {
    background-color: var(--scheme-green);
  }

  &.incomplete h3::before {
    background-color: var(--scheme-red);
  }


  .meta {
    position:  relative;
    padding:   8px;
    max-width: 100%;
    overflow:  hidden;
    cursor:    pointer;

    img {
      position:       absolute;
      opacity:        0.2;
      top:            0;
      left:           0;
      width:          100%;
      height:         100%;
      object-fit:     cover;
      z-index:        1;
      pointer-events: none;
    }

    h3 {
      position:    relative;
      font-weight: 900;
    }

    span {
      font-weight: 300;
      color:       var(--scheme-muted-white)
    }

    :not(img) {
      z-index:  2;
      position: relative;
    }
  }

  .dropdown {
    display:        flex;
    flex-direction: column;

    a, span {
      padding:         8px 16px;
      color:           var(--scheme-muted-white);
      text-decoration: none;

      &:hover {
        background-color: var(--scheme-highlight);
        color:            white;
      }
    }
  }
}


</style>
