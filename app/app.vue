<template>
  <NuxtLayout :name="layout">
    <NuxtPage/>
  </NuxtLayout>
</template>

<script setup lang="ts">
const {profile} = useAuthenticationManager();
const layout    = computed(() => profile.value ? 'logged' : 'default');

watch(profile, value => {
  if (!value) navigateTo('/login');
});
</script>
