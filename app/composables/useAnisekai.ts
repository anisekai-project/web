import {DateTime}         from 'luxon';
import {FetchError}       from 'ofetch';
import type * as Anisekai from '~~/types/anisekai';

export function useAnisekai() {

  const router                                   = useRouter();
  const config                                   = useRuntimeConfig();
  const user: Ref<Anisekai.Entities.User | null> = useState('user', () => null);

  const accessToken = useCookie('anisekai-access-token', {
    maxAge:   60 * 60 * 8,
    sameSite: 'strict',
    secure:   false
  });

  const refreshToken = useCookie('anisekai-refresh-token', {
    maxAge:   60 * 60 * 24 * 7,
    sameSite: 'strict',
    secure:   false
  });

  const token: Ref<Anisekai.Entities.Token | null> = computed(() => {
    if (accessToken.value == null) return null;
    return JSON.parse(window.atob(accessToken.value.split('.')[1] as string)) as Anisekai.Entities.Token;
  });

  const expiresSoon = computed(() => {
    if (token.value == null) return false;
    return (token.value.exp - DateTime.now().toSeconds()) < 60;
  });

  async function clear(redirect: boolean = true) {
    if (accessToken.value || refreshToken.value) {
      console.log('[clear()] Clearing cookies...');
      accessToken.value  = null;
      refreshToken.value = null;
    }

    if (redirect) {
      console.log('[clear()] Redirecting to (/login)...');
      await router.push('/login');
    }
  }

  async function send<T extends object>(method: 'GET' | 'POST' | 'PATCH', endpoint: string, body: object | undefined = undefined): Promise<Anisekai.Api.RequestResponse<T>> {
    const url = endpoint.startsWith('http') ? endpoint : config.public.apiUrl + endpoint;
    console.log(`[${method}] Sending request to (${url})`);

    try {
      const response = await $fetch<T>(url, {
        method:  method,
        headers: {
          Accept: 'application/json',
          ...(accessToken.value ? {Authorization: `Bearer ${accessToken.value}`} : {})
        },
        ...(method !== 'GET' ? body : {})
      });
      return {isSuccessful: true, data: response};
    } catch (error: unknown) {
      if (error instanceof FetchError) {
        if (error.statusCode === 401) {
          await clear();
        }
        return {isSuccessful: false, error: error.data as Anisekai.Entities.SpringError};
      }

      console.error('An unexpected error occurred:', error);
      return {
        isSuccessful: false,
        error:        {
                        timestamp: Date.now().toString(),
                        status:    -1,
                        error:     'An unexcepted error occurred',
                        path:      endpoint
                      } as Anisekai.Entities.SpringError
      };
    }
  }

  async function get<T extends object>(endpoint: string): Promise<Anisekai.Api.RequestResponse<T>> {
    return send('GET', endpoint);
  }

  async function post<T extends object>(endpoint: string, body: object): Promise<Anisekai.Api.RequestResponse<T>> {
    return send('POST', endpoint, body);
  }

  async function raw(endpoint: string): Promise<Response> {
    const url = endpoint.startsWith('http') ? endpoint : config.public.apiUrl + endpoint;
    console.log(`[file()] Sending request to (${url})`);

    const response = await window.fetch(url, {
      method:  'GET',
      headers: {
        'Accept': 'application/octet-stream',
        ...(accessToken.value ? {Authorization: `Bearer ${accessToken.value}`} : {})
      }
    });

    if (!response.ok) {
      throw new Error(`Download failed with status ${response.status}`);
    }
    return response;
  }

  async function text(endpoint: string): Promise<string> {
    return await (await raw(endpoint)).text();
  }

  async function file(endpoint: string): Promise<Blob> {
    return await (await raw(endpoint)).blob();
  }

  async function authenticate(force?: boolean): Promise<boolean> {
    if (user.value) {
      console.log(`[authenticate()] User is already logged in.`);
      return true;
    }

    if (accessToken.value) {
      console.log(`[authenticate()] Cookies present, loading user data...`);
      await getUserData();
      return true;
    }

    const search = new URLSearchParams(window.location.search);

    if (!search.has('code') || force) {
      window.location.href = config.public.loginUrl;
      return false;
    }

    const key = search.get('code');

    console.log(`[authenticate()] Exchanging code (${key}) against a JWT token...`);

    const response = await post<Anisekai.Entities.AuthenticationResponse>('/api/v3/auth/code', {key});

    if (response.isSuccessful) {
      console.log(`[authenticate()] Obtained tokens !`);
      accessToken.value  = response.data.accessToken;
      refreshToken.value = response.data.refreshToken;
      console.log(`[authenticate()] Loading user data...`);
      await getUserData();
      console.log(`[authenticate()] Welcome!`);
      return true;
    }
    throw response.error;
  }

  async function getUserData(): Promise<void> {
    const response = await get<Anisekai.Entities.User>('/api/v3/auth/me');
    if (response.isSuccessful) {
      user.value = response.data;
      console.log(`[getUserData()] Welcome, ${response.data.username}!`);
    } else {
      throw response.error;
    }
  }

  async function doTokenRefresh(): Promise<boolean> {
    if (refreshToken.value == null) {
      console.log(`[doTokenRefresh()] No refresh token to get new token.`);
      return false;
    }
    const response = await post<Anisekai.Entities.AuthenticationResponse>('/api/v3/auth/refresh', {key: refreshToken.value});

    if (response.isSuccessful) {
      accessToken.value  = response.data.accessToken;
      refreshToken.value = response.data.refreshToken;
      console.log(`[doTokenRefresh()] Token refreshed, updating user data...`);
      await getUserData();
      console.log(`[doTokenRefresh()] Done.`);
      return true;
    }
    return false;
  }

  async function checkToken(): Promise<boolean> {
    console.log(`[checkToken()] Checking token...`);
    if (refreshToken.value == null) {
      await clear(false);
      return false;
    }

    if (accessToken.value == null || expiresSoon.value) {
      console.log(`[checkToken()] Refreshing token...`);
      if (!await doTokenRefresh()) {
        console.log(`[checkToken()] Logging out...`);
        await clear(false);
        user.value = null;
        return false;
      }
    }

    if (user.value == null) {
      console.log(`[checkToken()] Retrieving user data...`);
      await getUserData();
    }
    return true;
  }

  return {
    accessToken,
    user,
    clear,
    api: {get, post, file, text},
    authenticate,
    checkToken
  };
}
