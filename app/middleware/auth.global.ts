const settings = {
  auth:         {
    login:      '/auth/login',
    logout: '/auth/logout',
    validation: '/auth/validate',
    guest:      '/auth/guest',
    home:       '/'
  },
  publicRoutes: ['/auth/login', '/auth/validate']
};

export default defineNuxtRouteMiddleware(async to => {
  const logger = useAnisekaiLogger('middleware');
  logger.log('Navigating to', to.path);

  const {profile, authenticate, fetchProfile, logout} = useAuthenticationManager();

  if (to.path === settings.auth.logout) {
    await logout();
    return navigateTo(settings.auth.login);
  }

  if (!profile.value) {
    logger.log('Waiting for user profile...');
    await fetchProfile();
  }

  if (to.path === settings.auth.validation) {
    const state = useState<string | null>('notice', () => null);

    if ('error' in to.query) {
      state.value = `auth:${to.query.error}`;
      return navigateTo(settings.auth.login);
    }

    if ('code' in to.query) {
      if (await authenticate(to.query.code as string)) {
        return navigateTo(settings.auth.home);
      }
      state.value = `auth:exchange_failed`;
      return navigateTo(settings.auth.login);
    }

    state.value = `auth:unknown_error`;
    return navigateTo(settings.auth.login);
  }

  const isLoggedIn = profile.value !== null;
  const isPublic   = settings.publicRoutes.includes(to.path);

  if (!isLoggedIn && !isPublic) {
    logger.log('Accessed route that require authorization without being logged in.');
    return navigateTo(settings.auth.login);
  }

  if (isLoggedIn && profile.value) {
    if (profile.value.guest) {
      if (to.path !== settings.auth.guest) {
        logger.log('Accessed route that require authorization as guest.');
        return navigateTo(settings.auth.guest);
      }
    } else {
      if (to.path === settings.auth.guest) {
        logger.log('Accessed guest route as non-guest');
        return navigateTo(settings.auth.home);
      }
    }

    if (to.path === settings.auth.login) {
      return navigateTo(settings.auth.home);
    }
  }

  logger.log('Done.');
});
