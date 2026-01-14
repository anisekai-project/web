export default defineNuxtRouteMiddleware(async (to, from) => {

  const {profile, fetchProfile, login} = useAuthenticationManager();
  const isLoginRoute                   = to.path === '/login';
  const hasCode                        = !!to.query.code;

  if (isLoginRoute && hasCode && !profile.value) {
    const success = await login();
    if (success) {
      return navigateTo('/');
    }
  }

  const accessToken = useCookie('anisekai-access-token');
  if (accessToken.value && !profile.value) {
    await fetchProfile();
  }

  if (!isLoginRoute && !profile.value) {
    return navigateTo('/login');
  }

  if (isLoginRoute && profile.value && !hasCode) {
    return navigateTo('/');
  }
});
