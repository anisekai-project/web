<script setup lang="ts">
import {useStorage}       from '@vueuse/core';
import {type Link, LINKS} from '~/config/navigation';

const logger        = useAnisekaiLogger('menu');
const {profile}     = useAuthenticationManager();
const menu          = useMenu();
const config        = useRuntimeConfig();
const loggerEnabled = useStorage<boolean>('anisekai-logger-enabled', false);

const iconSize = ref('24px');

const showRole     = useState('menu:show-link-roles', () => false);
const shouldExpose = useStorage<boolean>('anisekai-expose-api-enabled', false);

const role = computed(() => {
  if (!profile.value) return 'Visiteur';
  if (profile.value.guest) return 'Invité';
  if (profile.value.administrator) return 'Administrateur';
  return 'Utilisateur';
});

const avatarUrl = computed(() => {
  if (!profile.value) return null;
  return `${profile.value.avatarUrl}?size=128`;
});

function installChii() {
  const script = document.createElement('script');
  script.id    = 'dev-mode-chii';
  script.src   = config.public.chiiUrl;
  document.body.append(script);
}

function enableDevMode() {

  installChii();
  shouldExpose.value  = true;
  loggerEnabled.value = true;
}

function disableDevMode() {

  const script = document.getElementById('dev-mode-chii');
  if (script) script.remove();
  shouldExpose.value  = false;
  loggerEnabled.value = false;
}

onMounted(() => {
  const script = document.getElementById('dev-mode-chii');
  if (!script && shouldExpose.value) {
    installChii();
  }
});

function toggleDeveloperMode() {

  if (shouldExpose.value) {
    disableDevMode();
    alert('Mode développeur désactivé.');
    location.reload();
    return;
  }

  const message = [
    '🧪 ATTENTION !',
    'Tu es sur le point d\'activer le mode développeur.',
    '',
    'Si tu ne sais pas ce que c\'est: Ne continue pas, cela ne te sera pas nécessaire.',
    '',
    'Si tu sais ce que tu fais, n\'oublie pas de le désactiver quand tu auras fini.',
    '',
    'Veux-tu activer le mode développeur ?'
  ];

  if (confirm(message.join('\n'))) {
    enableDevMode();
  }
}

async function doLogout() {
  await navigateTo('/auth/logout');
}

const links: Ref<Link[]> = ref(LINKS);
const activeLinks        = computed(() => links.value.filter(link => link.enabled));

</script>

<template>
  <FlexContainer
      as="aside"
      horizontal-disposition="end"
      class="sliding-panel"
      :class="{visible: menu.state.value}"
      @click.self="menu.close"
  >
    <FlexContainer as="nav" direction="vertical" grow>

      <FlexContainer as="section" direction="vertical" class="menu" vertical-disposition="end" grow>
        <NuxtLink v-for="link in activeLinks" :key="link.to" :to="link.to" class="menu-link" @click="menu.close">
          <Icon class="icon" :name="link.icon" :size="iconSize"/>
          <FlexContainer class="link-group" direction="vertical" vertical-disposition="center" grow>
            <span class="link-label">{{ link.label }}</span>
            <span v-if="link.role && showRole" class="link-role">{{ link.role }}</span>
          </FlexContainer>
          <Icon class="icon" name="mdi:chevron-right" :size="iconSize"/>
        </NuxtLink>
      </FlexContainer>

      <FlexContainer as="section" class="profile" gap="1em" horizontal-disposition="stretch">
        <img v-if="avatarUrl" class="avatar" :src="avatarUrl" alt="icon" @dblclick="toggleDeveloperMode"/>
        <FlexContainer gap="0.25em" v-if="profile" class="userinfo" grow>
          <span class="display-name" :title="profile.nickname || undefined">{{ profile.nickname }}</span>
          <span class="username">@{{ profile.username }}</span>
          <span class="role">{{ role }}</span>
        </FlexContainer>
        <IconButton icon="mdi:logout" class="logout" @click="doLogout"/>
      </FlexContainer>
    </FlexContainer>
  </FlexContainer>
</template>

<style scoped lang="scss">
@media screen and (max-width: 800px) {
  .sliding-panel {
    --animation-speed: .5s;
    --animation-func:  ease-in-out;
    z-index:           10;

    position:          absolute;
    top:               0;
    bottom:            0;
    left:              0;
    right:             0;
    pointer-events:    none;
    background-color:  rgba(0, 0, 0, 0);
    transition:        background-color var(--animation-speed) var(--animation-func);

    &.visible {
      background-color: rgba(0, 0, 0, 0.6);
      pointer-events:   all;

      nav {
        transform: translateX(0);
      }
    }

    nav {
      position:   absolute;
      top:        0;
      bottom:     0;
      left:       0;
      transform:  translateX(-100%);
      transition: transform var(--animation-speed) var(--animation-func);
    }
  }
}

nav {
  background-color: var(--scheme-background);
  border-right:     2px solid var(--scheme-highlight);
  width: 350px;
  align-content:    end;

  .menu {
    padding:        0.5em;
    display:        flex;
    flex-direction: column;
    gap:            0.5em;

    .menu-link {
      display:         flex;
      gap:             1em;
      padding:         0.5em;
      border-radius:   0.25em;
      color:           var(--scheme-bright-white);
      text-decoration: none;

      .icon {
        align-self: center;
      }

      .link-group {
        flex-grow: 1;

        .link-role {
          font-size:  0.8em;
          font-style: italic;
          color:      var(--scheme-muted-white);
        }
      }

      &:hover {
        background-color: var(--scheme-highlight);
      }

      &.router-link-active {
        background: var(--scheme-highlight-hover);
        color:      var(--scheme-bright-white);
      }
    }
  }

  .profile {
    padding:          1em;
    background-color: var(--scheme-background-lowest);

    .userinfo {
      width: 0;
    }

    .logout {
      color: var(--scheme-red);

      &:hover {
        color:            var(--scheme-white);
        background-color: var(--scheme-muted-red)
      }
    }

    .avatar {
      width:         70px;
      height:        70px;
      border-radius: 60px;
    }

    .display-name {
      color:         var(--scheme-bright-white);
      font-size:     1.3em;
      text-overflow: ellipsis;
      overflow:      hidden;
      text-wrap:     nowrap;
    }

    .username, .role {
      font-size: 0.9em;
    }

    .role {
      color: var(--scheme-primary);
    }
  }
}
</style>