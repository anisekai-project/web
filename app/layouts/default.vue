<script setup lang="ts">
</script>
<template>
  <FlexContainer grow>
    <main>
      <slot/>
    </main>
  </FlexContainer>
</template>

<style scoped lang="scss">

main {
  display:         flex;
  justify-content: center;
  align-items: center;
}

</style>
