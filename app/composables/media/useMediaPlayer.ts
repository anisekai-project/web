import {type KeyFilter, onKeyStroke, useFullscreen, useMediaControls} from '@vueuse/core';
import {PlayerSettingsService}                                        from '~/services/PlayerSettingsService';
import {isMobileDevice}                                               from '~/utils/DeviceUtils';

/**
 * Orchestrates multiple media-related services into a single unified interface.
 *
 * @param container The wrapper element for fullscreen and keyboard scope.
 * @param video The native video element.
 */
export function useMediaPlayer(
  container: Ref<HTMLDivElement | null>,
  video: Ref<HTMLVideoElement | null>
) {
  const octopus    = useSubtitlesOctopus(video);
  const shaka      = useShakaPlayer(video);
  const controls   = useMediaControls(video);
  const fullscreen = useFullscreen(container);
  const activity   = useActivity(container, 3);

  const seekRelative = (seconds: number) => {
    const duration             = controls.duration.value || 0;
    controls.currentTime.value = Math.max(0, Math.min(duration, controls.currentTime.value + seconds));
  };

  const adjustVolume = (delta: number) => {
    perceivedVolume.value = Math.max(0, Math.min(1, perceivedVolume.value + delta));
  };

  const perceivedVolume = ref(1);

  const togglePlay = () => controls.playing.value = !controls.playing.value;
  const toggleMute = () => controls.muted.value = !controls.muted.value;

  const keyMap: Record<string, () => void> = {
    ' ':          togglePlay,
    'ArrowLeft':  () => seekRelative(-5),
    'ArrowRight': () => seekRelative(5),
    'ArrowDown':  () => adjustVolume(-0.05),
    'ArrowUp':    () => adjustVolume(0.05),
    'm':          toggleMute,
    'f':          () => fullscreen.toggle()
  };

  Object.entries(keyMap).forEach(([key, action]) => {
    onKeyStroke(key as KeyFilter, (e) => {
      e.preventDefault();
      action();
    }, {target: container});
  });

  onMounted(() => {
    const saved = PlayerSettingsService.loadSettings();

    // Mobile devices usually override volume via hardware buttons
    perceivedVolume.value = isMobileDevice() ? 1 : saved.volume;
    controls.muted.value  = saved.muted;
  });

  watch(controls.muted, (val) => PlayerSettingsService.saveMuted(val));

  watch(perceivedVolume, (val) => {
    console.log('PLAYER VOLUME', val, AudioMath.toExponential(val));
    controls.volume.value = AudioMath.toExponential(val);
    PlayerSettingsService.saveVolume(val);
  });

  const playUrl = async (url: string) => {
    if (!shaka.player.value) return;
    await shaka.player.value.load(url);
  };

  return {
    octopus,
    controls,
    perceivedVolume,
    fullscreen,
    shaka,
    activity,
    playUrl,
    playPause: togglePlay,
    toggleMute
  };
}