import type {SpringError} from '~/types/anisekai/entities';

export type RequestResponse<T> =
  | { isSuccessful: true; data: T }
  | { isSuccessful: false; error: SpringError };
