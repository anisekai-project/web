import shaka from 'shaka-player';

export class ShakaPlayerService {
  private readonly player: shaka.Player;
  private readonly logger = useAnisekaiLogger('media::shaka-service');

  constructor() {
    shaka.polyfill.installAll();
    this.player = new shaka.Player();
    this.configureNetworking();
  }

  private configureNetworking(): void {
    const engine = this.player.getNetworkingEngine();
    if (engine) {
      engine.registerRequestFilter((_, request) => {
        request.allowCrossSiteCredentials = true;
      });
    }
  }

  public async load(url: string): Promise<void> {
    try {
      await this.player.load(url);
      this.logger.log('Playing', url);
    } catch (error) {
      this.logger.error('Failed to play', url, error);
      throw error;
    }
  }

  public async attach(video: HTMLVideoElement): Promise<void> {
    try {
      await this.player.attach(video);
      this.logger.log('Player attached successfully.');
    } catch (error) {
      this.logger.error('Failed to attach video player.', error);
      throw error;
    }
  }

  /**
   * Cleanup method to release resources.
   */
  public async dispose(): Promise<void> {
    try {
      await this.player.destroy();
      this.logger.log('Player disposed.');
    } catch (error) {
      this.logger.error('Failed to dispose player.', error);
    }
  }

  public getRawPlayer(): shaka.Player {
    return this.player;
  }

  public getAudioTracks(): shaka.extern.AudioTrack[] {
    return this.player.getAudioTracks();
  }
}