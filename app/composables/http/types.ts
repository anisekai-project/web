import type {$ZodIssue} from 'zod/v4/core';

export type ApiError = {
  type: 'api';
  body: {
    timestamp: string;
    status: number;
    message: string;
  }
}

export type ZodError = {
  type: 'zod';
  issues: $ZodIssue[]
}

export type HttpError = ApiError | ZodError;

export type SingleOf<T> =
  | { isSuccessful: true, body: T }
  | { isSuccessful: false, error: HttpError }

export type MultipleOf<T> =
  | { isSuccessful: true, body: T[] }
  | { isSuccessful: false, error: HttpError }

export type None =
  | { isSuccessful: true, body: undefined }
  | { isSuccessful: false, error: ApiError }

export enum ResponseKind {
  Object = 'single-of',
  Array  = 'multiple-of',
  None   = 'none'
}

export type ResponseType<T> = {
  [ResponseKind.Object]: SingleOf<T>
  [ResponseKind.Array]: MultipleOf<T>
  [ResponseKind.None]: None
}

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE' | 'PUT';
