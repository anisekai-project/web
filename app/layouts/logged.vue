<template>
  <FlexContainer class="layout" grow>
    <UiMenu id="sidebar-menu"/>

    <FlexContainer as="main" direction="vertical">
      <div id="content">
        <slot/>
      </div>
      <UiMobileBar id="mobile-bar"/>
    </FlexContainer>
  </FlexContainer>
</template>

<style scoped lang="scss">
.layout {
  max-height: 100dvh;

  #mobile-bar {
    flex-shrink: 0;
    height:      70px;
  }

  #sidebar-menu {
    z-index: 10;
  }

  #content {
    display:    flex;
    flex-grow:  1;
    overflow-y: auto;
  }
}

@media screen and (min-width: 800px) {
  #mobile-bar {
    display: none;
  }
}

</style>
