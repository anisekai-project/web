import {type HttpMethod, ResponseKind, type ResponseType} from '~/composables/http/types';

export function useClient() {
  const logger  = useAnisekaiLogger('http');
  const config  = useRuntimeConfig();
  const headers = useRequestHeaders(['cookie']);

  return async <T, K extends ResponseKind>(method: HttpMethod, url: string, data?: object): Promise<ResponseType<T>[K]> => {
    const fullUrl = url.startsWith('/') ? `${config.public.apiUrl}${url}` : url;

    try {
      if (data) {
        logger.log(`${method} ⥂ ${url}\n`, data);
      } else {
        logger.log(`${method} ⥂ ${url}`);
      }

      const response = await $fetch(encodeURI(fullUrl), {
        method,
        credentials: 'include',
        headers:     {...headers, 'Accept': 'application/json'},
        ...(data ? {body: data} : {})
      }) as object;

      logger.log(`${method} ⥄ ${url}\n`, response);
      return {isSuccessful: true, body: response} as ResponseType<T>[K];
    } catch (e: unknown) {
      // @ts-expect-error 'e' is unknown, but we want to optimistically extract data from it.
      const errorPayload = e.data || e.response?._data || e;
      if (errorPayload.stackTrace) delete errorPayload.stackTrace;
      logger.error(`${method} ⥄ ${url}\n`, errorPayload);
      return {isSuccessful: false, error: {type: 'api', body: errorPayload}} as ResponseType<T>[K];
    }
  };
}