import {z} from 'zod';

export enum TrackType {
  AUDIO    = 'AUDIO',
  VIDEO    = 'VIDEO',
  SUBTITLE = 'SUBTITLE'
}

export enum AnimeReleaseState {
  COMPLETE   = 'COMPLETE',
  INCOMPLETE = 'INCOMPLETE',
  RELEASING  = 'RELEASING'
}

export const Episode = z.object({id: z.number().nullable(), number: z.number()});
export type  Episode = z.infer<typeof Episode>

export const Anime = z.object(
  {
    id:       z.number(),
    group:    z.string(),
    order:    z.number(),
    title:    z.string(),
    url:      z.url(),
    state:    z.enum(AnimeReleaseState),
    imageUrl: z.string(),
    episodes: z.array(Episode)
  }
);
export type  Anime = z.infer<typeof Anime>;

export const WebTrack = z.object(
  {
    id:           z.number(),
    name:         z.string(),
    codec:        z.string(),
    type:         z.enum(TrackType),
    language:     z.string().nullable(),
    dispositions: z.array(z.string())
  }
);
export type  WebTrack = z.infer<typeof WebTrack>;

export const EpisodeDescriptor = z.object(
  {
    mpd:      z.string(),
    download: z.string().nullable(),
    anime:    z.string(),
    number:   z.number(),
    tracks:   z.array(WebTrack)
  }
);
export type  EpisodeDescriptor = z.infer<typeof EpisodeDescriptor>;