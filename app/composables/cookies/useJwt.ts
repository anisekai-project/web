import {useNow} from '@vueuse/core';

export type Token = {
  iss: string;
  sub: string;
  exp: number;
  nbf: number;
  iat: number;
  jti: string;
  role: string;
}

export function useJwt(name: string, maxAge: number) {

  const cookie = useCookie(name, {maxAge, sameSite: 'lax', secure: false, domain: undefined});
  const now    = useNow({interval: 5000});

  const content = computed(() => {
    if (!cookie.value || import.meta.server) return null;
    try {
      const base64Payload = cookie.value.split('.')[1];
      if (!base64Payload) return null;
      return JSON.parse(atob(base64Payload)) as Token;
    } catch (e) {
      return null;
    }
  });

  const expiresIn: Ref<number> = computed(() => {
    if (content.value == null) return -1;
    const nowInSeconds = Math.floor(now.value.getTime() / 1000);
    return Math.max(content.value.exp - nowInSeconds, 0);
  });

  return {cookie, content, expiresIn};
}