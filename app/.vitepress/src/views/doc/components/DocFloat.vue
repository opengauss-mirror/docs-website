<script setup lang="ts">
import { OArticleAnchor } from '@opendesign-plus/components';

import FloatButtonItems from '@/components/float/FloatButtonItems.vue';
import FloatButtonFeedback from '@/components/float/FloatButtonFeedback.vue';
import FloatButtonTop from '@/components/float/FloatButtonTop.vue';
import FloatButtonItemsDocsMobile from '@/components/float/FloatButtonItemsDocsMobile.vue';

import { useScreen } from '@/composables/useScreen';
import { useViewStore } from '@/stores/view';
import { useSearchingStore } from '@/stores/common';

defineProps<{ scroller?: HTMLElement }>();

const { lePadV } = useScreen();
const viewStore = useViewStore();
const searchingStore = useSearchingStore();
</script>

<template>
  <div class="docs-float">
    <template v-if="!lePadV">
      <FloatButtonFeedback v-if="!viewStore.isNoMenuView" />
      <FloatButtonItems source="docs" />
    </template>
    <template v-else>
      <OArticleAnchor v-show="!searchingStore.isSearching" size="mobile" :container="scroller" :target-offset="60" :max-level="3" id-prefix="user-content-" />
      <FloatButtonItemsDocsMobile />
    </template>
    <FloatButtonTop :scroller="scroller" />
  </div>
</template>

<style lang="scss" scoped>
.docs-float {
  display: flex;
  flex-direction: column;
  align-items: center;
}
</style>
