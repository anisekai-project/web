<script setup lang="ts">

interface Props {
  icon: string;
  size?: string;
}

withDefaults(defineProps<Props>(), {size: '1em'});

</script>

<template>
  <button class="player-button">
    <Icon :name="icon" :size="size"/>
  </button>
</template>

<style scoped lang="scss">
.player-button {
  aspect-ratio:    1/1;
  background:      none;
  border:          none;
  color:           white;
  font-size:       1.25em;
  padding:         6px;
  border-radius:   4px;
  display:         flex;
  align-items:     center;
  justify-content: center;
  cursor:          pointer;

  transition: background var(--scheme-transition-duration) var(--scheme-transition-function),
              color var(--scheme-transition-duration) var(--scheme-transition-function);

  &[disabled] {
    cursor: default;
    color:  var(--scheme-muted-white);
  }

  &:not([disabled]):hover {
    background-color: var(--scheme-highlight)
  }

  &:not([disabled]).active {
    background-color: var(--scheme-primary)
  }

  &:has(.button-label) {
    aspect-ratio: inherit;
  }
}
</style>