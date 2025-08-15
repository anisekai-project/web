<script setup lang="ts">
import type * as Anisekai                                                           from '~~/types/anisekai';
import {computed, type CSSProperties, inject, provide, ref, type Ref, withDefaults} from 'vue';
import {FlexDirectionKey}                                                           from '~~/utils/shared';

interface Props {
  /** The HTML tag to render. @default 'div' */
  as?: string;
  /** Sets the space between child elements. e.g., '1rem', '8px'. */
  gap?: string;
  /** The primary axis for arranging children. @default 'horizontal' */
  direction?: Anisekai.Types.FlexDirection;
  /** Defines positioning on the vertical (Y) axis. Is ignored if `center` is true. */
  verticalDisposition?: Anisekai.Types.FlexDisposition;
  /** Defines positioning on the horizontal (X) axis. Is ignored if `center` is true. */
  horizontalDisposition?: Anisekai.Types.FlexDisposition;
  /** If true, centers children on both axes, overriding all disposition props. @default false */
  center?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  as:                    'div',
  direction:             undefined,
  verticalDisposition:   undefined,
  horizontalDisposition: undefined,
  center:                false,
  gap:                   undefined
});

const parentDirection = inject(FlexDirectionKey, ref(undefined));

const effectiveDirection = computed<Anisekai.Types.FlexDirection>(() => {
  if (props.direction) {
    return props.direction;
  }

  if (parentDirection.value) {
    return parentDirection.value === 'horizontal' ? 'vertical' : 'horizontal';
  }

  return 'horizontal';
});

provide(FlexDirectionKey, effectiveDirection);

const effectiveHorizontalDisposition = computed(() => {
  if (props.center) return 'center';
  if (props.horizontalDisposition) return props.horizontalDisposition;
  return effectiveDirection.value === 'vertical' ? 'stretch' : 'start';
});

const effectiveVerticalDisposition = computed(() => {
  if (props.center) return 'center';
  if (props.verticalDisposition) return props.verticalDisposition;
  return effectiveDirection.value === 'horizontal' ? 'stretch' : 'start';
});

const flexClasses = computed(() => {
  const justifyContentValue = effectiveDirection.value === 'horizontal' ? effectiveHorizontalDisposition.value : effectiveVerticalDisposition.value;
  const alignItemsValue     = effectiveDirection.value === 'horizontal' ? effectiveVerticalDisposition.value : effectiveHorizontalDisposition.value;

  return {
    'flex-container':                          true,
    [`direction-${effectiveDirection.value}`]: true,
    [`justify-${justifyContentValue}`]:        true,
    [`align-${alignItemsValue}`]:              true
  };
});

const inlineStyles: Ref<CSSProperties> = computed(() => {
  return props.gap ? {'--flex-gap': props.gap} : {};
});

</script>

<template>
  <component :is="as" :class="flexClasses" :style="inlineStyles">
    <slot/>
  </component>
</template>

<style scoped lang="scss">

$disposition-map:         (
                              'start': flex-start,
                              'center': center,
                              'end': flex-end,
                              'stretch': stretch,
                              'space-between': space-between,
                              'space-around': space-around,
                              'space-evenly': space-evenly,
                          );


.flex-container {
  display: flex;
  gap:     var(--flex-gap, 0);
}

.direction-horizontal {
  flex-direction: row;
}

.direction-vertical {
  flex-direction: column;
}

@each $prop-name, $css-value in $disposition-map {
  .justify-#{$prop-name} {
    justify-content: $css-value;
  }
}

$align-item-dispositions: 'start', 'center', 'end', 'stretch';
@each $prop-name in $align-item-dispositions {
  .align-#{$prop-name} {
    align-items: map-get($disposition-map, $prop-name);
  }
}
</style>
