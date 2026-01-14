// website/app/composables/auth/useAuthenticationManager.ts

import {ApiResponse, AuthResponse, User} from '~/composables/auth/types';

/**
 * Manages the authentication lifecycle, ensuring atomic operations
 * for token exchange and refreshing.
 */
export type AuthenticationManager = {
  profile: Ref<User | null>;
  login: (force?: boolean) => Promise<boolean>;
  logout: () => Promise<boolean>;
  fetchProfile: () => Promise<boolean>;
  createApiKey: () => Promise<string>;
  mayFetchProfile: Ref<boolean>;
}

let managerInstance: AuthenticationManager | null = null;

/**
 * Creates a singleton-like authentication manager.
 * Uses promise-chaining to prevent race conditions during auth flows.
 */
function createAuthenticationManager(): AuthenticationManager {
  const logger = useAnisekaiLogger('authentication');
  const config = useRuntimeConfig();

  const accessToken  = useJwt('anisekai-access-token', 60 * 60 * 8);
  const refreshToken = useJwt('anisekai-refresh-token', 60 * 60 * 24 * 7);

  const userClient = useTypedClient(User);
  const authClient = useTypedClient(AuthResponse);

  const profile: Ref<User | null>  = useState('profile', () => null);
  const isExchanging: Ref<boolean> = useState('auth-exchange-lock', () => false);

  let refreshTask: Promise<boolean> | null = null;
  let profileTask: Promise<boolean> | null = null;

  async function logout(): Promise<boolean> {
    logger.log('logout()', 'Cleaning session...');
    accessToken.cookie.value  = null;
    refreshToken.cookie.value = null;
    profile.value             = null;
    return true;
  }

  async function createApiKey(): Promise<string> {
    const client   = useTypedClient(ApiResponse);
    const response = await client<ResponseKind.Object>('POST', '/api/v3/users/api-key');

    if (response.isSuccessful) {
      return response.body.key;
    }

    throw response.error;
  }

  async function exchange(code: string): Promise<boolean> {
    if (isExchanging.value) return false;

    isExchanging.value = true;
    logger.log('exchange()', 'Exchanging code for token...');

    try {
      const response = await authClient<ResponseKind.Object>('POST', '/api/v3/auth/code', {key: code});
      if (response.isSuccessful) {
        accessToken.cookie.value  = response.body.accessToken;
        refreshToken.cookie.value = response.body.refreshToken;
        return true;
      }
      return false;
    } finally {
      // We keep it locked for a short duration to let the router finish the redirect
      setTimeout(() => { isExchanging.value = false; }, 1000);
    }
  }

  async function refresh(): Promise<boolean> {
    if (refreshTask) return refreshTask;

    refreshTask = (async () => {
      logger.log('refresh()', 'Refreshing tokens...');
      if (!refreshToken.cookie.value || refreshToken.expiresIn.value < 0) {
        await logout();
        return false;
      }

      const response = await authClient<ResponseKind.Object>('POST', '/api/v3/auth/refresh', {key: refreshToken.cookie.value});
      if (response.isSuccessful) {
        accessToken.cookie.value  = response.body.accessToken;
        refreshToken.cookie.value = response.body.refreshToken;
        return true;
      }

      await logout();
      return false;
    })().finally(() => { refreshTask = null; });

    return refreshTask;
  }

  async function fetchProfile(): Promise<boolean> {
    if (profileTask) return profileTask;

    profileTask = (async () => {
      if (!accessToken.cookie.value) return false;

      if (accessToken.expiresIn.value < 60) {
        const success = await refresh();
        if (!success) return false;
      }

      const response = await userClient<ResponseKind.Object>('GET', '/api/v3/auth/me');
      if (response.isSuccessful) {
        profile.value = response.body;
        return true;
      }

      await logout();
      return false;
    })().finally(() => { profileTask = null; });

    return profileTask;
  }

  async function login(force: boolean = false): Promise<boolean> {
    const search = new URLSearchParams(window.location.search);
    const code   = search.get('code');

    if (!code || force) {
      window.location.href = `https://discord.com/oauth2/authorize?client_id=${config.public.discordClientId}&response_type=code&redirect_uri=${encodeURIComponent(config.public.discordRedirectUrl)}&scope=${config.public.discordScope}`;
      return true;
    }

    if (profile.value) return true; // Already handled

    const success = await exchange(code);
    if (success) return await fetchProfile();

    return false;
  }

  const mayFetchProfile = computed(() => accessToken.cookie.value != null && profile.value == null);

  return {profile, login, logout, fetchProfile, mayFetchProfile, createApiKey};
}

export function useAuthenticationManager(): AuthenticationManager {
  if (!managerInstance) {
    managerInstance = createAuthenticationManager();

    if (import.meta.client) {
      Object.defineProperty(window, 'logout', {value: managerInstance.logout});
      Object.defineProperty(window, 'createApiKey', {value: managerInstance.createApiKey});
    }
  }
  return managerInstance;
}