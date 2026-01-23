import {SubtitlesService} from '~/services/SubtitlesService';
import type {WebTrack}    from '~~/types/media';

export function useSubtitlesOctopus(videoRef: Ref<HTMLVideoElement | null>) {
  const config = useRuntimeConfig();

  // Logic is isolated in the service
  const service = new SubtitlesService(config.public.apiUrl);

  const activeTrack = ref<WebTrack | null>(null);
  const isAvailable = computed(() => activeTrack.value !== null);

  /**
   * Switches the current subtitle track.
   */
  async function setSubtitlesTrack(track: WebTrack | null): Promise<void> {
    if (!videoRef.value) return;

    if (!track) {
      service.dispose();
      activeTrack.value = null;
      return;
    }

    if (activeTrack.value?.id === track.id) return;

    await service.displayTrack(videoRef.value, track);
    activeTrack.value = track;
  }

  onUnmounted(() => service.dispose());

  return {
    setSubtitlesTrack,
    activeTrack,
    isAvailable
  };
}