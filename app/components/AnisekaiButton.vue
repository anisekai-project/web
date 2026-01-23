<script lang="ts" setup>

import type {ColorScheme} from '~~/types/design';

interface ButtonProperties {
  type?: ColorScheme,
  text?: string,
  textAlign?: 'left' | 'center' | 'right'
  leftIcon?: string
  rightIcon?: string
  href?: string;
}

const props = withDefaults(defineProps<ButtonProperties>(), {
  type:      'primary',
  textAlign: 'left'
});

const classes = computed(() => {
  return [`scheme-${props.type}`, `text-align-${props.textAlign}`];
});

</script>

<template>
  <FlexContainer
      direction="horizontal"
      :as="href ? 'a' : 'button'"
      :href="href"
      :target="href ? '_blank' : undefined"
      class="action-button"
      :class="classes"
      gap="1em"
      horizontal-disposition="center"
  >
    <slot>
      <Icon v-if="leftIcon" class="icon" :name="leftIcon" size="24px"/>
      <span class="label">{{ text }}</span>
      <Icon v-if="rightIcon" class="icon" :name="rightIcon" size="24px"/>
    </slot>
  </FlexContainer>
</template>

<style scoped lang="scss">

.action-button {
  border:           none;
  color:            white;
  font-size:        1em;
  height:          40px;
  padding:          0.5em 1em;
  border-radius:    8px;
  background-color: var(--x-scheme);
  cursor:           pointer;
  text-decoration: none;

  &.text-align-left span {
    justify-content: start;
  }

  &.text-align-center span {
    justify-content: center;
  }

  &.text-align-right span {
    justify-content: end;
  }

  .label {
    flex-grow:   1;
    display:     flex;
    align-items: center;
  }

  &:hover {
    background-color: var(--x-scheme-hover);
  }

  &:active {
    background-color: var(--x-scheme-bright-hover);
  }
}


</style>
