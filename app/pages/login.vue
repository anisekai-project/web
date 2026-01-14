<!-- website/app/pages/login.vue -->
<script lang="ts" setup>
const {login} = useAuthenticationManager();
const router  = useRouter();
const error   = ref<string | null>(null);

onMounted(async () => {
  const search = new URLSearchParams(window.location.search);
  if (search.has('code')) {
    const success = await login();
    if (success) {
      // Clear the query params to prevent re-triggering on accidental re-mounts
      await router.replace('/');
    } else {
      error.value = 'Authentication failed. The code may have expired.';
    }
  }
});
</script>

<template>
  <h1>Hey!</h1>
  <p>Please log in to continue.</p>
  <AnisekaiButton
      type="primary"
      text="Login with Discord"
      @click="login(true)"
  />
  <pre v-if="error" class="scheme-red">{{ error }}</pre>
</template>