export interface Token {
  iss: string,
  sub: string,
  exp: number,
  nbf: number,
  iat: number,
  jti: string,
  role: string,
}

export interface AuthenticationResponse {
  accessToken: string;
  refreshToken: string;
}

export interface User {
  id: string,
  username: string,
  nickname: string | null,
  avatarUrl: string | null,
  emote: string | null,
  active: boolean,
  administrator: boolean,
  guest: boolean
}

export interface Anime {
  id: number,
  group: string,
  order: number,
  title: string,
  url: string,
  state: 'COMPLETE' | 'INCOMPLETE' | 'RELEASING',
  imageUrl: string,
  episodes: Episode[]
}

export interface Episode {
  id: number,
  number: number
}

export interface EpisodeDescriptor {
  mpd: string,
  download: string | null,
  anime: string,
  number: number
  tracks: AnisekaiTrack[]
}

export interface AnisekaiTrack {
  id: number,
  name: string,
  codec: string,
  type: string,
  language: string | null,
  dispositions: string[]
}

export interface SpringError {
  timestamp: string,
  status: number,
  error: string,
  path: string
}
