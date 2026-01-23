<script setup lang="ts">
const menu = useMenu();
</script>

<template>
  <FlexContainer class="lower-bar-navigation" direction="horizontal" vertical-disposition="center" gap="2px">
    <IconButton icon="mdi:menu" size="1.5em" class="hamburger" @click="menu.toggle"/>
    <UiSearch class="mobile-search" mobile/>
  </FlexContainer>
</template>

<style scoped lang="scss">
.lower-bar-navigation {
  background-color: var(--scheme-background-lower);
  border-top:       2px solid var(--scheme-highlight);
  padding:          2px;

  .hamburger {
    height: 100%;
  }

  .mobile-search {
    height:    100%;
    flex-grow: 1;
  }
}
</style>