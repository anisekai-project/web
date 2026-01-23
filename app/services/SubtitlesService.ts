import type {WebTrack}         from '~~/types/media';
import type {SubtitlesOctopus} from '~~/types/subtitles-octopus';

/**
 * Service responsible for managing the SubtitlesOctopus instance and subtitle data fetching.
 * This class is framework-agnostic.
 */
export class SubtitlesService {
  private instance: SubtitlesOctopus | null = null;
  private readonly logger                   = useAnisekaiLogger('media::subtitle-service');

  constructor(
    private readonly apiUrl: string,
    private readonly workerPath: string = '/lib/subtitles-octopus/'
  ) {}

  /**
   * Fetches raw ASS/SSA content from the API.
   */
  private async fetchSubtitleContent(trackId: number | string): Promise<string> {
    const response = await fetch(`${this.apiUrl}/api/v3/library/subtitles/${trackId}`, {
      credentials: 'include'
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch subtitles: ${response.statusText}`);
    }

    return await response.text();
  }

  /**
   * Initializes or updates the subtitle overlay.
   */
  public async displayTrack(video: HTMLVideoElement, track: WebTrack): Promise<void> {
    this.dispose();

    try {
      const content = await this.fetchSubtitleContent(track.id);

      // Accessing via window to satisfy TS if the global declaration is strict
      this.instance = new window.SubtitlesOctopus(
        {
          video,
          subContent:      content,
          fonts:           ['/assets/fonts/trebuc.ttf'],
          workerUrl:       `${this.workerPath}subtitles-octopus-worker.js`,
          legacyWorkerUrl: `${this.workerPath}subtitles-octopus-worker-legacy.js`,
          renderMode:      'wasm-blend',
          targetFps:       24,
          onReady:         () => this.logger.log(`Subtitles loaded for track: ${track.id}`),
          onError:         (e: Error) => this.logger.error('Octopus runtime error', e)
        }
      );
    } catch (error) {
      this.logger.error('Failed to set subtitle track', error);
      throw error;
    }
  }

  public dispose(): void {
    if (this.instance) {
      this.instance.dispose();
      this.instance = null;
      this.logger.log('Subtitle instance disposed.');
    }
  }
}