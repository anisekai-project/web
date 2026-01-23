<!-- website/app/pages/login.vue -->
<script lang="ts" setup>
const {login} = useAuthenticationManager();

const notice = useState<string | null>('notice', () => null);
</script>

<template>
  <FlexContainer direction="vertical" gap="1em">
    <h1>Ce site est privé</h1>
    <p>Il faut être connecté avec son compte Discord pour accéder au contenu.</p>

    <div v-if="notice" class="notice scheme-red">
      <span v-if="notice === 'auth:access_denied'">La connexion a été annulée.</span>
      <span v-else-if="notice === 'auth:exchange_failed'">Impossible d'établir une connexion avec le serveur.</span>
      <span v-else>Une erreur est survenue (<span class="monospace">{{ notice }}</span>)</span>
    </div>

    <AnisekaiButton text="Se connecter" text-align="center" @click="login"/>
  </FlexContainer>
</template>

<style lang="scss" scoped>
h1 {
  color:      var(--scheme-primary);
  text-align: center;
}

p {
  text-align: center;
}

.notice {
  border:           2px solid var(--x-scheme-muted);
  background-color: oklch(0.20 0.1000 30);
  text-align:       center;
}
</style>