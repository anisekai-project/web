<script setup lang="ts">
const {shouldBeVisible, state} = useSearchBar();

defineProps<{ mobile?: boolean }>();

</script>

<template>
  <input
      v-if="shouldBeVisible"
      v-model="state"
      class="search"
      :class="{mobile}"
      type="text"
      name="search"
      placeholder="Rechercher un anime..."
      autocomplete="off"
  />
</template>

<style scoped lang="scss">
@media screen and (max-width: 800px) {
  .search:not(.mobile) {
    display: none;
  }
}

@media screen and (min-width: 800px) {
  .search.mobile {
    display: none;
  }
}

.search {
  background-color: var(--scheme-background-lighter);
  border-radius:    4px;
  border:           none;
  font-size:        16px;
  padding:          1em;
  color:            var(--scheme-white);

  &::placeholder {
    color: var(--scheme-primary);
  }

  &:focus {
    outline:          none;
    background-color: var(--scheme-background-lightest);
  }
}
</style>