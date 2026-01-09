export default defineNuxtRouteMiddleware(async (to, from) => {
  console.log(`[middleware] Moving from route [${from.path}] to route [${to.path}]`);
  const {checkToken, user} = useAnisekai();
  await checkToken();

  const isLoggedIn   = user.value !== null;
  const isLoginRoute = to.path === '/login';

  if (isLoginRoute && isLoggedIn) {
    return navigateTo('/');
  }

  if (!isLoginRoute && !isLoggedIn) {
    return navigateTo('/login');
  }
});
