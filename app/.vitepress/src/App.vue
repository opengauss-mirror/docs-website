<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vitepress';
import { OPlusConfigProvider, OCookieNotice } from '@opendesign-plus/components';
import { OScroller } from '@opensig/opendesign';

import AppHeader from '@/components/header/AppHeader.vue';
import HomeFooter from './views/home/components/HomeFooter.vue';
import TheDoc from '@/views/doc/TheDoc.vue';
import AppYear from '@/components/AppYear.vue';

import { scrollToTop } from '@/utils/common';
import { useLocale } from '@/composables/useLocale';
import { useViewStore } from '@/stores/view';
import { useAppearance } from '@/stores/common';

const { locale } = useLocale();
const viewStore = useViewStore();
const commonStore = useAppearance();

const router = useRouter();
router.onAfterRouteChange = () => {
  scrollToTop(0, false);
};

const COOKIE_DOMAIN = import.meta.env.VITE_COOKIE_DOMAIN;
const HOME_URL = 'https://opengauss.org';
const cookieNoticeVisible = ref(false);
const cookieRef = ref();
const route = useRoute();
watch(
  () => route.path,
  async () => {
    await nextTick();
    cookieRef.value?.check();
  }
);
</script>

<template>
  <OPlusConfigProvider :locale="locale" :theme="commonStore.theme === 'dark' ? 'dark' : 'light'">
    <ClientOnly>
      <AppHeader class="ly-header" :class="{ 'ly-header-hidden': !viewStore.isPageLoaded }" />
    </ClientOnly>
    <main class="ly-main" :class="{ 'ly-main-hidden': !viewStore.isPageLoaded }">
      <OScroller v-if="viewStore.isHomeView || viewStore.isCustomView" show-type="hover" disabled-x auto-update-on-scroll-size>
        <Content />
        <HomeFooter v-if="viewStore.isHomeView" />
      </OScroller>
      <TheDoc v-else />
    </main>

    <OCookieNotice
      ref="cookieRef"
      community="openGauss"
      v-model:visible="cookieNoticeVisible"
      :detail-url="`${HOME_URL}/${locale}/cookies/`"
      :cookie-domain="COOKIE_DOMAIN"
    />

    <ClientOnly>
      <AppYear />
    </ClientOnly>
  </OPlusConfigProvider>
</template>

<style lang="scss">
#app {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: var(--o-color-info1);

  --vw100: 100vw;

  --layout-header-height: 72px;
  --layout-header-zIndex: 101;
  --layout-header-max-width: 1568px;
  --layout-header-padding: 40px;
  --layout-header-breadcrumb-height: 24px;
  --layout-header-breadcrumb-margin-bottom: 12px;

  --layout-content-max-width: 1568px;
  --layout-content-padding: 40px;

  --layout-doc-padding-top: 16px;
  --layout-doc-padding-bottom: var(--o-gap-12px);

  --layout-footer-height: 474px;
  --layout-screen-height: 100vh;
  --layout-content-min-height: calc(var(--layout-screen-height) - var(--layout-header-height));

  @include respond('<=laptop') {
    --layout-header-max-width: 100%;
    --layout-header-padding: 97px;
    --layout-header-breadcrumb-height: 18px;
    --layout-content-max-width: 100%;
    --layout-content-padding: 97px;
    --layout-doc-padding-top: 12px;
    --layout-footer-height: 438px;
  }

  @include respond('<=laptop_s') {
    --layout-header-height: 64px;
  }

  @include respond('<=pad') {
    --layout-header-height: 56px;
    --layout-header-padding: 32px;
    --layout-content-padding: 32px;
    --layout-footer-height: 434px;
  }

  @include respond('<=pad_v') {
    --layout-doc-padding-top: 16px;
  }

  @include respond('phone') {
    --layout-header-padding: 24px;
    --layout-content-padding: 24px;
  }
}

.cookie-notice-content {
  background-color: rgba(var(--o-grey-1), 0.9) !important;
}
</style>

<style lang="scss" scoped>
.o-scroller {
  height: 100%;
  background-color: var(--o-color-fill2);
}

.ly-header-hidden {
  opacity: 0;
}

.ly-main {
  height: var(--layout-screen-height);
  padding-top: var(--layout-header-height);
  background-color: var(--o-color-fill1);
}

.ly-main-hidden {
  opacity: 0;
}
</style>
