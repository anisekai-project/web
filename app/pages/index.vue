<script setup lang="ts">
definePageMeta({hasSearch: true, layout: 'logged'});
const {query} = useSearchBar();
</script>

<template>
  <FlexContainer direction="vertical" class="page">
    <UiSearch class="wide-search"/>

    <FlexContainer direction="vertical" class="content">
      <h1>Collection</h1>
      <AnimeList source="/api/v3/animes/watchable" :query="query"/>
    </FlexContainer>

  </FlexContainer>
</template>

<style scoped lang="scss">
.page {
  flex-grow: 1;

  .wide-search {
    width:         100%;
    border-radius: 0;
    border-bottom: 2px solid var(--scheme-highlight);
  }

  h1 {
    color: var(--scheme-bright-white);
  }

  .content {
    padding: 1em;
  }
}
</style>