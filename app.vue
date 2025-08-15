<template>
  <UApp>
    <NuxtLayout :name="layout">
      <NuxtPage/>
    </NuxtLayout>
  </UApp>
</template>

<script setup lang="ts">
const {user} = useAnisekai();
const layout = computed(() => user.value ? 'logged' : 'default');
</script>
