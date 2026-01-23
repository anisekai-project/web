export interface SubtitlesOctopusOptions {
  video?: HTMLVideoElement;
  canvas?: HTMLCanvasElement;
  subUrl?: string;
  subContent?: string;
  workerUrl: string;
  legacyWorkerUrl?: string;
  fonts?: string[];
  availableFonts?: Record<string, string>;
  fallbackFont?: string;
  lazyFileLoading?: boolean;
  timeOffset?: number;
  onReady?: () => void;
  onError?: (error: Error) => void;
  debug?: boolean;
  renderMode?: 'js-canvas-unoptimized' | 'wasm-blend' | 'lossless';
  targetVideo?: HTMLVideoElement;
  targetFps?: number;
}

export interface ASS_Event {
  Start: number;
  Duration: number;
  ReadOrder: number;
  Layer: number;
  Style: string;
  Name: string;
  MarginL: number;
  MarginR: number;
  MarginV: number;
  Effect: string;
  Text: string;
}

export declare class SubtitlesOctopus {
  constructor(options: SubtitlesOctopusOptions);

  setTrackByUrl(url: string): void;

  setTrack(content: string): void;

  freeTrack(): void;

  render(time: number): void;

  dispose(): void;

  createEvent(event: Partial<ASS_Event>): void;

  setEvent(event: Partial<ASS_Event>, index: number): void;

  removeEvent(index: number): void;

  getEvents(): void;

  createStyle(style: any): void;

  setStyle(style: any, index: number): void;

  removeStyle(index: number): void;
}

declare global {
  interface Window {
    SubtitlesOctopus: typeof SubtitlesOctopus;
  }
}