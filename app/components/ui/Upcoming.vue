<script setup lang="ts">

</script>

<template>
  <div class="upcoming">
    <h1>Woops</h1>
    <p>Cette fonctionnalité n'est pas encore disponible.</p>
    <p>Mais promis j'y travaille.</p>
  </div>
</template>

<style scoped lang="scss">
.upcoming {
  display:             flex;
  flex-direction:      column;
  flex-grow:           1;
  justify-content:     center;
  align-items:         start;
  padding:             2em;
  background-color:    #0D0D0D;

  background-image:    url('/assets/images/unknown.webp');
  background-repeat:   no-repeat;
  background-position: bottom right;

  h1 {
    color: var(--scheme-primary);
  }
}
</style>