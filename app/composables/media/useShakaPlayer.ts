import type shaka           from 'shaka-player';
import {ShakaPlayerService} from '~/services/ShakaPlayerService';

export function useShakaPlayer(video: Ref<HTMLVideoElement | null>) {
  const logger = useAnisekaiLogger('media::use-shaka-player');

  const service = shallowRef<ShakaPlayerService | null>(null);

  const isReady     = ref(false);
  const audioTracks = ref<shaka.extern.AudioTrack[]>([]);

  const activeAudioTrack = computed(() => audioTracks.value.find(track => track.active) ?? null);

  /**
   * Orchestrates the attachment of the service to the DOM element.
   */
  const initializeAttachment = async (el: HTMLVideoElement) => {
    if (!service.value) return;

    try {
      await service.value.attach(el);

      const rawPlayer = service.value.getRawPlayer();
      rawPlayer.addEventListener('audiotrackschanged', () => {
        audioTracks.value = service.value?.getAudioTracks() ?? [];
      });

      isReady.value = true;
    } catch (e) {
      logger.error('Initialization failed', e);
    }
  };

  onMounted(() => {
    service.value = new ShakaPlayerService();

    watch(video, (newEl) => {
      if (newEl && !isReady.value) {
        initializeAttachment(newEl).then();
      }
    }, {immediate: true});
  });

  onUnmounted(async () => {
    if (service.value) {
      await service.value.dispose();
      service.value = null;
    }
  });

  return {
    player: service,
    audioTracks,
    activeAudioTrack,
    isReady
  };
}