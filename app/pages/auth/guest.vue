<!-- website/app/pages/login.vue -->
<script lang="ts" setup>
const {logout, profile} = useAuthenticationManager();

const avatarUrl = computed(() => {
  if (!profile.value) return null;
  return `https://cdn.discordapp.com/avatars/${profile.value.id}/${profile.value.avatarUrl}.png?size=256`;
});
</script>

<template>
  <FlexContainer class="page" direction="vertical" gap="1em">
    <h1>Ce site est privé</h1>
    <p>Malheureusement tu n'es pas autorisé(e) à accéder au contenu de ce site.</p>
    <p>Tu peux faire une demande d'accès depuis le serveur Discord.</p>

    <FlexContainer as="section" class="profile" gap="1em" horizontal-disposition="center">
      <img v-if="avatarUrl" class="avatar" :src="avatarUrl" alt="avatar "/>
      <FlexContainer gap="0.25em" v-if="profile" vertical-disposition="center">
        <span class="display-name">{{ profile.nickname }}</span>
        <span class="username">@{{ profile.username }}</span>
      </FlexContainer>
    </FlexContainer>

    <AnisekaiButton text="Rejoindre le discord" text-align="center" href="https://discord.gg/Wg3re2kAnA"/>
    <AnisekaiButton type="red" text="Se déconnecter" text-align="center" @click="logout"/>
  </FlexContainer>
</template>

<style lang="scss" scoped>
.page {
  padding: 1em;
}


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

.profile {
  padding:          1em 3em;
  border-radius:    0.5em;
  background-color: var(--scheme-background-lowest);

  .avatar {
    width:         70px;
    height:        70px;
    border-radius: 60px;
  }

  .display-name {
    color:     var(--scheme-bright-white);
    font-size: 1.5em;
  }

  .username, .role {
    font-size: 0.9em;
  }

  .role {
    color: var(--scheme-primary);
  }
}
</style>