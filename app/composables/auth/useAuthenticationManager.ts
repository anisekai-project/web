// website/app/composables/auth/useAuthenticationManager.ts

import {ApiResponse, AuthResponse, User} from '~/composables/auth/types';
import {useApiExposer} from '~/composables/useApiExposer';

/**
 * Manages the authentication lifecycle, ensuring atomic operations
 * for token exchange and refreshing.
 */
export type AuthenticationManager = {
  profile: Ref<User | null>;
  authenticate: (code: string) => Promise<boolean>;
  login: () => Promise<void>;
  logout: () => Promise<boolean>;
  fetchProfile: (force?: boolean) => Promise<boolean>;
  createApiKey: () => Promise<string>;
}

let managerInstance: AuthenticationManager | null = null;

/**
 * Creates a singleton-like authentication manager.
 * Uses promise-chaining to prevent race conditions during auth flows.
 */
function createAuthenticationManager(): AuthenticationManager {
  const logger  = useAnisekaiLogger('authentication');
  const config  = useRuntimeConfig();
  const exposer = useApiExposer('authentication');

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
        logger.log('exchange()', 'Success.');
        return true;
      }
      logger.warn('exchange()', 'Unable to proceed: Response from server was not successful.');
      return false;
    } finally {
      isExchanging.value = false;
    }
  }

  async function refresh(): Promise<boolean> {
    if (refreshTask) return refreshTask;

    refreshTask = (async () => {
      if (accessToken.expiresIn.value > 60) {
        return true; // no need to refresh yet.
      }

      if (!refreshToken.cookie.value) {
        logger.warn('refresh()', 'Unable to refresh: The refresh token is absent or already expired.');
        await logout();
        return false;
      }

      logger.log('refresh()', 'Refreshing tokens...');

      const response = await authClient<ResponseKind.Object>('POST', '/api/v3/auth/refresh', {key: refreshToken.cookie.value});
      if (response.isSuccessful) {
        accessToken.cookie.value  = response.body.accessToken;
        refreshToken.cookie.value = response.body.refreshToken;
        return true;
      }

      logger.warn('refresh()', 'Unable to proceed: Response from server was not successful.');
      await logout();
      return false;
    })().finally(() => { refreshTask = null; });

    return refreshTask;
  }

  async function fetchProfile(force: boolean = false): Promise<boolean> {
    if (profileTask) return profileTask;

    profileTask = (async () => {
      logger.log('fetchProfile() ::', 'Retrieving the user\'s profile...');

      if (profile.value && !force) {
        logger.warn('fetchProfile()', 'The profile is already available.');
        return true;
      }

      if (accessToken.expiresIn.value < 60) {
        logger.log('fetchProfile()', 'Access token nearing expiration or already expired. Asking for a refresh...');
        if (!await refresh()) {
          logger.warn('fetchProfile()', 'Token refreshing failed, cancelling profile refresh.');
          return false;
        }
      }

      const response = await userClient<ResponseKind.Object>('GET', '/api/v3/auth/me');
      if (response.isSuccessful) {
        logger.log('fetchProfile()', 'Success.');
        profile.value = response.body;
        return true;
      }

      logger.warn('fetchProfile()', 'Unable to proceed: Response from server was not successful.');
      await logout();
      return false;
    })().finally(() => { profileTask = null; });

    return profileTask;
  }

  async function login(): Promise<void> {
    window.location.href = `https://discord.com/oauth2/authorize?client_id=${config.public.discordClientId}&response_type=code&redirect_uri=${encodeURIComponent(config.public.discordRedirectUrl)}&scope=${config.public.discordScope}`;
  }

  async function authenticate(code: string): Promise<boolean> {
    logger.warn('authenticate()', 'Exchanging code for a set of tokens...');
    if (profile.value) {
      return true;
    }
    if (await exchange(code)) {
      logger.log('exchange()', 'Exchange successful, asking for the user\'s profile...');
      return await fetchProfile();
    }

    logger.warn('authenticate()', 'Unable to proceed: Response from server was not successful.');
    return false;
  }

  exposer.publish(
    {
      tokens: {access: accessToken, refresh: refreshToken},
      utils:  {createApiKey, exposer},
      auth:   {logout, profile}
    }
  );


  return {profile, login, authenticate, logout, fetchProfile, createApiKey};
}

export function useAuthenticationManager(): AuthenticationManager {
  if (!managerInstance) {
    managerInstance = createAuthenticationManager();
  }
  return managerInstance;
}