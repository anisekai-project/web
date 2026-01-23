<script lang="ts" setup>

import {onClickOutside, until}    from '@vueuse/core';
import {TrackType, type WebTrack} from '~~/types/media';

interface Props {
  source: string | null;
  tracks?: WebTrack[];
  uiLock?: boolean;
}

const props   = withDefaults(defineProps<Props>(), {tracks: () => [], uiLock: false});
const exposer = useApiExposer('player');
const logger = useAnisekaiLogger('player');

// region "Player Data"
const htmlVideo  = useTemplateRef<HTMLVideoElement>('videoEl');
const htmlPlayer = useTemplateRef<HTMLDivElement>('playerEl');
const media      = useMediaPlayer(htmlPlayer, htmlVideo);
// endregion

// region "Settings Panel"
const subsPanelState  = useToggle();
const audioPanelState = useToggle();

const htmlSubsPanel        = useTemplateRef<HTMLDivElement>('subsPanel');
const htmlAudioPanel       = useTemplateRef<HTMLDivElement>('audioPanel');
const htmlSubsPanelButton  = useTemplateRef<HTMLDivElement>('subsPanelButton');
const htmlAudioPanelButton = useTemplateRef<HTMLDivElement>('audioPanelButton');

onClickOutside(htmlSubsPanel, () => subsPanelState.close(), {ignore: [htmlSubsPanelButton]});
onClickOutside(htmlAudioPanel, () => audioPanelState.close(), {ignore: [htmlAudioPanelButton]});
// endregion

// region "Activity Lock State"
const shouldLockState = computed(() => !media.controls.playing.value || subsPanelState.state.value || audioPanelState.state.value || media.controls.ended.value || props.uiLock);
watch(shouldLockState, value => media.activity.lock.value = value, {immediate: true});
// endregion

const loaded  = ref(false);

const subtitles = computed(() => props.tracks.filter(track => track.type === TrackType.SUBTITLE));

const loadPlayer = async () => {
  if (!props.source) return;
  await media.playUrl(props.source);

  if (subtitles.value.length) {
    const sub = subtitles.value.find(item => item.dispositions.includes('DEFAULT'));
    if (sub) {
      await media.octopus.setSubtitlesTrack(sub);
    } else {
      await media.octopus.setSubtitlesTrack(subtitles.value[0]!);
    }
  }

  loaded.value = true;
};

const focusPlayer = async () => {
  if (!htmlVideo.value) return;
  await nextTick();
  htmlVideo.value.focus();
};

function closeSettingPanel() {
  if (audioPanelState.state.value) {
    audioPanelState.close();
    return true;
  } else if (subsPanelState.state.value) {
    subsPanelState.close();
    return true;
  }
  return false;
}

function onOverlayClick() {
  if (!closeSettingPanel()) {
    media.playPause();
  }
}

const togglePlayState = () => {
  closeSettingPanel();
  media.playPause();
  focusPlayer();
};

const toggleFullscreen = async () => {
  closeSettingPanel();
  await media.fullscreen.toggle();

  if (media.fullscreen.isFullscreen.value) {
    if ('lock' in screen.orientation && typeof screen.orientation.lock === 'function') {
      try {
        await screen.orientation.lock('landscape');
      } catch (e) {
        logger.error('Unable to lock screen orientation. If you are on desktop, this is normal.', e);
      }
    }
  } else {
    screen.orientation.unlock();
  }
};

onMounted(async () => {
  exposer.publish({media});
});

watch(() => props.source, async () => {
  await until(media.shaka.isReady).toBe(true);
  await loadPlayer();
});

onUnmounted(() => {
  exposer.unpublish();
});

/** Extract things for v-model, v-if, v-show, etc... to work **/
const {duration, currentTime, playing, muted} = media.controls;
const {isSupported, isFullscreen}             = media.fullscreen;
const {audioTracks, activeAudioTrack, player} = media.shaka;
const {active}                                = media.activity;
const {perceivedVolume: volume}               = media;

</script>

<template>
  <div ref="playerEl" class="player" :class="{active}" @click="focusPlayer">
    <video v-show="media.shaka.isReady && source && loaded" ref="videoEl"/>
    <FlexContainer
        v-if="media.shaka.isReady && source && loaded"
        class="player-overlay"
        @click.self="onOverlayClick"
        @dblclick.self="toggleFullscreen"
    >
      <div class="overlay-slots">
        <div class="slot top-left">
          <slot name="area-top-left" v-bind:active="active"/>
        </div>
        <div class="slot top-right">
          <slot name="area-top-right" v-bind:active="active"/>
        </div>
        <div class="slot bottom-left">
          <slot name="area-bottom-left" v-bind:active="active"/>
        </div>
        <div class="slot bottom-right">
          <slot name="area-bottom-right" v-bind:active="active"/>

          <FlexContainer
              v-if="audioPanelState.state.value"
              ref="audioPanel"
              direction="vertical"
              gap="2px"
              class="player-panel"
          >
            <h6>Audio</h6>
            <button
                v-for="(audio, idx) in audioTracks"
                :key="idx"
                :class="{active: audio.active}"
                @click="player?.getRawPlayer().selectAudioTrack(audio)">
              {{ audio.label ?? audio.language }}
            </button>
          </FlexContainer>

          <FlexContainer v-if="subsPanelState.state.value" ref="subsPanel" direction="vertical" gap="2px"
                         class="player-panel">
            <h6>Sous-Titres</h6>
            <button :class="{active: media.octopus.activeTrack.value === null}"
                    @click="media.octopus.setSubtitlesTrack(null)">
              Désactivés
            </button>
            <button
                v-for="(track, idx) in subtitles"
                :key="idx"
                :class="{active: track.id === media.octopus.activeTrack.value?.id}"
                @click="media.octopus.setSubtitlesTrack(track)">
              {{ track.name ?? track.language }}
            </button>
          </FlexContainer>

        </div>
      </div>

      <PlayerControls
          class="controls"
          v-model:progress="currentTime"
          v-model:volume="volume"
          :duration="duration"
          :playing="playing"
          :muted="muted"
          :fullscreen="isFullscreen"
          :lock="shouldLockState"
          @play-pause-clicked="togglePlayState"
          @mute-clicked="media.toggleMute"
          @fullscreen-clicked="toggleFullscreen"
      >
        <slot name="buttons"/>

        <IconButton
            ref="subsPanelButton"
            :class="{active: subsPanelState.state.value}"
            :disabled="subtitles.length == 0"
            :title="subtitles.length == 0 ? 'Aucune piste sous-titre disponible' : 'Sous-Titres'"
            icon="mdi:subtitles-outline"
            @click="subsPanelState.toggle"
        />

        <IconButton
            ref="audioPanelButton"
            :class="{active: audioPanelState.state.value}"
            :disabled="audioTracks.length == 0"
            :title="audioTracks.length == 0 ? 'Aucune piste audio disponible' : 'Pistes Audio'"
            icon="mdi:speaker"
            @click="audioPanelState.toggle"
        />

      </PlayerControls>

    </FlexContainer>

    <FlexContainer v-else class="player-area" grow direction="vertical" center gap="1em">
      <Icon name="svg-spinners:180-ring-with-bg" size="2em"/>
      <span v-if="!media.shaka.isReady">Chargement du lecteur...</span>
      <span v-else-if="!source">Veuillez patienter...</span>
      <span v-else-if="!loaded">Chargement de la video...</span>
    </FlexContainer>
  </div>
</template>

<style scoped lang="scss">
.player {
  overflow: hidden;

  .player-overlay {
    cursor: none;
  }

  .controls {
    position:   absolute;
    bottom:     0;
    left:       var(--spacing);
    right:      var(--spacing);
    transform:  translateY(100%);

    transition: transform .5s var(--scheme-transition-function), bottom .5s var(--scheme-transition-function);
  }

  .overlay-slots {
    bottom:     var(--spacing);
    transition: bottom .5s var(--scheme-transition-function);
  }

  &.active {
    .player-overlay {
      cursor: inherit;
    }

    .controls {
      bottom:     var(--spacing);
      transform:  translateY(0);
      transition: transform .1s var(--scheme-transition-function), bottom .1s var(--scheme-transition-function);
    }

    .overlay-slots {
      bottom:     70px;
      transition: bottom .1s var(--scheme-transition-function);
    }
  }
}

.player {
  display:          flex;
  position:         relative;
  background-color: black;
  aspect-ratio:     16/9;

  video {
    margin:     0;
    width:      100%;
    max-height: 100%;
    flex-grow:  1;
  }

  .player-overlay {
    --spacing: 8px;

    position:  absolute;
    top:       0;
    bottom:    0;
    left:      0;
    right:     0;

    .overlay-slots {
      display:               grid;
      grid-template-columns: repeat(2, 1fr);
      grid-template-rows:    repeat(2, 1fr);
      gap:                   0;
      position:              absolute;
      top:                   var(--spacing);
      left:                  var(--spacing);
      right:                 var(--spacing);
      pointer-events:        none;


      .slot {
        display: flex;
        // background-color: var(--scheme-background-lower);
        // border:           2px solid var(--scheme-highlight);
        // border-radius:    8px;

        &.top-right, &.bottom-right {
          justify-content: end;
        }

        &.top-left, &.top-right {
          align-items: start;
        }

        &.bottom-left, &.bottom-right {
          align-items: end;
        }
      }

      .player-panel {
        pointer-events:   all;
        max-width:        min(300px, 100%);
        min-width:        min(150px, 100%);

        background-color: var(--scheme-background-lower);
        border-radius:    8px;
        padding:          2px;
        border:           2px solid var(--scheme-highlight);
        text-align:       right;
        display:          flex;
        flex-direction:   column;
        height:           auto;
        overflow-y:       auto;

        h6 {
          text-transform: uppercase;
          padding:        2px 8px;
          color:          var(--scheme-muted-white);
        }

        button {
          background:    none;
          border:        none;
          font-size:     1em;
          border-radius: 4px;
          cursor:        pointer;
          padding:       2px 8px;
          display:       block;
          color:         var(--scheme-white);
          text-align:    right;
          align-self:    stretch;

          &:hover {
            background-color: var(--scheme-highlight);
          }

          &.active {
            background-color: var(--scheme-muted-cyan);
            font-weight:      bold;
          }
        }
      }
    }
  }

}
</style>
