<script setup lang="ts">
import {formattedTime} from '~~/utils/shared';

interface Props {
  duration: number;
  playing: boolean;
  muted: boolean;
  fullscreen: boolean | null;
  lock?: boolean;
}

interface Emits {
  playPauseClicked: [];
  muteClicked: [];
  fullscreenClicked: [];
}

const isMobileDevice: boolean = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

const props = withDefaults(defineProps<Props>(), {lock: false});
const emits = defineEmits<Emits>();

const progress = defineModel('progress', {default: 0});
const volume   = defineModel('volume', {default: 1});

const currentTimeFormatted = computed(() => formattedTime(progress.value));
const totalTimeFormatted   = computed(() => formattedTime(props.duration));
</script>

<template>
  <FlexContainer class="player-controls" :class="{playing: playing && !lock}" direction="vertical" gap="0.25em">
    <TrackBar v-model="progress" class="timeline" :maximum="duration" color="cyan" mini/>
    <FlexContainer class="player-info" vertical-disposition="center" gap="0.125em">

      <IconButton
          :icon="playing ? 'material-symbols:pause-rounded' : 'material-symbols:play-arrow-rounded'"
          @click="emits('playPauseClicked')"
      />

      <IconButton
          :icon="muted ? 'material-symbols:volume-off-rounded' : 'material-symbols:volume-up-rounded'"
          @click="emits('muteClicked')"
      />

      <TrackBar v-if="!isMobileDevice" v-model="volume" class="tracker" :maximum="1" mini color="cyan" immediate/>

      <span class="duration">{{ currentTimeFormatted }} / {{ totalTimeFormatted }}</span>

      <slot/>

      <IconButton
          :disabled="fullscreen == null"
          :icon="fullscreen ? 'material-symbols:fullscreen-rounded' : 'material-symbols:fullscreen-exit-rounded'"
          :title="fullscreen ? 'Quitter le plein-écran' : 'Plein-écran'"
          @click="emits('fullscreenClicked')"
      />

    </FlexContainer>
  </FlexContainer>
</template>

<style scoped lang="scss">
.player-controls.playing {
  .timeline, .player-info {
    opacity:    0.7;
    transition: opacity var(--scheme-transition-duration) var(--scheme-transition-function);
  }

  &:hover {
    .timeline, .player-info {
      opacity: 1;
    }
  }
}

.player-info {
  border-radius:    8px;
  background-color: var(--scheme-background-lower);
  border:           2px solid var(--scheme-highlight);
  padding:          2px;

  .tracker {
    width: 150px;
  }

  .duration {
    flex-grow:  1;
    text-align: right;
    padding:    0 0.5em;
  }
}
</style>